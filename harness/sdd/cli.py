"""`sdd run` matrix runner and `sdd scan` secret scanner."""

import argparse
import json
import os
import re
import shlex
import shutil
import subprocess
import threading
import time
import tomllib
from concurrent.futures import ThreadPoolExecutor
from functools import cache
from pathlib import Path

from .approaches import PO_MODES, load_approach, write_setup_manifest
from .comparison import compare_results
from .drive_claude import recost
from .kpis import add_arguments as add_kpis_arguments
from .kpis import run as kpis_run
from .quota import claude_week_used, codex_limits
from .scrub import scan

ROOT = Path(__file__).resolve().parents[2]
HARNESS = ROOT / "harness"
JOBS = HARNESS / "jobs"
PUBLISHED = ("plan", "spec-kit", "openspec", "superpowers", "pstack", "living-docs")
HARNESSES = ("claude-code", "codex")
PROTOCOLS = ("one-shot", "chain")
MODELS = {"claude-code": "claude-opus-5-5", "codex": "gpt-6.2-sol"}
CLASSES = {"claude-code": "SddClaudeCode", "codex": "SddCodex"}
# Subscription endpoints each CLI needs when a case restricts the agent's network (allowlist);
# Harbor cannot infer them for these agents. Ignored by Harbor when the agent network is public.
AGENT_HOSTS = {"claude-code": ["api.anthropic.com"], "codex": ["chatgpt.com", "auth.openai.com"]}
MAX_JOBS = 3  # the VM's Docker is shared
CODEX_GATE = threading.Lock()  # one quota read at a time
CLAUDE_TOKEN = threading.Lock()
CLAUDE_STOP_AT = 98  # % of the weekly Claude plan used: stop Claude runs there (owner decision)


CODEX_WAIT_AT = 85  # % of Codex's 5-hour window used: wait for its reset before the next Codex trial
CODEX_STOP_AT = int(
    os.environ.get("SDD_CODEX_STOP_AT", "90")
)  # % of Codex's week used: skip Codex trials; >100 runs on paid credits (owner's call)


def codex_gate(limits_fn=None, sleep=time.sleep):
    """True when a Codex trial may start: waits out a nearly used 5-hour window, False at the weekly stop."""
    limits_fn = limits_fn or codex_limits
    while True:
        limits = limits_fn()
        if limits is None:
            return True  # unreadable: run, as before the gate existed
        week = (limits.get("secondary") or {}).get("usedPercent", 0)
        if week >= CODEX_STOP_AT:
            return False
        primary = limits.get("primary") or {}
        if primary.get("usedPercent", 0) < CODEX_WAIT_AT:
            return True
        wait = max(60, min(3600, primary.get("resetsAt", 0) - time.time() + 60))
        print(f"codex 5-hour window at {primary.get('usedPercent')}%: waiting {int(wait)} s", flush=True)
        sleep(wait)


@cache
def docker_direct():
    try:
        return (
            subprocess.run(
                ["docker", "info"], check=False, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=30
            ).returncode
            == 0
        )
    except (OSError, subprocess.TimeoutExpired):
        return False


def docker_shell(cmd):
    return cmd if docker_direct() else "sg docker -c " + shlex.quote(cmd)


