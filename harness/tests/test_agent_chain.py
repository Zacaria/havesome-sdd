import asyncio
import importlib
import json
import sys
import types
from types import SimpleNamespace

import pytest


@pytest.fixture
def agents(monkeypatch):
    modules = [
        "harbor",
        "harbor.agents",
        "harbor.agents.installed",
        "harbor.agents.installed.claude_code",
        "harbor.agents.installed.codex",
        "harbor.environments",
        "harbor.environments.docker",
        "harbor.environments.docker.docker",
    ]
    for name in modules:
        module = types.ModuleType(name)
        module.__path__ = []
        monkeypatch.setitem(sys.modules, name, module)
    sys.modules[modules[3]].ClaudeCode = type("ClaudeCode", (), {})
    sys.modules[modules[3]].ClaudeCodeOptions = type("ClaudeCodeOptions", (), {})
    sys.modules[modules[4]].Codex = type("Codex", (), {})
    sys.modules[modules[4]].CodexOptions = type("CodexOptions", (), {})
    sys.modules[modules[7]]._sanitize_docker_compose_project_name = str
    sys.modules.pop("sdd.agents", None)
    module = importlib.import_module("sdd.agents")
    yield module
    sys.modules.pop("sdd.agents", None)


def make_runner(agents, tmp_path, monkeypatch, *, quotas, fail=None):
    case = tmp_path / "case"
    for n in range(1, 4):
        directory = case / "features" / f"{n:02d}"
        (directory / "po").mkdir(parents=True)
        (directory / "ticket.md").write_text(f"ticket {n}")
        (directory / "po/brief.md").write_text(f"brief {n}")
    agent = object.__new__(agents._Sdd)
    agent.case_dir = case
    agent.logs_dir = tmp_path / "logs"
    agent.logs_dir.mkdir()
    agent.harness = "claude-code"
    agent.approach = {"prompt": "", "docs": ["*.md"]}
    agent.baseline = "native"
    calls = []
    monkeypatch.setattr(agents, "used_percent", lambda _: next(quotas))
    monkeypatch.setattr(
        agent, "_docs_snapshot", lambda cid: {"files": 1, "bytes": 3, "existing_at_start": ["readme.md"]}
    )
    monkeypatch.setattr(agent, "_host_files", lambda *args: [])
    monkeypatch.setattr(agent, "_kill_cli", lambda *args: None)
    monkeypatch.setattr(
        agent, "_po", lambda cid, brief_dir: SimpleNamespace(history=[{"questions": 1}], brief_dir=brief_dir)
    )

    def session(cid, env, n, prompt, po):
        calls.append(("session", n, prompt, po.brief_dir))
        with (agent.logs_dir / "trajectory.raw.jsonl").open("a") as f:
            f.write(
                json.dumps(
                    {
                        "session": n,
                        "event": {
                            "type": "assistant",
                            "message": {
                                "content": [{"type": "tool_use", "name": "Read", "input": {"file_path": "readme.md"}}]
                            },
                        },
                    }
                )
                + "\n"
            )
        return {"error": "agent: failed" if n == fail else None}, SimpleNamespace(
            tool_calls=1, input_tokens=2, cached_tokens=3, output_tokens=4
        )

    monkeypatch.setattr(agent, "session", session, raising=False)

    def verify(cid, n):
        calls.append(("verify", n))
        return {"passed": n, "total": n, "results": {str(n): True}}

    monkeypatch.setattr(agent, "_verify_feature", verify)
    return agent, calls


@pytest.mark.parametrize("baseline", ["native", "rtk-context-mode"])
def test_claude_session_passes_plugin_dirs_and_baseline(agents, tmp_path, monkeypatch, baseline):
    agent = object.__new__(agents.SddClaudeCode)
    agent.approach = {"plan_mode": False, "plugins": ["vendor/tool", "other"]}
    agent.baseline = baseline
    agent.logs_dir = tmp_path
    agent._exe = "claude"
    agent._env = {}
    agent.model_name = "model"
    monkeypatch.setattr(agents, "docker", lambda *args, **kwargs: None)
    captured = {}

    def transport(*args, **kwargs):
        captured.update(kwargs)
        return SimpleNamespace(turn=lambda *args: None)

    monkeypatch.setattr(agents, "ClaudeSession", transport)
    monkeypatch.setattr(agents, "run_session", lambda *args: {})
    agent.session("cid", SimpleNamespace(default_user=None), 1, "prompt", SimpleNamespace(respond=lambda *args: None))
    args = list(captured["extra_args"])
    assert args[-4:] == ["--plugin-dir", "/app/vendor/tool", "--plugin-dir", "/app/other"]
    assert args[:-4] == (list(agents.baseline.claude_mcp_args("/tmp/sdd-claude-s1")) if baseline != "native" else [])


