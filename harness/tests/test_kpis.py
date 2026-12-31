import json
import subprocess
import sys

from sdd.approaches import CANARY
from sdd.kpis import (
    ROOT,
    build_report,
    compare_arm,
    dumps,
    freeze_baseline,
    outside_results,
    repetition_from_dir,
    slope,
)


def feature(number, passed, inp, out, **kw):
    return {
        "canary": CANARY,
        "case": "project-life",
        "harness": kw.get("harness", "claude-code"),
        "approach": kw.get("approach", "plan"),
        "protocol": "chain",
        "rep": 1,
        "feature": number,
        "features_total": kw.get("features_total", 2),
        "date": "2026-12-18",
        "versions": {
            "harness": "1",
            "model": kw.get("model", "m"),
            "approach": "native",
            "harbor": kw.get("harbor", "0.26.0"),
        },
        "baseline": kw.get("baseline", "rtk-context-mode"),
        "baseline_tools": kw.get("tools", ["context-mode", "rtk"]),
        "tests": {"passed": passed, "total": passed + 1, "new_passed": [], "regressions": kw.get("regressions", [])},
        "cost": {
            "input_tokens": inp,
            "output_tokens": out,
            "cached_tokens": kw.get("cached", 1000),
            "duration_s": 1,
            "tool_calls": 1,
        },
        "docs": {"files": 0, "bytes": 0, "opened": [], "ignored": kw.get("ignored", None)},
        "hallucinations": {"count": kw.get("hallucinations", 0), "examples": []},
        "doc_lies": None,
        "po_questions": kw.get("po", 1),
        "error": None,
    }


def write_chain(root, features):
    harness = features[0]["harness"]
    approach = features[0]["approach"]
    rep = root / "results" / "project-life" / f"{harness}__{approach}" / "chain" / "rep-1"
    rep.mkdir(parents=True, exist_ok=True)
    for item in features:
        (rep / f"feature-{item['feature']:02d}.json").write_text(json.dumps(item), encoding="utf-8")
    return rep


def test_chain_ratio_excludes_cache_and_uses_the_last_feature(tmp_path):
    write_chain(
        tmp_path,
        [
            feature(1, passed=2, inp=8, out=2, cached=5000, regressions=["old"], ignored=True, po=3),
            feature(
                2, passed=4, inp=20, out=10, cached=9000, regressions=["a", "b"], ignored=None, po=4, hallucinations=2
            ),
        ],
    )
    report = build_report(tmp_path / "results", tmp_path)
    chain = report["chains"][0]
    assert chain["cost_per_quality"]["tokens"] == 40
    assert chain["cost_per_quality"]["cached_tokens"] == 14000
    assert chain["cost_per_quality"]["passed"] == 4
    assert chain["cost_per_quality"]["tokens_per_passed"] == "10.000000"
    assert [item["tokens_per_passed"] for item in chain["features"]] == ["5.000000", "7.500000"]
    assert chain["operating"]["regressions"] == 3
    assert chain["operating"]["regression_ids"] == [{"feature": 1, "ids": ["old"]}, {"feature": 2, "ids": ["a", "b"]}]
    assert (chain["operating"]["ignored_true"], chain["operating"]["ignored_null"]) == (1, 1)
    assert chain["operating"]["po_questions"] == 7
    assert chain["operating"]["hallucinations"] == 2
    assert chain["operating"]["doc_lies"] is None
    assert chain["operating"]["cost_drift_late_minus_early"] is None
    assert chain["operating"]["cost_drift_slope"] == slope([(1, 10), (2, 30)])
    assert report["unsupported"]["doc_lies_present"] == 0


def test_twelve_feature_drift_and_zero_passed(tmp_path):
    write_chain(tmp_path, [feature(i, passed=2, inp=100, out=0, features_total=12) for i in range(1, 13)])
    report = build_report(tmp_path / "results", tmp_path)
    operating = report["chains"][0]["operating"]
    assert operating["cost_drift_slope"] == "0.000000"
    assert operating["cost_drift_late_minus_early"] == "0.000000"
    zero = tmp_path / "results" / "toy" / "codex__plan" / "one-shot"
    zero.mkdir(parents=True)
    run = feature(1, passed=0, inp=4, out=6)
    run["protocol"] = "one-shot"
    run["case"] = "toy"
    run["harness"] = "codex"
    del run["feature"]
    del run["features_total"]
    (zero / "rep-1.json").write_text(json.dumps(run), encoding="utf-8")
    other = dict(run)
    other["rep"] = 2
    other["tests"] = {"passed": 2, "total": 4}
    other["cost"] = {"input_tokens": 6, "output_tokens": 4, "cached_tokens": 0, "duration_s": 1}
    (zero / "rep-2.json").write_text(json.dumps(other), encoding="utf-8")
    interrupted = dict(run)
    interrupted["protocol"] = "interrupted"
    interrupted["rep"] = 1
    (zero.parent / "interrupted").mkdir()
    (zero.parent / "interrupted" / "rep-1.json").write_text(json.dumps(interrupted), encoding="utf-8")
    report = build_report(tmp_path / "results", tmp_path)
    arm = next(item for item in report["one_shot"] if item["case"] == "toy")
    assert arm["runs_without_passed"] == 1
    assert arm["tokens_per_passed_mean"] == "5.000000"
    assert any(path.endswith("interrupted/rep-1.json") for path in report["excluded_interrupted"])
    assert dumps(report) == dumps(build_report(tmp_path / "results", tmp_path))


