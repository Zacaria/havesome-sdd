import json
import sys

from sdd.approaches import APPROVE
from sdd.drive_claude import ClaudeEvents, ClaudeSession
from sdd.session import run_session


def test_fake_claude_plan_po_resume_and_accounting(tmp_path):
    fake = tmp_path / "claude.py"
    fake.write_text(
        """import json,sys\na=sys.argv[1:]; p=sys.stdin.read()\nassert p not in a\nif "--session-id" in a: text="Which colour?"\nelif "--permission-mode" in a: text="The plan"\nelse: text="Done"\nprint(json.dumps({"type":"assistant","message":{"content":[{"type":"tool_use"}]}}),flush=True)\nprint(json.dumps({"type":"result","result":text,"usage":{"input_tokens":2,"output_tokens":1}}),flush=True)\n"""
    )
    log = tmp_path / "events.jsonl"
    session = ClaudeSession([sys.executable, str(fake)], "model", None, log, session=2)
    replies = iter([{"kind": "question", "answer": "Blue"}, {"kind": "done"}, {"kind": "done"}])
    outcome = run_session(session.turn, lambda *_: next(replies), "Build", "plan", 2)
    assert outcome["final_text"] == "Done"
    assert session.events.tool_calls == 3
    assert session.events.input_tokens == 6
    rows = list(map(json.loads, log.read_text().splitlines()))
    assert [x["turn"] for x in rows] == [1, 1, 2, 2, 3, 3]
    assert all(x["session"] == 2 for x in rows)
    assert APPROVE == "The plan is approved. Implement it now."


def test_tool_result_policy_text_is_not_refusal():
    events = ClaudeEvents()
    events.accept({"type": "user", "message": {"content": [{"type": "tool_result", "content": "usage policy"}]}})
    assert events.error is None


def test_refusal_and_exit_errors(tmp_path):
    fake = tmp_path / "fake.py"
    fake.write_text(
        "import json,sys\np=sys.stdin.read()\nif p=='crash': print('cli failed',file=sys.stderr); sys.exit(7)\nprint(json.dumps({'type':'result','is_error':True,'result':'Usage Policy blocked'}))\n"
    )
    session = ClaudeSession([sys.executable, str(fake)], "m", None, tmp_path / "log")
    assert session.turn("refuse", "default")["error"] == "refused: Usage Policy blocked"
    crash = ClaudeSession([sys.executable, str(fake)], "m", None, tmp_path / "log")
    assert crash.turn("crash", "default")["error"] == "agent: cli failed"


def test_unfinished_turn_keeps_its_tokens():
    from sdd.drive_claude import ClaudeEvents

    ev = ClaudeEvents()
    msg = lambda i, tool: {
        "type": "assistant",
        "message": {
            "id": f"m{i}",
            "usage": {"input_tokens": 100, "output_tokens": 10, "cache_read_input_tokens": 50},
            "content": [{"type": "tool_use"} if tool else {"type": "text", "text": "x"}],
        },
    }
    ev.accept(msg(1, False))
    ev.accept(msg(1, False))  # same message streamed twice: counted once
    assert ev.accept(msg(2, True)) is False
    assert ev.accept(msg(3, True)) is False
    assert (ev.input_tokens, ev.output_tokens, ev.cached_tokens) == (300, 30, 150)
    ev2 = ClaudeEvents()
    ev2.accept(msg(1, False))
    ev2.accept({"type": "result", "usage": {"input_tokens": 7, "output_tokens": 1}})
    assert (ev2.input_tokens, ev2.output_tokens) == (7, 1)  # the result's exact usage replaces the estimate


def _result(session, usage, models):
    return {
        "type": "result",
        "session_id": session,
        "usage": usage,
        "modelUsage": {
            name: {"inputTokens": i, "cacheCreationInputTokens": c, "cacheReadInputTokens": r, "outputTokens": o}
            for name, (i, c, r, o) in models.items()
        },
    }


