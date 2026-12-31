from sdd.session import MAX_ROUNDS, run_session


def test_round_cap_leaves_room_for_one_question_per_turn_workflows():
    # Superpowers' brainstorming asks one topic per turn, then design and plan approval:
    # 12 exchanges on the greenfield brief before its first line of code. The cap only stops loops.
    calls = []

    def turn(prompt, mode):
        calls.append(prompt)
        return {"final_text": "Question?" if len(calls) < 20 else "Built."}

    def po(text, session):
        return {"kind": "question", "answer": "Answer"} if text == "Question?" else {"kind": "done", "answer": ""}

    assert run_session(turn, po, "initial", "default", 1).get("error") is None
    assert MAX_ROUNDS == 30

    def loop(prompt, mode):
        return {"final_text": "Question?"}

    assert run_session(loop, po, "initial", "default", 1)["error"] == "agent: exceeded 30 rounds"


def test_plan_questions_approval_and_stop():
    calls = []

    def turn(prompt, mode):
        calls.append((prompt, mode))
        return {"final_text": ["Question?", "My plan.", "Done."][len(calls) - 1]}

    def po(text, session):
        return {"kind": "question" if text == "Question?" else "done", "answer": "Answer"}

    run_session(turn, po, "initial", "plan", 1)
    assert calls == [("initial", "plan"), ("Answer", "plan"), ("The plan is approved. Implement it now.", "default")]


def test_refusal_stops_before_po():
    def turn(prompt, mode):
        return {"error": "refused: blocked"}

    def po(*args):
        raise AssertionError("must not call PO")

    assert run_session(turn, po, "initial", "default", 1)["error"] == "refused: blocked"


def test_plan_ready_with_approval_question_switches_to_execution():
    calls = []
    outs = [{"final_text": "Plan written. Approve?", "plan_ready": True}, {"final_text": "Built."}]

    def turn(prompt, mode):
        calls.append((prompt, mode))
        return outs[len(calls) - 1]

    def po(text, session):
        return {"kind": "question", "answer": "Approved."} if "Approve" in text else {"kind": "done", "answer": ""}

    run_session(turn, po, "initial", "plan", 1)
    assert calls == [("initial", "plan"), ("Approved.\n\nThe plan is approved. Implement it now.", "default")]


def test_claude_plan_file_write_marks_plan_ready():
    from sdd.drive_claude import ClaudeEvents, outcome

    e = ClaudeEvents()
    e.accept(
        {
            "type": "assistant",
            "message": {
                "content": [{"type": "tool_use", "name": "Write", "input": {"file_path": "/tmp/h/plans/x.md"}}]
            },
        }
    )
    assert outcome(e)["plan_ready"] is True
    e.new_turn()
    assert outcome(e)["plan_ready"] is False
    e.accept(
        {
            "type": "assistant",
            "message": {
                "content": [{"type": "tool_use", "name": "Write", "input": {"file_path": "/app/site/index.html"}}]
            },
        }
    )
    assert outcome(e)["plan_ready"] is False


def test_codex_plan_item_marks_plan_ready():
    from sdd.drive_claude import outcome
    from sdd.drive_codex import CodexEvents

    e = CodexEvents()
    e.accept({"method": "item/completed", "params": {"item": {"type": "plan", "text": "1. build"}}})
    assert outcome(e)["plan_ready"] is True


def test_progress_report_gets_fixed_continue_until_finished():
    calls = []

    def turn(prompt, mode):
        calls.append((prompt, mode))
        return {"final_text": ["Researched the API.", "Built the app."][len(calls) - 1]}

    def po(text, session):
        return {"kind": "progress" if text.startswith("Researched") else "done", "answer": ""}

    run_session(turn, po, "initial", "default", 1)
    assert calls == [("initial", "default"), ("Continue until the requested work is finished.", "default")]


def test_empty_po_answer_gets_the_fixed_continue_nudge():
    # Seen on OpenSpec: the agent stops after its plan asking to be told to apply it, the PO
    # classes that as a question with an empty answer, and `claude --resume` refuses an empty prompt.
    calls = []
    outs = [{"final_text": "Plan written. Ask me to apply it."}, {"final_text": "Built."}]

    def turn(prompt, mode):
        calls.append((prompt, mode))
        return outs[len(calls) - 1]

    def po(text, session):
        return (
            {"kind": "question", "questions": 0, "answer": " "} if "apply" in text else {"kind": "done", "answer": ""}
        )

    assert run_session(turn, po, "initial", "default", 1).get("error") is None
    assert calls == [("initial", "default"), ("Continue until the requested work is finished.", "default")]
