"""`sdd run` matrix runner and `sdd scan` secret scanner."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import json
import re
from pathlib import Path
import shlex
import shutil
import subprocess
import threading
import time
import tomllib

from .scrub import scan
from .session import cut_points

ROOT = Path(__file__).resolve().parents[2]
HARNESS = ROOT / 'harness'
JOBS = HARNESS / 'jobs'
CONFIGS = [f'{h}__{a}' for h in ('claude-code', 'codex') for a in ('plan', 'spec-kit', 'openspec')]
PROTOCOLS = ('one-shot', 'interrupted')
MODELS = {'claude-code': 'claude-opus-5-5', 'codex': 'gpt-6.2-sol'}
CLASSES = {'claude-code': 'SddClaudeCode', 'codex': 'SddCodex'}
# Subscription endpoints each CLI needs when a case restricts the agent's network (allowlist);
# Harbor cannot infer them for these agents. Ignored by Harbor when the agent network is public.
AGENT_HOSTS = {'claude-code': ['api.anthropic.com'],
               'codex': ['chatgpt.com', 'auth.openai.com']}
MAX_JOBS = 3  # the VM's Docker is shared
CODEX_GATE = threading.Lock()  # one quota read at a time
CLAUDE_TOKEN = threading.Lock()
CLAUDE_STOP_AT = 98  # % of the weekly Claude plan used: stop Claude runs there (owner decision)


def claude_week_used(text=None):
    """Weekly % used of the Claude plan, read from `hermes usage`; None when unreadable."""
    if text is None:
        try:
            text = subprocess.run(['hermes', 'usage'], capture_output=True, text=True, timeout=120).stdout
        except (OSError, subprocess.TimeoutExpired):
            return None
    m = re.search(r'Current week:.*?\((\d+)% used\)', text)
    return int(m.group(1)) if m else None


CODEX_WAIT_AT = 85  # % of Codex's 5-hour window used: wait for its reset before the next Codex trial
CODEX_STOP_AT = 90  # % of Codex's week used: skip Codex trials (a reset credit is spent by hand)


def codex_limits():
    """Codex rate limits (primary = 5-hour window, secondary = week) from `codex app-server`; no model call."""
    try:
        proc = subprocess.Popen(['codex', 'app-server'], stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                stderr=subprocess.DEVNULL, text=True)
    except OSError:
        return None
    def send(message):
        proc.stdin.write(json.dumps(message) + '\n'); proc.stdin.flush()
    try:
        send({'jsonrpc': '2.0', 'id': 1, 'method': 'initialize', 'params': {'clientInfo': {'name': 'sdd-quota', 'version': '0'}}})
        deadline = time.time() + 60
        for line in proc.stdout:
            if time.time() > deadline:
                return None
            try:
                message = json.loads(line)
            except ValueError:
                continue
            if message.get('id') == 1:
                send({'jsonrpc': '2.0', 'method': 'initialized', 'params': {}})
                send({'jsonrpc': '2.0', 'id': 2, 'method': 'account/rateLimits/read', 'params': {}})
            elif message.get('id') == 2:
                limits = (message.get('result') or {}).get('rateLimits') or {}
                return limits if limits.get('primary') else None
        return None
    finally:
        proc.kill()


def codex_gate(limits_fn=None, sleep=time.sleep):
    """True when a Codex trial may start: waits out a nearly used 5-hour window, False at the weekly stop."""
    limits_fn = limits_fn or codex_limits
    while True:
        limits = limits_fn()
        if limits is None:
            return True  # unreadable: run, as before the gate existed
        week = (limits.get('secondary') or {}).get('usedPercent', 0)
        if week >= CODEX_STOP_AT:
            return False
        primary = limits['primary']
        if primary.get('usedPercent', 0) < CODEX_WAIT_AT:
            return True
        wait = max(60, min(3600, primary.get('resetsAt', 0) - time.time() + 60))
        print(f'codex 5-hour window at {primary.get("usedPercent")}%: waiting {int(wait)} s', flush=True)
        sleep(wait)


def matrix(case, reps=1, configs=None, protocols=PROTOCOLS, force=False, extra_ak=()):
    case_dir = ROOT / 'cases' / case
    if not case_dir.is_dir() or case_dir.resolve().parent != (ROOT / 'cases').resolve():
        raise ValueError('unknown case')
    meta = tomllib.loads((case_dir / 'task.toml').read_text())['metadata']['sdd']
    cuts = cut_points(meta['interrupt_after'])
    for config in configs or CONFIGS:
        if config not in CONFIGS:
            raise ValueError(f'unknown configuration: {config}')
        harness, approach = config.split('__')
        for protocol in protocols:
            if protocol not in PROTOCOLS:
                raise ValueError(f'unknown protocol: {protocol}')
            for rep in range(1, reps + 1):
                result = ROOT / 'results' / case / config / protocol / f'rep-{rep}.json'
                if result.exists() and not force:
                    continue
                slug = f'{case}-{harness}-{approach}-{protocol}-{rep}'
                args = ['harbor', 'run', '-p', str(case_dir), '-a', f'sdd.agents:{CLASSES[harness]}',
                        '-m', MODELS[harness], '-n', '1', '--delete', '-y', '-o', str(JOBS), '--job-name', slug]
                kwargs = {'approach': approach, 'protocol': protocol, 'case_dir': case_dir,
                          'interrupt_after': json.dumps(cuts), **dict(extra_ak)}
                for key, val in kwargs.items():
                    args += ['--ak', f'{key}={val}']
                for host in AGENT_HOSTS[harness]:
                    args += ['--allow-agent-host', host]
                env = f'PYTHONPATH={shlex.quote(str(HARNESS))} CODEX_FORCE_AUTH_JSON=1 '
                yield {'case': case, 'case_dir': case_dir, 'harness': harness, 'approach': approach,
                       'protocol': protocol, 'rep': rep, 'slug': slug, 'result': result,
                       'interrupt_after': cuts,
                       'command': 'sg docker -c ' + shlex.quote(env + shlex.join(args))}


def trial_dir(slug):
    found = [p.parent for p in (JOBS / slug).glob('*/result.json')]
    return found[0] if len(found) == 1 else None


def run_error(trial):
    """Error of a finished trial: our agent's own record first, then Harbor's exception."""
    if trial is None:
        return 'infra: harbor produced no trial'
    agent = trial / 'agent' / 'sdd.json'
    if agent.exists():
        recorded = json.loads(agent.read_text()).get('error')
        if recorded:
            return recorded
    info = json.loads((trial / 'result.json').read_text()).get('exception_info')
    if not info:
        return None if agent.exists() or (trial / 'agent' / 'oracle.txt').exists() else 'infra: no sdd.json'
    kind = info.get('exception_type', 'Exception')
    if kind == 'AgentTimeoutError':
        return 'agent: timeout'
    return f'infra: {kind}: {str(info.get("exception_message", ""))[:300]}'


def cleanup_images(case):
    """Remove the task images Harbor built (kept if another trial still uses them) and dangling layers."""
    subprocess.run(['sg', 'docker', '-c', f'docker images -q "hb__{case}*" | xargs -r docker image rm >/dev/null 2>&1; '
                    'docker image prune -f >/dev/null'], check=False, timeout=600)


def wait_claude_token(path=None, sleep=time.sleep, now=time.time, cover=None):
    """Wait until the Claude OAuth token covers a whole trial. Any Claude client on the VM (Hermes itself)
    refreshes the token once it expires, so waiting past the expiry is enough; False after 2 h without one."""
    path = path or Path.home() / '.claude/.credentials.json'
    cover = 2400 + 900 if cover is None else cover  # agents.AGENT_TIMEOUT + its 600 s margin + 5 min
    deadline = now() + 7200
    while now() < deadline:
        try:
            remaining = json.loads(Path(path).read_text())['claudeAiOauth']['expiresAt'] / 1000 - now()
        except (OSError, KeyError, TypeError, ValueError):
            return False
        if remaining >= cover:
            return True
        wait = max(remaining, 0) + 180
        print(f'claude token covers {int(remaining // 60)} min: waiting {int(wait)} s for its refresh', flush=True)
        sleep(wait)
    return False


def run_one(item, measure=True):
    """Run one trial; a Claude trial is skipped (None, no JSON) once the weekly plan reaches CLAUDE_STOP_AT."""
    if item['harness'] == 'claude-code':
        used = claude_week_used()
        if used is None or used >= CLAUDE_STOP_AT:
            print(f'{item["slug"]}: skipped, Claude week at {used}% used (stop at {CLAUDE_STOP_AT}%)', flush=True)
            return None
        with CLAUDE_TOKEN:
            wait_claude_token()  # still expiring after the wait: the trial fails `infra:` and is retried once
    if item['harness'] == 'codex':
        with CODEX_GATE:
            ok = codex_gate()
        if not ok:
            print(f'{item["slug"]}: skipped, Codex week at {CODEX_STOP_AT}% used or more', flush=True)
            return None
    return _run_trial(item, measure)


def _run_trial(item, measure=True):
    from .measure import assemble_result  # measurement deps are only needed here
    error, trial = None, None
    for attempt in (1, 2):
        if (JOBS / item['slug']).exists():  # keep the failed attempt's logs next to the retry
            old = JOBS / f'{item["slug"]}.attempt{attempt - 1 or "-old"}'
            shutil.rmtree(old, ignore_errors=True)
            (JOBS / item['slug']).rename(old)
        proc = subprocess.run(item['command'], shell=True, capture_output=True, text=True)
        (JOBS / f'{item["slug"]}.harbor.log').write_text(proc.stdout[-20000:] + proc.stderr[-20000:])
        trial = trial_dir(item['slug'])
        error = run_error(trial)
        cleanup_images(item['case'])
        # Only infrastructure failures are retried; agent failures and refusals are results.
        if not (error or '').startswith('infra:') or attempt == 2:
            break
        print(f'{item["slug"]}: {error} — retrying once', flush=True)
    result = assemble_result(item['case_dir'], trial or JOBS / item['slug'] / 'missing', item['result'],
                             case_name=item['case'], harness=item['harness'], approach=item['approach'],
                             protocol=item['protocol'], rep=item['rep'], interrupt_after=item['interrupt_after'],
                             error=error, metrics=measure, mockup_dir=ROOT / 'results' / item['case'] / 'mockup')
    print(f'{item["slug"]}: tests {result["tests"]["passed"]}/{result["tests"]["total"]}'
          + (f' error={result["error"]}' if result.get('error') else ''), flush=True)
    return result


def main():
    parser = argparse.ArgumentParser(prog='sdd')
    sub = parser.add_subparsers(dest='command', required=True)
    sp = sub.add_parser('scan'); sp.add_argument('path')
    rp = sub.add_parser('run')
    rp.add_argument('--case', required=True); rp.add_argument('--reps', type=int, default=1)
    rp.add_argument('--configs'); rp.add_argument('--protocols')
    rp.add_argument('-j', type=int, default=MAX_JOBS); rp.add_argument('--force', action='store_true')
    rp.add_argument('--dry-run', action='store_true')
    rp.add_argument('--ak', action='append', default=[], help='extra agent kwarg key=value (checks: po_cmd, cli_override)')
    args = parser.parse_args()
    if args.command == 'scan':
        try:
            findings = scan(args.path)
        except (OSError, ValueError) as exc:
            parser.error(str(exc))
        for path, line in findings:
            print(f'{path}:{line}')
        return int(bool(findings))
    if not 1 <= args.j <= MAX_JOBS or args.reps < 1:
        parser.error(f'jobs must be 1–{MAX_JOBS} and reps must be positive')
    try:
        items = list(matrix(args.case, args.reps, args.configs.split(',') if args.configs else None,
                            args.protocols.split(',') if args.protocols else PROTOCOLS, args.force,
                            [kv.split('=', 1) for kv in args.ak]))
    except (OSError, ValueError, KeyError) as exc:
        parser.error(str(exc))
    if args.dry_run:
        for item in items:
            print(item['command'])
        return 0
    JOBS.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(max_workers=args.j) as pool:
        results = list(pool.map(run_one, items))
    done = [r for r in results if r is not None]
    print(f'{len(done)} runs, {sum(1 for r in done if r.get("error"))} with error, {len(results) - len(done)} skipped for quota')
    return 3 if len(done) < len(results) else 0


if __name__ == '__main__':
    raise SystemExit(main())