def test_subagent_tokens_come_from_model_usage():
    # Like pstack: `usage` holds the main thread only; modelUsage is cumulative for the session,
    # repeated on a second result of the same turn and carried over by --resume.
    ev = ClaudeEvents()
    ev.accept(
        {
            "type": "assistant",
            "message": {
                "id": "m1",
                "content": [{"type": "tool_use", "name": "Agent", "input": {}}],
                "usage": {"input_tokens": 5, "output_tokens": 5},
            },
        }
    )
    ev.accept(
        _result("s", {"input_tokens": 10, "output_tokens": 20}, {"opus": (10, 100, 1000, 200), "haiku": (1, 9, 0, 30)})
    )
    ev.accept(
        _result("s", {"input_tokens": 1, "output_tokens": 1}, {"opus": (10, 100, 1000, 200), "haiku": (1, 9, 0, 30)})
    )
    ev.new_turn()
    ev.accept(
        _result("s", {"input_tokens": 3, "output_tokens": 3}, {"opus": (20, 200, 3000, 400), "haiku": (1, 9, 0, 30)})
    )
    assert (ev.input_tokens, ev.output_tokens, ev.cached_tokens) == (230, 430, 3000)
    ev.accept(_result("s", {}, {"opus": (1, 1, 1, 1)}))  # a counter that restarts is added, never lost
    assert (ev.input_tokens, ev.output_tokens, ev.cached_tokens) == (232, 431, 3001)


def test_without_subagents_model_usage_matches_usage():
    turns = [(4, 40, 400, 7), (6, 60, 600, 9)]
    old, new = ClaudeEvents(), ClaudeEvents()
    done = [0, 0, 0, 0]
    for i, c, r, o in turns:
        usage = {"input_tokens": i, "cache_creation_input_tokens": c, "cache_read_input_tokens": r, "output_tokens": o}
        old.accept({"type": "result", "usage": usage})
        done = [a + b for a, b in zip(done, (i, c, r, o))]
        new.accept(_result("s", usage, {"opus": tuple(done)}))
    assert (
        (new.input_tokens, new.output_tokens, new.cached_tokens)
        == (old.input_tokens, old.output_tokens, old.cached_tokens)
        == (110, 16, 1000)
    )


def test_recost_rewrites_tokens_from_the_trajectory(tmp_path):
    from sdd.drive_claude import recost

    run = tmp_path / "rep-1"
    run.mkdir()
    rows = [
        {"canary": "x"},
        {
            "session": 1,
            "turn": 1,
            "event": _result("s", {"input_tokens": 1, "output_tokens": 1}, {"opus": (5, 5, 50, 20)}),
        },
    ]
    (run / "trajectory.jsonl").write_text("\n".join(json.dumps(r) for r in rows) + '\n{"broken": "\\q"}\n')
    result = tmp_path / "rep-1.json"
    result.write_text(
        json.dumps(
            {
                "harness": "claude-code",
                "trajectory": "rep-1/trajectory.jsonl",
                "cost": {"input_tokens": 1, "output_tokens": 1, "cached_tokens": 0, "duration_s": 9, "tool_calls": 2},
            }
        )
    )
    assert recost(result)[1] == {"input_tokens": 10, "output_tokens": 20, "cached_tokens": 50}
    assert json.loads(result.read_text())["cost"] == {
        "input_tokens": 10,
        "output_tokens": 20,
        "cached_tokens": 50,
        "duration_s": 9,
        "tool_calls": 2,
    }
    result.write_text(
        json.dumps(
            {
                "harness": "claude-code",
                "trajectory": "rep-1/trajectory.jsonl",
                "cost": {"input_tokens": 1, "output_tokens": 1, "cached_tokens": 0, "total_tokens": 2},
            }
        )
    )
    recost(result)
    assert json.loads(result.read_text())["cost"]["total_tokens"] == 80
    codex = tmp_path / "codex.json"
    codex.write_text(json.dumps({"harness": "codex", "trajectory": "rep-1/trajectory.jsonl", "cost": {}}))
    assert recost(codex) is None
