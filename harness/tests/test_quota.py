from sdd import quota


def test_used_percent_selects_weekly_quota(monkeypatch):
    monkeypatch.setattr(quota, "claude_week_used", lambda: 97)
    monkeypatch.setattr(
        quota, "codex_limits", lambda: {"primary": {"usedPercent": 4}, "secondary": {"usedPercent": 53}}
    )
    assert quota.used_percent("claude-code") == 97
    assert quota.used_percent("codex") == 53
    monkeypatch.setattr(quota, "codex_limits", lambda: None)
    assert quota.used_percent("codex") is None