def matrix(
    case,
    reps=1,
    configs=None,
    protocols=PROTOCOLS,
    force=False,
    extra_ak=(),
    approaches=PUBLISHED,
    harnesses=HARNESSES,
    baseline=None,
    po="simulated",
):
    case_dir = ROOT / "cases" / case
    if not case_dir.is_dir() or case_dir.resolve().parent != (ROOT / "cases").resolve():
        raise ValueError("unknown case")
    if po not in PO_MODES:
        raise ValueError(f"unknown po mode: {po}")
    meta = tomllib.loads((case_dir / "task.toml").read_text())["metadata"]["sdd"]
    if configs is not None:
        pairs = []
        for config in configs:
            parts = config.split("__")
            if len(parts) != 2 or not re.fullmatch(r"[a-z0-9][a-z0-9-]*", parts[1]):
                raise ValueError(f"unknown configuration: {config}")
            pairs.append(parts)
    else:
        pairs = [(h, a) for h in harnesses for a in approaches]
    for harness, ref in pairs:
        if harness not in HARNESSES:
            raise ValueError(f"unknown harness: {harness}")
        spec = load_approach(ref)
        approach = spec["name"]
        config = f"{harness}__{approach}"
        for protocol in protocols:
            if protocol not in PROTOCOLS:
                raise ValueError(f"unknown protocol: {protocol}")
            if protocol != ("chain" if meta.get("protocol") == "chain" else "one-shot"):
                continue
            default_baseline = "rtk-context-mode" if protocol == "chain" else "native"
            chosen = baseline or default_baseline
            if chosen not in ("native", "rtk-context-mode"):
                raise ValueError(f"unknown baseline: {chosen}")
            segment = protocol if chosen == default_baseline else f"{protocol}@{chosen}"
            job_segment = protocol if chosen == default_baseline else f"{protocol}-baseline-{chosen}"
            if po == "none":  # the autonomous protocol never overwrites simulated-PO results
                segment, job_segment = f"{segment}@no-po", f"{job_segment}-no-po"
            for rep in range(1, reps + 1):
                result = (
                    ROOT
                    / "results"
                    / case
                    / config
                    / segment
                    / (f"rep-{rep}" if protocol == "chain" else f"rep-{rep}.json")
                )
                marker = result / "feature-01.json" if protocol == "chain" else result
                if marker.exists() and not force:
                    continue
                slug = f"{case}-{harness}-{approach}-{job_segment}-{rep}"
                args = [
                    "harbor",
                    "run",
                    "-p",
                    str(case_dir),
                    "-a",
                    f"sdd.agents:{CLASSES[harness]}",
                    "-m",
                    MODELS[harness],
                    "-n",
                    "1",
                    "--delete",
                    "-y",
                    "-o",
                    str(JOBS),
                    "--job-name",
                    slug,
                ]
                kwargs = {
                    "protocol": protocol,
                    "case_dir": case_dir,
                    **dict(extra_ak),
                    "baseline": chosen,
                    "approach": spec["path"],
                    **({"po": po} if po != "simulated" else {}),
                }
                for key, val in kwargs.items():
                    args += ["--ak", f"{key}={val}"]
                for host in AGENT_HOSTS[harness]:
                    args += ["--allow-agent-host", host]
                env = f"PYTHONPATH={shlex.quote(str(HARNESS))} CODEX_FORCE_AUTH_JSON=1 "
                yield {
                    "case": case,
                    "case_dir": case_dir,
                    "harness": harness,
                    "approach": approach,
                    "protocol": protocol,
                    "rep": rep,
                    "slug": slug,
                    "result": result,
                    "po": po,
                    "baseline": chosen,
                    "approach_version": spec["version"],
                    "approach_path": spec["path"],
                    "command": docker_shell(env + shlex.join(args)),
                }


def trial_dir(slug):
    found = [p.parent for p in (JOBS / slug).glob("*/result.json")]
    return found[0] if len(found) == 1 else None


def run_error(trial):
    """Error of a finished trial: our agent's own record first, then Harbor's exception."""
    if trial is None:
        return "infra: harbor produced no trial"
    agent = trial / "agent" / "sdd.json"
    if agent.exists():
        recorded = json.loads(agent.read_text()).get("error")
        if recorded:
            return recorded
    info = json.loads((trial / "result.json").read_text()).get("exception_info")
    if not info:
        return None if agent.exists() or (trial / "agent" / "oracle.txt").exists() else "infra: no sdd.json"
    kind = info.get("exception_type", "Exception")
    if kind == "AgentTimeoutError":
        return "agent: timeout"
    return f"infra: {kind}: {str(info.get('exception_message', ''))[:300]}"


def cleanup_images(case):
    """Remove the task images Harbor built (kept if another trial still uses them) and dangling layers."""
    cmd = f'docker images -q "hb__{case}*" | xargs -r docker image rm >/dev/null 2>&1; docker image prune -f >/dev/null'
    subprocess.run(docker_shell(cmd), shell=True, check=False, timeout=600)


def wait_claude_token(path=None, sleep=time.sleep, now=time.time, cover=None):
    """Wait until the Claude OAuth token covers a whole trial. Any Claude client on the VM (Hermes itself)
    refreshes the token once it expires, so waiting past the expiry is enough; False after 2 h without one."""
    path = path or Path.home() / ".claude/.credentials.json"
    cover = 2400 + 900 if cover is None else cover  # agents.AGENT_TIMEOUT + its 600 s margin + 5 min
    deadline = now() + 7200
    while now() < deadline:
        try:
            remaining = json.loads(Path(path).read_text())["claudeAiOauth"]["expiresAt"] / 1000 - now()
        except (OSError, KeyError, TypeError, ValueError):
            return False
        if remaining >= cover:
            return True
        wait = max(remaining, 0) + 180
        print(f"claude token covers {int(remaining // 60)} min: waiting {int(wait)} s for its refresh", flush=True)
        sleep(wait)
    return False


