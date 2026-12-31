"""Autonomous protocol (--po none), repetitions and cache-inclusive cost."""

import json
import subprocess
import sys

import pytest
from sdd import cli
from sdd.approaches import CANARY, PO_NOTE, initial_prompt
from sdd.kpis import build_report
from sdd.measure import total_tokens
from sdd.session import APPROVE, run_session


def test_no_po_session_is_one_turn_and_plan_gets_only_the_fixed_approval():
    calls = []

    def turn(prompt, mode):
        calls.append((prompt, mode))
        return {"final_text": "Which colour do you prefer?"}

    run_session(turn, None, "ticket", "default", 1)
    assert calls == [("ticket", "default")]
    calls.clear()
    run_session(turn, None, "ticket", "plan", 1)
    assert calls == [("ticket", "plan"), (APPROVE, "default")]


def test_no_po_prompt_does_not_mention_a_product_owner():
    approach = {"prompt": "Use your method."}
    assert PO_NOTE in initial_prompt(approach, "Ticket.")
    autonomous = initial_prompt(approach, "Ticket.", "none")
    assert autonomous == "Use your method.\n\nTicket."
    assert "product owner" not in autonomous.lower()


def test_three_reps_without_po_write_rep_1_to_3_apart_from_simulated_runs():
    items = list(cli.matrix("toy", reps=3, configs=["codex__plan"], protocols=("one-shot",), force=True, po="none"))
    paths = [item["result"] for item in items]
    assert [p.name for p in paths] == ["rep-1.json", "rep-2.json", "rep-3.json"]
    assert {p.parent.name for p in paths} == {"one-shot@no-po"}
    assert all("po=none" in item["command"] for item in items)
    assert all(item["slug"].endswith(f"-no-po-{n}") for n, item in enumerate(items, 1))
    simulated = list(cli.matrix("toy", reps=1, configs=["codex__plan"], protocols=("one-shot",), force=True))
    assert simulated[0]["result"].parent.name == "one-shot" and "po=" not in simulated[0]["command"]
    with pytest.raises(ValueError, match="unknown po mode"):
        list(cli.matrix("toy", configs=["codex__plan"], po="maybe"))


def test_help_shows_po_and_reps():
    out = subprocess.run(
        [sys.executable, "-m", "sdd.cli", "run", "--help"], check=False, capture_output=True, text=True
    ).stdout
    assert "--po {simulated,none}" in out and "--reps" in out and "rep-1" in out


def test_total_tokens_counts_cache_reads():
    assert total_tokens({"input_tokens": 2, "output_tokens": 3, "cached_tokens": 100}) == 105


def result(po, rep=1):
    data = {
        "canary": CANARY,
        "case": "toy",
        "harness": "codex",
        "approach": "plan",
        "protocol": "one-shot",
        "rep": rep,
        "date": "today",
        "versions": {},
        "tests": {"passed": 1, "total": 2},
        "visual": [],
        "code": {},
        "cost": {"input_tokens": 2, "output_tokens": 3, "cached_tokens": 100, "duration_s": 5},
        "po_questions": 0,
        "isolation": {k: [] for k in ("plugins", "hooks", "mcp_servers", "host_files")},
        "trajectory": "trajectory.jsonl",
    }
    if po:
        data["po"] = po
    return data


def test_compare_keeps_no_po_runs_apart_and_reports_cache_inclusive_tokens(tmp_path, monkeypatch, capsys):
    monkeypatch.setattr(cli, "ROOT", tmp_path)
    (tmp_path / "rep-1.json").write_text(json.dumps(result(None)))
    (tmp_path / "rep-2.json").write_text(json.dumps(result("none")))
    assert cli.compare([str(tmp_path)], json_output=True) == 0
    groups = json.loads(capsys.readouterr().out)["comparisons"][0]["groups"]
    assert sorted(g["po"] for g in groups) == ["none", "simulated"]
    assert all((g["tokens"], g["tokens_with_cache"]) == (5, 105) for g in groups)
    assert cli.compare([str(tmp_path)]) == 0
    text = capsys.readouterr().out
    assert "plan@no-po" in text and "+cache" in text


def test_kpis_name_no_po_arms_and_add_cache_inclusive_tokens(tmp_path):
    for po, segment in ((None, "one-shot"), ("none", "one-shot@no-po")):
        for rep in (1, 2, 3):
            path = tmp_path / "results" / "toy" / "codex__plan" / segment / f"rep-{rep}.json"
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(json.dumps(result(po, rep)))
    arms = {arm["arm"]: arm for arm in build_report(tmp_path / "results", tmp_path)["one_shot"]}
    assert set(arms) == {"codex__plan", "codex__plan@no-po"}
    assert [run["rep"] for run in arms["codex__plan@no-po"]["runs"]] == [1, 2, 3]
    assert all(run["tokens_with_cache"] == 105 for run in arms["codex__plan@no-po"]["runs"])
