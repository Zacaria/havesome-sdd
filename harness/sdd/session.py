"""Shared PO/plan session policy; transports are injected by the drivers."""

from .approaches import APPROVE, CONTINUE

MAX_ROUNDS = 30  # a loop guard, not a budget: published runs used at most 9, Superpowers' brainstorming 12+


def run_session(turn, po, prompt, mode, session, max_rounds=MAX_ROUNDS):
    """`po=None` is the autonomous protocol: nobody answers, so the session ends after the agent's
    first turn; a plan-mode arm still gets the same fixed approval before executing."""
    if po is None:
        outcome = turn(prompt, mode)
        if mode == "plan" and not outcome.get("error"):
            outcome = turn(APPROVE, "default")
        return outcome
    for _ in range(max_rounds):
        outcome = turn(prompt, mode)
        if outcome.get("error"):
            return outcome
        reply = po(outcome.get("final_text", ""), session)
        if reply["kind"] == "question" and not reply["answer"].strip():
            # The PO saw a request for approval but had nothing to say: an empty resume prompt fails the CLI.
            reply = {**reply, "kind": "progress"}
        answer = reply["answer"] if reply["kind"] == "question" else ""
        # A plan turn ends either with a proposed plan (plan file / plan item) or with nothing left
        # to ask: the PO's answer, if any, goes with the fixed approval and execution starts.
        if mode == "plan" and (outcome.get("plan_ready") or reply["kind"] != "question"):
            prompt = "\n\n".join(x for x in (answer, APPROVE) if x)
            mode = "default"
            continue
        if reply["kind"] == "question":
            prompt = answer
            continue
        if reply["kind"] == "progress":  # stopped mid-way without a question: same fixed nudge for every arm
            prompt = CONTINUE
            continue
        return outcome
    return {"error": f"agent: exceeded {max_rounds} rounds"}
