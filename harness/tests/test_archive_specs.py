import json

from sdd import measure
from sdd.approaches import CANARY


def put(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text)


def events(trial, rows):
    put(trial / "agent/trajectory.raw.jsonl", "\n".join(json.dumps({"event": row}) for row in rows))


def archive(tmp_path, *, docs=("openspec/**",), plan_mode=False, harness="claude-code", setup_files=None):
    return measure.archive_specs(
        tmp_path / "trial", tmp_path / "rep-1", docs=docs, plan_mode=plan_mode, harness=harness, setup_files=setup_files
    )


def test_changed_globs_scrubbing_and_safety(tmp_path):
    ws = tmp_path / "trial/agent/workspace"
    put(ws / "openspec/nested/a.md", "email me@example.com")
    put(ws / "openspec/unchanged.md", "unchanged")
    put(ws / "other.md", "outside glob")
    (ws / "openspec/binary.md").write_bytes(b"\xff")
    (ws / "openspec/big.md").write_bytes(b"x" * (256 * 1024 + 1))
    (ws / "openspec/link.md").symlink_to(ws / "other.md")
    put(
        tmp_path / "trial/agent/changed.txt",
        "openspec/nested/a.md\nopenspec/binary.md\nopenspec/big.md\nopenspec/link.md\nother.md\n",
    )
    result = archive(tmp_path)
    assert result == {
        "canary": CANARY,
        "files": [{"path": "openspec/nested/a.md", "bytes": len(b"email <email>"), "kind": "repo"}],
    }
    assert (tmp_path / "rep-1/specs/openspec/nested/a.md").read_text() == "email <email>"
    assert json.loads((tmp_path / "rep-1/specs.json").read_text()) == result


def test_setup_filter_and_clean_rerun(tmp_path):
    ws = tmp_path / "trial/agent/workspace"
    put(ws / "openspec/a.md", "same")
    put(ws / "openspec/b.md", "changed")
    put(tmp_path / "rep-1/specs/stale.md", "stale")
    result = archive(
        tmp_path, setup_files=[{"path": "openspec/a.md", "bytes": 4}, {"path": "openspec/b.md", "bytes": 1}]
    )
    assert [f["path"] for f in result["files"]] == ["openspec/b.md"]
    assert not (tmp_path / "rep-1/specs/stale.md").exists()


def test_claude_plan_replay(tmp_path):
    path = "/tmp/sdd-claude-s1/plans/idea.md"

    def tool(name, value):
        return {
            "type": "assistant",
            "message": {"content": [{"type": "tool_use", "name": name, "input": {"file_path": path, **value}}]},
        }

    events(
        tmp_path / "trial",
        [
            tool("Write", {"content": "old old"}),
            tool("Edit", {"old_string": "old", "new_string": "new"}),
            tool("MultiEdit", {"edits": [{"old_string": "old", "new_string": "done", "replace_all": True}]}),
        ],
    )
    with (tmp_path / "trial/agent/trajectory.raw.jsonl").open("a") as f:
        f.write("\ninvalid json\n")
    result = archive(tmp_path, plan_mode=True)
    assert result["files"] == [{"path": "plan/idea.md", "bytes": len(b"new done"), "kind": "plan"}]
    assert (tmp_path / "rep-1/specs/plan/idea.md").read_text() == "new done"


def test_copied_claude_plan_takes_precedence(tmp_path):
    put(tmp_path / "trial/agent/plans/session-1/nested/real.md", "actual me@example.com")
    events(
        tmp_path / "trial",
        [
            {
                "type": "assistant",
                "message": {
                    "content": [
                        {
                            "type": "tool_use",
                            "name": "Write",
                            "input": {"file_path": "/x/plans/fake.md", "content": "fake"},
                        }
                    ]
                },
            }
        ],
    )
    result = archive(tmp_path, plan_mode=True)
    assert [f["path"] for f in result["files"]] == ["plan/real.md"]
    assert (tmp_path / "rep-1/specs/plan/real.md").read_text() == "actual <email>"


def test_codex_last_plan_and_disabled_mode(tmp_path):
    def row(text):
        return {"method": "item/completed", "params": {"item": {"type": "plan", "text": text}}}

    events(tmp_path / "trial", [row("first"), row("last me@example.com")])
    result = archive(tmp_path, plan_mode=True, harness="codex")
    assert result["files"] == [{"path": "plan/plan.md", "bytes": len(b"last <email>"), "kind": "plan"}]
    assert (tmp_path / "rep-1/specs/plan/plan.md").read_text() == "last <email>"
    assert archive(tmp_path, plan_mode=False, harness="codex")["files"] == []
    assert not (tmp_path / "rep-1/specs/plan/plan.md").exists()
    events(tmp_path / "trial", [row("first"), row("  ")])
    assert archive(tmp_path, plan_mode=True, harness="codex")["files"] == []


def test_empty_index_and_assembly(tmp_path):
    assert archive(tmp_path) == {"canary": CANARY, "files": []}
    approach = tmp_path / "custom.toml"
    put(approach, 'version = "1"\ndocs = ["openspec/**"]\n')
    put(tmp_path / "trial/agent/workspace/openspec/a.md", "hello")
    measure.assemble_result(
        tmp_path,
        tmp_path / "trial",
        tmp_path / "published/rep-1.json",
        case_name="toy",
        harness="codex",
        approach="custom",
        approach_path=approach,
        approach_version="1",
        protocol="one-shot",
        rep=1,
        metrics=False,
    )
    data = json.loads((tmp_path / "published/rep-1/specs.json").read_text())
    assert data["files"] == [{"path": "openspec/a.md", "bytes": 5, "kind": "repo"}]


def test_chain_archives_and_archive_failure_does_not_break_assembly(tmp_path, monkeypatch):
    approach = tmp_path / "custom.toml"
    put(approach, 'version = "1"\ndocs = ["openspec/**"]\n')
    trial = tmp_path / "trial"
    put(trial / "agent/workspace/openspec/a.md", "hello")
    out = tmp_path / "rep-1"
    args = {
        "case_name": "toy",
        "harness": "codex",
        "approach": "custom",
        "approach_path": approach,
        "approach_version": "1",
        "baseline": "native",
        "rep": 1,
        "metrics": False,
        "judge": False,
        "features_total": 0,
    }
    assert measure.assemble_chain(tmp_path, trial, out, **args) == []
    assert json.loads((out / "specs.json").read_text())["files"][0]["path"] == "openspec/a.md"

    def fail(*args, **kwargs):
        raise OSError("archive error")

    monkeypatch.setattr(measure, "archive_specs", fail)
    result = measure.assemble_result(
        tmp_path,
        trial,
        tmp_path / "other.json",
        case_name="toy",
        harness="codex",
        approach="custom",
        approach_path=approach,
        approach_version="1",
        protocol="one-shot",
        rep=1,
        metrics=False,
    )
    assert result["case"] == "toy"
    assert not (tmp_path / "other/specs.json").exists()
