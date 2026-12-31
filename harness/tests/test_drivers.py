from sdd.drive_claude import ClaudeEvents
from sdd.drive_codex import CodexEvents


def test_claude_counts_tools_across_events():
    s = ClaudeEvents()
    assert not s.accept({"type": "assistant", "message": {"content": [{"type": "tool_use", "name": "Read"}]}})
    assert not s.accept({"type": "assistant", "message": {"content": [{"type": "tool_use", "name": "Edit"}]}})
    assert s.tool_calls == 2


def test_claude_refusal_is_non_retryable():
    s = ClaudeEvents()
    s.accept(
        {
            "type": "result",
            "is_error": True,
            "result": "Cyber safeguards flagged this message",
            "stop_reason": "refusal",
        }
    )
    assert s.error == "refused: Cyber safeguards flagged this message"


def test_codex_counts_any_non_message_item():
    s = CodexEvents()
    assert not s.accept({"method": "item/started", "params": {"item": {"type": "reasoning"}}})
    assert not s.accept({"method": "item/started", "params": {"item": {"type": "commandExecution"}}})
    assert s.tool_calls == 1


def test_codex_cyber_refusal():
    s = CodexEvents()
    s.accept({"method": "error", "params": {"error": {"message": "high_risk_cyber_activity"}}})
    assert s.error == "refused: high_risk_cyber_activity"


def test_claude_connection_failure_is_infra():
    s = ClaudeEvents()
    s.accept(
        {
            "type": "result",
            "is_error": True,
            "api_error": "connection_failed",
            "subtype": "success",
            "result": "API Error: Connection dropped (ECONNRESET).",
        }
    )
    assert s.error.startswith("infra: network:")


def test_codex_retryable_error_is_not_fatal_but_final_disconnect_is_infra():
    s = CodexEvents()
    s.accept(
        {
            "method": "error",
            "params": {
                "error": {"message": "Reconnecting... 2/5", "codexErrorInfo": {"responseStreamDisconnected": {}}},
                "willRetry": True,
            },
        }
    )
    assert s.error is None
    s.accept(
        {
            "method": "error",
            "params": {
                "error": {"message": "stream disconnected", "codexErrorInfo": {"responseStreamDisconnected": {}}},
                "willRetry": False,
            },
        }
    )
    assert s.error.startswith("infra: network:")
