import json
import subprocess

import pytest
from sdd import baseline


def test_versions_and_pinned_hashes():
    script = baseline.install_script()
    for value in (
        baseline.RTK_VERSION,
        baseline.NODE_VERSION,
        baseline.CONTEXT_MODE_VERSION,
        baseline.RTK_SHA256,
        baseline.NODE_SHA256,
        baseline.CM_SHA256,
    ):
        assert value in script
    assert script.count("sha256sum -c -") == 3


def test_parse_probe():
    data = {"rtk": {"active": False, "commands": 0}, "context_mode": {"active": True, "calls": 3}}
    assert baseline.parse_probe(json.dumps(data)) == data
    for invalid in (
        "",
        "noise\n" + json.dumps(data),
        "{}",
        '{"rtk":null}',
        json.dumps({"rtk": {"active": True, "commands": 0}, "context_mode": data["context_mode"]}),
    ):
        assert baseline.parse_probe(invalid) is None


def test_claude_merge_and_idempotence(tmp_path, monkeypatch):
    package = tmp_path / "package"
    (package / "hooks").mkdir(parents=True)
    (package / "hooks/claude-code.json").write_text(
        json.dumps(
            {
                "hooks": {
                    "PreToolUse": [
                        {
                            "matcher": "Read",
                            "hooks": [{"type": "command", "command": 'node "${CLAUDE_PLUGIN_ROOT}/hook.mjs"'}],
                        }
                    ]
                }
            }
        )
    )
    monkeypatch.setattr(baseline, "CM", str(package))
    home = tmp_path / "session home"
    home.mkdir()
    original = {
        "permissions": {"deny": ["Bash(rm *)"]},
        "hooks": {"PreToolUse": [{"matcher": "Write", "hooks": [{"type": "command", "command": "existing"}]}]},
    }
    (home / "settings.json").write_text(json.dumps(original))
    (home / ".credentials.json").write_text("keep")
    script = baseline.session_setup_script("claude-code", str(home))
    subprocess.run(["sh", "-c", script], check=True)
    first = json.loads((home / "settings.json").read_text())
    subprocess.run(["sh", "-c", script], check=True)
    assert json.loads((home / "settings.json").read_text()) == first
    assert first["permissions"] == original["permissions"]
    assert first["hooks"]["PreToolUse"][0] == original["hooks"]["PreToolUse"][0]
    assert "rtk hook claude" in json.dumps(first)
    assert str(package / "hook.mjs") in json.dumps(first).replace('\\"', '"')
    assert (home / ".credentials.json").read_text() == "keep"
    assert baseline.claude_mcp_args(str(home)) == ["--mcp-config", str(home / "sdd-mcp.json")]


def test_empty_probe_and_validation(tmp_path):
    home = str(tmp_path / "session")
    out = subprocess.check_output(["sh", "-c", baseline.probe_script("codex", home)], text=True)
    assert baseline.parse_probe(out) == {
        "rtk": {"active": False, "commands": 0},
        "context_mode": {"active": False, "calls": 0},
    }
    assert f"XDG_DATA_HOME={home}/data" in baseline.session_env("codex", home)
    with pytest.raises(ValueError):
        baseline.session_setup_script("unknown", home)
