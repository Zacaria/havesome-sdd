"""Subscription quota reads (stdlib only)."""

import json
import re
import subprocess
import time


def claude_week_used(text=None):
    """Weekly % used of the Claude plan, read from `hermes usage`; None when unreadable."""
    if text is None:
        try:
            text = subprocess.run(["hermes", "usage"], check=False, capture_output=True, text=True, timeout=120).stdout
        except (OSError, subprocess.TimeoutExpired):
            return None
    m = re.search(r"Current week:.*?\((\d+)% used\)", text)
    return int(m.group(1)) if m else None


def codex_limits():
    """Codex rate limits (primary = 5-hour window, secondary = week) from `codex app-server`; no model call."""
    try:
        proc = subprocess.Popen(
            ["codex", "app-server"], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True
        )
    except OSError:
        return None

    def send(message):
        proc.stdin.write(json.dumps(message) + "\n")
        proc.stdin.flush()

    try:
        send(
            {
                "jsonrpc": "2.0",
                "id": 1,
                "method": "initialize",
                "params": {"clientInfo": {"name": "sdd-quota", "version": "0"}},
            }
        )
        deadline = time.time() + 60
        for line in proc.stdout:
            if time.time() > deadline:
                return None
            try:
                message = json.loads(line)
            except ValueError:
                continue
            if message.get("id") == 1:
                send({"jsonrpc": "2.0", "method": "initialized", "params": {}})
                send({"jsonrpc": "2.0", "id": 2, "method": "account/rateLimits/read", "params": {}})
            elif message.get("id") == 2:
                limits = (message.get("result") or {}).get("rateLimits") or {}
                return limits if limits.get("primary") or limits.get("secondary") else None
        return None
    except (OSError, ValueError, TypeError):
        return None
    finally:
        proc.kill()
        proc.wait()


def used_percent(harness):
    if harness == "claude-code":
        return claude_week_used()
    if harness == "codex":
        limits = codex_limits() or {}
        value = (limits.get("secondary") or {}).get("usedPercent")
        return int(value) if isinstance(value, (int, float)) and not isinstance(value, bool) else None
    raise ValueError(f"unknown harness: {harness}")
