import json

from sdd.measure import assemble_chain


def test_assemble_chain_records_feature_deltas_and_shared_artifacts(tmp_path):
    trial = tmp_path / "trial"
    agent = trial / "agent"
    agent.mkdir(parents=True)
    (agent / "sdd.json").write_text(
        json.dumps(
            {
                "features": [
                    {
                        "feature": 1,
                        "baseline_probe": {"active": True},
                        "tests": {"passed": 1, "total": 1, "results": {"a": True}},
                        "docs": {"files": 1, "bytes": 5, "existing_at_start": ["prd.md"], "opened": []},
                    },
                    {
                        "feature": 2,
                        "tests": {"passed": 1, "total": 2, "results": {"a": False, "b": True}},
                        "docs": {"files": 0, "bytes": 0, "existing_at_start": [], "opened": []},
                    },
                ]
            }
        )
    )
    (agent / "trajectory.raw.jsonl").write_text('{"session":1,"event":{}}\n')
    result_dir = tmp_path / "rep-1"
    results = assemble_chain(
        tmp_path,
        trial,
        result_dir,
        case_name="toy-chain",
        harness="codex",
        approach="plan",
        rep=1,
        approach_version="native",
        baseline="rtk-context-mode",
        metrics=False,
        judge=False,
        features_total=2,
    )
    assert len(results) == 2
    assert results[1]["tests"]["regressions"] == ["a"]
    assert results[1]["tests"]["new_passed"] == ["b"]
    assert results[0]["docs"]["ignored"] is True
    assert results[1]["docs"]["ignored"] is None
    assert results[0]["doc_lies"] is None
    assert results[1]["baseline"] == "rtk-context-mode"
    assert results[0]["baseline_active"] == {"active": True}
    assert results[1]["baseline_active"] is None
    assert json.loads((result_dir / "feature-02.json").read_text()) == results[1]
    assert "canary" in json.loads((result_dir / "trajectory.jsonl").read_text().splitlines()[0])


def test_baseline_items_leave_isolation():
    from sdd.measure import split_baseline

    seen = {
        "plugins": [],
        "hooks": ["SessionStart:startup", "Stop"],
        "mcp_servers": ["context-mode", "github"],
        "host_files": [
            "/tmp/sdd-claude-s1/settings.json",
            "/tmp/sdd-claude-s1/data/rtk",
            "/tmp/sdd-claude-s2/context-mode",
            "/tmp/sdd-claude-s1/skills/my-skill",
            "/tmp/sdd-claude-s1/.claude/CLAUDE.md",
        ],
    }
    rest, tools = split_baseline(seen, "rtk-context-mode")
    assert tools == ["context-mode", "rtk"]
    assert rest == {
        "plugins": [],
        "hooks": ["Stop"],
        "mcp_servers": ["github"],
        "host_files": ["/tmp/sdd-claude-s1/skills/my-skill", "/tmp/sdd-claude-s1/.claude/CLAUDE.md"],
    }
    assert split_baseline(seen, "native") == (seen, [])