def run_one(item, measure=True):
    """Run one trial; a Claude trial is skipped (None, no JSON) once the weekly plan reaches CLAUDE_STOP_AT."""
    if item["harness"] == "claude-code":
        if shutil.which("hermes"):
            used = claude_week_used()
            if used is None or used >= CLAUDE_STOP_AT:
                print(f"{item['slug']}: skipped, Claude week at {used}% used (stop at {CLAUDE_STOP_AT}%)", flush=True)
                return None
        if not os.environ.get("CLAUDE_CODE_OAUTH_TOKEN"):
            with CLAUDE_TOKEN:
                wait_claude_token()
    if item["harness"] == "codex":
        with CODEX_GATE:
            ok = codex_gate()
        if not ok:
            print(f"{item['slug']}: skipped, Codex week at {CODEX_STOP_AT}% used or more", flush=True)
            return None
    return _run_trial(item, measure)


def _run_trial(item, measure=True):
    from .measure import (  # measurement deps are only needed here
        assemble_chain,
        assemble_result,
    )

    error, trial = None, None
    for attempt in (1, 2):
        if (JOBS / item["slug"]).exists():  # keep the failed attempt's logs next to the retry
            old = JOBS / f"{item['slug']}.attempt{attempt - 1 or '-old'}"
            shutil.rmtree(old, ignore_errors=True)
            (JOBS / item["slug"]).rename(old)
        proc = subprocess.run(item["command"], check=False, shell=True, capture_output=True, text=True)
        (JOBS / f"{item['slug']}.harbor.log").write_text(proc.stdout[-20000:] + proc.stderr[-20000:])
        trial = trial_dir(item["slug"])
        error = run_error(trial)
        cleanup_images(item["case"])
        # Only infrastructure failures are retried; agent failures and refusals are results.
        if not (error or "").startswith("infra:") or attempt == 2:
            break
        print(f"{item['slug']}: {error} — retrying once", flush=True)
    common = {
        "case_name": item["case"],
        "harness": item["harness"],
        "approach": item["approach"],
        "rep": item["rep"],
        "approach_version": item["approach_version"],
        "baseline": item["baseline"],
        "error": error,
        "metrics": measure,
        "approach_path": item.get("approach_path"),
        "po": item.get("po", "simulated"),
    }
    if item["protocol"] == "chain":
        results = assemble_chain(item["case_dir"], trial or JOBS / item["slug"] / "missing", item["result"], **common)
        result = (
            results[-1]
            if results
            else {"tests": {"passed": 0, "total": 0}, "error": error or "infra: no feature results"}
        )
    else:
        result = assemble_result(
            item["case_dir"],
            trial or JOBS / item["slug"] / "missing",
            item["result"],
            protocol=item["protocol"],
            mockup_dir=ROOT / "results" / item["case"] / "mockup",
            **common,
        )
    print(
        f"{item['slug']}: tests {result['tests']['passed']}/{result['tests']['total']}"
        + (f" error={result['error']}" if result.get("error") else ""),
        flush=True,
    )
    return result


def compare(paths, json_output=False):
    return compare_results(paths, ROOT, json_output)