def test_one_change_is_published_and_two_changes_are_refused(tmp_path):
    write_chain(tmp_path, [feature(1, 2, 1, 1), feature(2, 4, 2, 2)])
    report = build_report(tmp_path / "results", tmp_path)
    baseline_arm = freeze_baseline(report, "2026-12-18")["arms"][0]
    same = repetition_from_dir(tmp_path / baseline_arm["source"], tmp_path)
    assert compare_arm(baseline_arm, same)["ok"] is True
    assert compare_arm(baseline_arm, same, declared="")["ok"] is False
    assert compare_arm(baseline_arm, same)["delta"]["cost_per_quality"]["delta"]["tokens"] == 0
    write_chain(tmp_path, [feature(1, 2, 5, 1), feature(2, 4, 2, 2)])
    grown = compare_arm(baseline_arm, repetition_from_dir(tmp_path / baseline_arm["source"], tmp_path))
    assert grown["ok"] is True and grown["changed"] == []
    assert grown["delta"]["cost_per_quality"]["delta"]["tokens"] == 4
    changed = [feature(1, 2, 1, 1, model="other"), feature(2, 4, 2, 2, model="other")]
    write_chain(tmp_path, changed)
    candidate = repetition_from_dir(tmp_path / baseline_arm["source"], tmp_path)
    one = compare_arm(baseline_arm, candidate, declared="versions.model")
    assert one["ok"] is True
    assert [item["parameter"] for item in one["changed"]] == ["versions.model"]
    assert compare_arm(baseline_arm, candidate, declared="versions.harbor")["ok"] is False
    both = [feature(1, 2, 1, 1, model="other", harbor="9"), feature(2, 4, 2, 2, model="other", harbor="9")]
    write_chain(tmp_path, both)
    refused = compare_arm(baseline_arm, repetition_from_dir(tmp_path / baseline_arm["source"], tmp_path))
    assert refused["ok"] is False and refused["delta"] is None
    short = [feature(1, 2, 1, 1)]
    # A different arm directory keeps the baseline files intact for the short chain.
    short_root = tmp_path / "short"
    write_chain(short_root, short)
    partial = repetition_from_dir(
        short_root / "results" / "project-life" / "claude-code__plan" / "chain" / "rep-1", short_root
    )
    assert compare_arm(baseline_arm, partial)["ok"] is False


def test_refuses_to_write_inside_results(tmp_path):
    try:
        outside_results(tmp_path / "results" / "kpis.json", tmp_path)
    except ValueError as exc:
        assert "results" in str(exc)
    else:
        raise AssertionError("write into results was allowed")


def test_published_report_reproduces_and_matches_the_recomputed_headlines():
    report = build_report(ROOT / "results", ROOT)
    assert (ROOT / "kpis" / "report.json").read_text(encoding="utf-8") == dumps(report)
    arms = {row["arm"]: row for row in report["headline"]}
    assert arms["claude-code__plan"]["tokens_per_passed"] == "11866.347826"
    assert arms["claude-code__spec-kit"]["tokens_per_passed"] == "38766.205128"
    assert arms["claude-code__plan"]["feature_12_tokens_per_passed"] == "803.521739"
    assert arms["claude-code__spec-kit"]["feature_12_tokens_per_passed"] == "2866.794872"
    assert arms["claude-code__plan"]["ignored_null"] == 12
    assert arms["claude-code__plan"]["ignored_true"] == 0
    assert report["unsupported"]["doc_lies_present"] == 0
    assert report["unsupported"]["doc_lies_null"] == 96
    indicative = {row["arm"]: row for row in report["indicative"]["arms"]}
    assert indicative["claude-code__plan"]["chain_minus_stated"] == "-33.652174"
    assert indicative["claude-code__spec-kit"]["chain_minus_stated"] == "-33.794872"
    assert all(row["complete"] for row in report["headline"])
    baseline = json.loads((ROOT / "kpis" / "project-life-baseline.json").read_text(encoding="utf-8"))
    assert baseline["frozen_on"] == "2026-12-18"
    assert {arm["source"] for arm in baseline["arms"]} == {row["source"] for row in report["headline"]}
    errors = subprocess.run(
        [sys.executable, "-m", "sdd.cli", "kpis", "check"],
        check=False,
        cwd=ROOT / "harness",
        capture_output=True,
        text=True,
    )
    assert errors.returncode == 0, errors.stdout + errors.stderr
    assert errors.stdout == "ok\n"