def test_chain_verifies_each_feature_stops_and_persists(agents, tmp_path, monkeypatch):
    agent, calls = make_runner(agents, tmp_path, monkeypatch, quotas=iter([10, 11, 12, 13]), fail=2)
    record = {"sessions": [], "features": [], "po_questions": 0, "error": None}
    asyncio.run(agent._run_chain("cid", object(), SimpleNamespace(), record))
    assert [x[:2] for x in calls] == [("session", 1), ("verify", 1), ("session", 2), ("verify", 2)]
    assert not calls[0][2].startswith(agents.CHAIN_NOTE)
    assert calls[2][2].startswith(agents.CHAIN_NOTE)
    assert calls[0][3].name == "po"
    saved = json.loads((agent.logs_dir / "sdd.json").read_text())
    assert len(saved["features"]) == 2
    assert saved["features"][0]["docs"]["opened"] == ["readme.md"]
    assert saved["features"][1]["error"] == "agent: failed"


def test_chain_without_po_sends_ticket_only_and_counts_no_questions(agents, tmp_path, monkeypatch):
    agent, _calls = make_runner(agents, tmp_path, monkeypatch, quotas=iter(range(10, 30)))
    agent.po_mode = "none"
    monkeypatch.setattr(agent, "_po", lambda cid, brief_dir: agents._Sdd._po(agent, cid, brief_dir))
    seen = []

    def session(cid, env, n, prompt, po):
        seen.append((prompt, po))
        return {"error": None}, SimpleNamespace(tool_calls=1, input_tokens=2, cached_tokens=3, output_tokens=4)

    monkeypatch.setattr(agent, "session", session, raising=False)
    record = {"sessions": [], "features": [], "po_questions": 0, "error": None}
    asyncio.run(agent._run_chain("cid", object(), SimpleNamespace(), record))
    assert seen[0] == ("ticket 1", None)
    from sdd.approaches import PO_NOTE

    assert all(po is None and PO_NOTE not in prompt for prompt, po in seen)
    assert [feature["po_questions"] for feature in record["features"]] == [0, 0, 0]


def test_chain_quota_stops_before_session(agents, tmp_path, monkeypatch):
    agent, calls = make_runner(agents, tmp_path, monkeypatch, quotas=iter([98]))
    record = {"sessions": [], "features": [], "po_questions": 0, "error": None}
    asyncio.run(agent._run_chain("cid", object(), SimpleNamespace(), record))
    assert calls == []
    assert record["features"][0]["error"] == "quota: claude week at 98%"
    assert json.loads((agent.logs_dir / "sdd.json").read_text())["features"][0]["quota"]["before"] == 98


def test_feature_verifier_docker_contract(agents, tmp_path, monkeypatch):
    agent = object.__new__(agents._Sdd)
    agent.case_dir = tmp_path
    object.__setattr__(agent, "logs_dir", tmp_path / "logs")
    (tmp_path / "tests").mkdir()
    (tmp_path / "task.toml").write_text("[verifier]\ntimeout_sec = 17\n")
    calls = []

    def docker(*args, **kwargs):
        calls.append((args, kwargs))
        detail = args[-1].endswith("tests.json")
        return SimpleNamespace(stdout=json.dumps({"a": True} if detail else {"passed": 1, "total": 2, "reward": 0.5}))

    monkeypatch.setattr(agents, "docker", docker)
    assert agent._verify_feature("cid", 2)["results"] == {"a": True}
    verify = next((args, kw) for args, kw in calls if "SDD_FEATURE=2" in args)
    assert "SDD_OUT=/tmp/sdd-verify" in verify[0] and verify[1]["timeout"] == 17
    assert verify[0][1:3] == ("-u", "0")
    assert ("cp", "cid:/tmp/sdd-verify/shots", str(tmp_path / "logs/shots/feature-02")) in [a for a, _ in calls]
    assert "/tests /tmp/sdd-verify" in calls[-1][0][-1]