def main():
    parser = argparse.ArgumentParser(prog="sdd")
    sub = parser.add_subparsers(dest="command", required=True)
    sp = sub.add_parser("scan")
    sp.add_argument("path")
    cp = sub.add_parser("compare")
    cp.add_argument("paths", nargs="+")
    cp.add_argument("--json", action="store_true")
    rc = sub.add_parser("recost", help="recount Claude Code tokens in result files from their trajectories")
    rc.add_argument("paths", nargs="+")
    st = sub.add_parser("setup-tree")
    st.add_argument("--approach")
    st.add_argument("--harness")
    rp = sub.add_parser("run")
    rp.add_argument("--case", required=True)
    rp.add_argument("--reps", type=int, default=1, help="repetitions per configuration, written as rep-1 … rep-N")
    rp.add_argument("--configs")
    rp.add_argument("--protocols")
    rp.add_argument("--approach")
    rp.add_argument("--harness")
    rp.add_argument("-j", type=int, default=MAX_JOBS)
    rp.add_argument("--force", action="store_true")
    rp.add_argument("--dry-run", action="store_true")
    rp.add_argument("--baseline", choices=("native", "rtk-context-mode"))
    rp.add_argument(
        "--po",
        choices=PO_MODES,
        default="simulated",
        help="simulated: a model answers questions from the hidden brief; none: autonomous, "
        "the agent gets only the ticket and the repository (results under <protocol>@no-po)",
    )
    rp.add_argument(
        "--ak", action="append", default=[], help="extra agent kwarg key=value (checks: po_cmd, cli_override)"
    )
    add_kpis_arguments(sub.add_parser("kpis", help="cost per quality, operating KPIs, and the one-change baseline"))
    args = parser.parse_args()
    if args.command == "scan":
        try:
            findings = scan(args.path)
        except (OSError, ValueError) as exc:
            parser.error(str(exc))
        for path, line in findings:
            print(f"{path}:{line}")
        return int(bool(findings))
    if args.command == "compare":
        return compare(args.paths, args.json)
    if args.command == "kpis":
        try:
            return kpis_run(args)
        except (OSError, ValueError, KeyError) as exc:
            parser.error(str(exc))
    if args.command == "recost":
        files = [
            p for arg in args.paths for p in ([Path(arg)] if Path(arg).is_file() else sorted(Path(arg).rglob("*.json")))
        ]
        for path in files:
            if path.name == "specs.json" or path.parent.name == "setup":
                continue
            try:
                change = recost(path)
            except (OSError, ValueError, KeyError, AttributeError):
                continue
            if change and change[0] != change[1]:
                old, new = change
                print(
                    f"{path}: {old['input_tokens'] + old['output_tokens']} -> {new['input_tokens'] + new['output_tokens']} tokens",
                    flush=True,
                )
        return 0
    if args.command == "setup-tree":
        try:
            harnesses = args.harness.split(",") if args.harness else HARNESSES
            for harness in harnesses:
                if harness not in HARNESSES:
                    raise ValueError(f"unknown harness: {harness}")
            for ref in args.approach.split(",") if args.approach else PUBLISHED:
                spec = load_approach(ref)
                for harness in harnesses:
                    path = write_setup_manifest(spec, harness)
                    data = json.loads(path.read_text())
                    print(f"{path}: {len(data['files'])} files, {len(data['skills'])} skills", flush=True)
        except (OSError, ValueError, subprocess.SubprocessError) as exc:
            parser.error(str(exc))
        return 0
    if not 1 <= args.j <= MAX_JOBS or args.reps < 1:
        parser.error(f"jobs must be 1–{MAX_JOBS} and reps must be positive")
    try:
        items = list(
            matrix(
                args.case,
                args.reps,
                args.configs.split(",") if args.configs else None,
                args.protocols.split(",") if args.protocols else PROTOCOLS,
                args.force,
                [kv.split("=", 1) for kv in args.ak],
                args.approach.split(",") if args.approach else PUBLISHED,
                args.harness.split(",") if args.harness else HARNESSES,
                baseline=args.baseline,
                po=args.po,
            )
        )
    except (OSError, ValueError, KeyError) as exc:
        parser.error(str(exc))
    if args.dry_run:
        for item in items:
            print(item["command"])
        return 0
    pairs = {(item["approach"], item["harness"], item["approach_path"]) for item in items}
    for approach, harness, path in sorted(pairs):
        if not (ROOT / "results" / "setup" / approach / f"{harness}.json").exists():
            try:
                write_setup_manifest(load_approach(path), harness)
            except Exception as exc:  # noqa: BLE001 - setup evidence must not prevent trials
                print(f"warning: setup manifest for {approach}/{harness}: {exc}", flush=True)
    JOBS.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(max_workers=args.j) as pool:
        results = list(pool.map(run_one, items))
    done = [r for r in results if r is not None]
    print(
        f"{len(done)} runs, {sum(1 for r in done if r.get('error'))} with error, {len(results) - len(done)} skipped for quota"
    )
    return 3 if len(done) < len(results) else 0


if __name__ == "__main__":
    raise SystemExit(main())
