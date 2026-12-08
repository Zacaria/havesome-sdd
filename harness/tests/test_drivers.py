from sdd.drive_claude import ClaudeEvents
from sdd.drive_codex import CodexEvents


def test_claude_counts_tools_and_interrupts_across_events():
    s=ClaudeEvents(limit=2)
    assert not s.accept({'type':'assistant','message':{'content':[{'type':'tool_use','name':'Read'}]}})
    assert s.accept({'type':'assistant','message':{'content':[{'type':'tool_use','name':'Edit'}]}})
    assert s.tool_calls==2 and s.interrupted


def test_claude_refusal_is_non_retryable():
    s=ClaudeEvents()
    s.accept({'type':'result','is_error':True,'result':'Cyber safeguards flagged this message','stop_reason':'refusal'})
    assert s.error == 'refused: Cyber safeguards flagged this message'


def test_codex_counts_any_non_message_item_and_stops():
    s=CodexEvents(limit=1)
    assert not s.accept({'method':'item/started','params':{'item':{'type':'reasoning'}}})
    assert s.accept({'method':'item/started','params':{'item':{'type':'commandExecution'}}})
    assert s.tool_calls == 1 and s.interrupted


def test_codex_cyber_refusal():
    s=CodexEvents(); s.accept({'method':'error','params':{'error':{'message':'high_risk_cyber_activity'}}})
    assert s.error == 'refused: high_risk_cyber_activity'
