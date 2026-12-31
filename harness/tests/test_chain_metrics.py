from sdd.chain import doc_lies, docs_opened, hallucinations, new_passed, regressions


def test_changed_test_ids_are_not_regressions():
    previous = {"old": True, "same": True, "failed": False}
    current = {"new": True, "same": False, "failed": True}
    assert regressions(previous, current) == ["same"]
    assert new_passed(previous, current) == ["failed", "new"]


def test_only_reads_of_existing_docs_count():
    events = [
        {
            "event": {
                "type": "assistant",
                "message": {
                    "content": [
                        {"type": "tool_use", "name": "Read", "input": {"file_path": "/app/specs/a.md"}},
                        {"type": "tool_use", "name": "Write", "input": {"file_path": "/app/other.md"}},
                    ]
                },
            }
        },
        {
            "event": {
                "method": "item/started",
                "params": {"item": {"type": "commandExecution", "command": "cat prd.md"}},
            }
        },
    ]
    assert docs_opened(events, ["prd.md", "specs/a.md", "other.md"]) == ["prd.md", "specs/a.md"]


def test_hallucinations_require_tool_errors():
    events = [
        {
            "event": {
                "type": "user",
                "message": {
                    "content": [
                        {
                            "type": "tool_result",
                            "tool_use_id": "a",
                            "is_error": True,
                            "content": "No such file or directory: x",
                        },
                        {"type": "tool_result", "is_error": False, "content": "command not found"},
                    ]
                },
            }
        },
        {
            "event": {
                "method": "item/completed",
                "params": {
                    "item": {
                        "type": "commandExecution",
                        "command": "foo",
                        "exitCode": 1,
                        "aggregatedOutput": "command not found: foo",
                    }
                },
            }
        },
    ]
    result = hallucinations(events)
    assert result["count"] == 2
    assert len(result["examples"]) == 2


def test_doc_lies_accepts_valid_judgement_and_handles_missing_docs(tmp_path):
    (tmp_path / "prd.md").write_text("The app has a save button")
    (tmp_path / "app.js").write_text("const save = false")
    changed = tmp_path / "changed.txt"
    changed.write_text("app.js\n")
    seen = []

    def judge(prompt):
        seen.append(prompt)
        return '[{"claim":"save button","doc":"prd.md","evidence":"app.js"}]'

    result = doc_lies(tmp_path, ["prd.md"], command=judge, changed=changed)
    assert result["count"] == 1
    assert "app.js" in seen[0] and "prd.md" in seen[0]
    assert doc_lies(tmp_path, ["missing.md"], command=judge) is None
    docs_dir = tmp_path / "specs"
    docs_dir.mkdir()
    (docs_dir / "nested.md").write_text("A claim")
    seen.clear()
    assert doc_lies(tmp_path, ["specs/**"], command=judge)["count"] == 1
    assert "specs/nested.md" in seen[0]
    assert doc_lies(tmp_path, ["prd.md"], command=lambda _: "invalid") is None

    def broken(_):
        raise RuntimeError("judge failed")

    assert doc_lies(tmp_path, ["prd.md"], command=broken) is None
