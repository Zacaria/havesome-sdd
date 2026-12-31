import shlex

from sdd import cli


def test_external_matrix_and_docker_branches(tmp_path, monkeypatch):
    path = tmp_path / "external.toml"
    path.write_text('version="1"')
    monkeypatch.setattr(cli, "docker_direct", lambda: True)
    item = next(
        cli.matrix("toy", force=True, approaches=[str(path)], harnesses=["claude-code"], protocols=["one-shot"])
    )
    assert f"--ak approach={path}" in item["command"]
    assert item["result"] == cli.ROOT / "results/toy/claude-code__external/one-shot/rep-1.json"
    assert cli.docker_shell("docker ps") == "docker ps"
    monkeypatch.setattr(cli, "docker_direct", lambda: False)
    assert cli.docker_shell("docker ps") == "sg docker -c " + shlex.quote("docker ps")


def test_claude_without_hermes_or_credentials_file(monkeypatch):
    monkeypatch.setattr(cli.shutil, "which", lambda _: None)
    monkeypatch.setenv("CLAUDE_CODE_OAUTH_TOKEN", "secret")
    monkeypatch.setattr(cli, "claude_week_used", lambda: (_ for _ in ()).throw(AssertionError("quota read")))
    monkeypatch.setattr(cli, "wait_claude_token", lambda: (_ for _ in ()).throw(AssertionError("token wait")))
    monkeypatch.setattr(cli, "_run_trial", lambda item, measure: "ran")
    assert cli.run_one({"harness": "claude-code"}) == "ran"
