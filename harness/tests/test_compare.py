import json

from sdd import cli
from sdd.approaches import CANARY


def result(approach, passed=1):
    return {
        "canary": CANARY,
        "case": "toy",
        "harness": "codex",
        "approach": approach,
        "protocol": "one-shot",
        "rep": 1,
        "date": "today",
        "versions": {},
        "tests": {"passed": passed, "total": 2},
        "visual": [],
        "code": {},
        "cost": {"input_tokens": 2, "output_tokens": 3, "cached_tokens": 0, "duration_s": 5},
        "po_questions": 1,
        "isolation": {k: [] for k in ("plugins", "hooks", "mcp_servers", "host_files")},
        "trajectory": "trajectory.jsonl",
    }


def test_compare_ranks_and_validates(tmp_path, monkeypatch, capsys):
    monkeypatch.setattr(cli, "ROOT", tmp_path)
    user = tmp_path / "mine.json"
    user.write_text(json.dumps(result("mine", 2)))
    pub = tmp_path / "results/toy/codex__plan/one-shot/rep-1.json"
    pub.parent.mkdir(parents=True)
    pub.write_text(json.dumps(result("plan")))
    assert cli.compare([str(user)], json_output=True) == 0
    data = json.loads(capsys.readouterr().out)
    assert [g["approach"] for g in data["comparisons"][0]["groups"]] == ["mine", "plan"]
    user.write_text("{}")
    assert cli.compare([str(user)]) == 1
    assert "invalid:" in capsys.readouterr().out


def test_isolation_and_error_counts(tmp_path, monkeypatch, capsys):
    monkeypatch.setattr(cli, "ROOT", tmp_path)
    good = tmp_path / "rep-1.json"
    good.write_text(json.dumps(result("mine", 2)))
    bad = result("mine", 0)
    bad["error"] = "agent failed"
    (tmp_path / "rep-2.json").write_text(json.dumps(bad))
    isolated = result("other")
    isolated["isolation"]["hooks"] = ["hook"]
    (tmp_path / "rep-3.json").write_text(json.dumps(isolated))
    assert cli.compare([str(tmp_path)], json_output=True) == 0
    data = json.loads(capsys.readouterr().out)
    assert len(data["set_aside"]) == 1
    group = data["comparisons"][0]["groups"][0]
    assert (group["n"], group["errors"], group["pass_rate"]) == (2, 1, 100)
