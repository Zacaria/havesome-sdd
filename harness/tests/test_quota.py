import os
import sys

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


def fake_codex(tmp_path, monkeypatch, script):
    executable = tmp_path / "codex"
    executable.write_text("#!/usr/bin/env python3\n" + script, encoding="utf-8")
    executable.chmod(0o755)
    monkeypatch.setenv("PATH", str(tmp_path), prepend=os.pathsep)
    if os.name == "nt":
        # Windows does not interpret the shebang on an extensionless script.
        popen = quota.subprocess.Popen

        def launch(args, **kwargs):
            assert args == ["codex", "app-server"]
            return popen([sys.executable, executable, *args[1:]], **kwargs)

        monkeypatch.setattr(quota.subprocess, "Popen", launch)


def test_silent_codex_is_stopped_at_the_deadline(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    monkeypatch.setattr(quota, "CODEX_TIMEOUT", 0.2)
    fake_codex(
        tmp_path,
        monkeypatch,
        """\
import time
from pathlib import Path

input()
time.sleep(3)
Path("finished").touch()
""",
    )
    assert quota.codex_limits() is None
    assert not (tmp_path / "finished").exists()


def test_codex_reads_limits_before_the_deadline(tmp_path, monkeypatch):
    fake_codex(
        tmp_path,
        monkeypatch,
        """\
import json

assert json.loads(input())["method"] == "initialize"
print('{"id": 1}', flush=True)
assert json.loads(input())["method"] == "initialized"
assert json.loads(input())["method"] == "account/rateLimits/read"
print('{"id": 2, "result": {"rateLimits": {"secondary": {"usedPercent": 53}}}}', flush=True)
""",
    )
    assert quota.codex_limits() == {"secondary": {"usedPercent": 53}}
