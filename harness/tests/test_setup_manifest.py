import json
import subprocess
import sys

import pytest
from sdd.approaches import CANARY, load_approach


@pytest.mark.parametrize("harness,has_skill", [("claude-code", True), ("codex", False)])
def test_manifest_real_setup(tmp_path, harness, has_skill):
    from sdd.approaches import write_setup_manifest

    command = "printf plain > plain.txt; if [ '{agent}' = claude ]; then mkdir -p .claude/skills/demo; printf '%s\\n' '---' 'description: \"Demo description\"' '---' body > .claude/skills/demo/SKILL.md; fi"
    approach = tmp_path / "demo.toml"
    approach.write_text('version = "1.2"\nsetup = ' + json.dumps(command) + '\ninstall = "install-tool"\n')
    spec = load_approach(approach)
    path = write_setup_manifest(spec, harness, tmp_path / "out")
    data = json.loads(path.read_text())
    assert data["canary"] == CANARY
    assert (data["approach"], data["harness"], data["version"], data["install"]) == (
        "demo",
        harness,
        "1.2",
        "install-tool",
    )
    assert data["setup"] == command.replace("{agent}", "claude" if has_skill else "codex")
    assert [f["path"] for f in data["files"]] == (
        [".claude/skills/demo/SKILL.md", "plain.txt"] if has_skill else ["plain.txt"]
    )
    assert data["files"][-1]["bytes"] == 5
    assert len(data["skills"]) == int(has_skill)
    if has_skill:
        assert data["skills"][0] == {
            "name": "demo",
            "kind": "skill",
            "path": ".claude/skills/demo/SKILL.md",
            "bytes": data["files"][0]["bytes"],
            "description": "Demo description",
        }
    assert path.read_text().endswith("\n")


def test_no_setup(tmp_path):
    from sdd.approaches import write_setup_manifest

    path = tmp_path / "plan.toml"
    path.write_text('version = "1"\n')
    data = json.loads(write_setup_manifest(load_approach(path), "codex", tmp_path / "out").read_text())
    assert data["setup"] is None
    assert data["files"] == data["skills"] == []


def test_commands_and_block_description(tmp_path):
    from sdd.approaches import write_setup_manifest

    command = "mkdir -p .claude/commands/deep .codex/prompts; printf '%s\\n' '---' 'description: >' '  First line' '  second line' '---' > .claude/commands/deep/demo.md; printf '%s\\n' '---' 'description: |' '  Literal line' '  another line' '---' > .codex/prompts/other.md"
    path = tmp_path / "example.toml"
    path.write_text('version = "1"\nsetup = ' + json.dumps(command) + "\n")
    data = json.loads(write_setup_manifest(load_approach(path), "codex", tmp_path / "out").read_text())
    assert [(s["name"], s["kind"], s["description"]) for s in data["skills"]] == [
        ("demo", "command", "First line second line"),
        ("other", "command", "Literal line another line"),
    ]


def test_run_generates_once_and_warns_without_blocking_trials(tmp_path, monkeypatch, capsys):
    from sdd import cli

    approach = tmp_path / "demo.toml"
    approach.write_text('version = "1"\n')
    monkeypatch.setattr(cli, "ROOT", tmp_path)
    monkeypatch.setattr(cli, "JOBS", tmp_path / "jobs")
    item = {"approach": "demo", "harness": "codex", "approach_path": approach}
    monkeypatch.setattr(cli, "matrix", lambda *args, **kwargs: iter([item, item]))
    calls = []

    def fail(spec, harness):
        calls.append((spec["name"], harness))
        raise RuntimeError("setup failed")

    monkeypatch.setattr(cli, "write_setup_manifest", fail)
    monkeypatch.setattr(cli, "run_one", lambda item: {"error": None})
    monkeypatch.setattr(sys, "argv", ["sdd", "run", "--case", "example"])
    assert cli.main() == 0
    assert calls == [("demo", "codex")]
    assert "warning: setup manifest for demo/codex: setup failed" in capsys.readouterr().out


def test_cli_does_not_import_agents():
    subprocess.run(
        [sys.executable, "-c", 'import sys; import sdd.cli; assert "sdd.agents" not in sys.modules'], check=True
    )
