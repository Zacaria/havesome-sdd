"""An approach's `setup` is untrusted (anyone can propose a framework): it must not see host secrets."""
import json
from pathlib import Path
import subprocess

import pytest

from sdd import approaches
from sdd.approaches import load_approach, run_setup

TOKEN = 'sdd-canary-token-7f3a'
SECRET = 'sdd-canary-secret-91c2'


@pytest.fixture(autouse=True)
def need_docker():
    try:
        ok = approaches._docker('info', timeout=60).returncode == 0
    except (OSError, subprocess.TimeoutExpired):
        ok = False
    if not ok:
        pytest.skip('Docker not available')


def approach(tmp_path, command):
    path = tmp_path / 'probe.toml'
    path.write_text('version = "1"\nsetup = ' + json.dumps(command) + '\n')
    return load_approach(path)


def test_setup_sees_no_host_secret(tmp_path, monkeypatch):
    monkeypatch.setenv('CLAUDE_CODE_OAUTH_TOKEN', TOKEN)
    secret = tmp_path / 'host' / '.claude' / '.credentials.json'
    secret.parent.mkdir(parents=True)
    secret.write_text(SECRET)
    home = Path.home()
    command = ('env > env.txt; '
               'ls -a $HOME/../*/.claude > around-home.txt 2>&1 || true; '
               f'ls -a {home}/.claude {home}/.codex /home/*/.claude > host-home.txt 2>&1 || true; '
               f'cat {home}/.claude/.credentials.json {home}/.codex/auth.json {secret} > read.txt 2>&1 || true; '
               'printf %s "$CLAUDE_CODE_OAUTH_TOKEN" > token.txt')
    dest = tmp_path / 'dest'
    run_setup(approach(tmp_path, command), 'claude-code', dest)
    assert (dest / 'token.txt').read_text() == ''
    env = dict(line.split('=', 1) for line in (dest / 'env.txt').read_text().splitlines() if '=' in line)
    assert 'CLAUDE_CODE_OAUTH_TOKEN' not in env and env['HOME'] == '/tmp/home'
    seen = ''.join(p.read_text() for p in dest.iterdir())
    for leak in (TOKEN, SECRET, 'accessToken', 'claudeAiOauth', '.credentials.json\n'):
        assert leak not in seen
    if (home / '.claude/.credentials.json').exists():
        assert 'No such file' in (dest / 'read.txt').read_text()


def test_symlink_to_host_file_is_not_followed_on_host(tmp_path):
    secret = tmp_path / 'secret.txt'
    secret.write_text(SECRET)
    dest = tmp_path / 'dest'
    with pytest.raises(subprocess.CalledProcessError):
        run_setup(approach(tmp_path, f'ln -s {secret} leak.txt'), 'codex', dest)
    assert not any(SECRET in p.read_text() for p in dest.rglob('*') if p.is_file())


def test_files_and_inner_symlinks_are_copied(tmp_path):
    command = "mkdir -p .claude/skills/a && printf body > .claude/skills/a/SKILL.md && ln -s .claude/skills/a/SKILL.md copy.md && printf '{agent}' > agent.txt"
    dest = tmp_path / 'dest'
    run_setup(approach(tmp_path, command), 'codex', dest)
    assert (dest / '.claude/skills/a/SKILL.md').read_text() == 'body'
    assert (dest / 'copy.md').read_text() == 'body' and not (dest / 'copy.md').is_symlink()
    assert (dest / 'agent.txt').read_text() == 'codex'
    assert not (dest / '.git').exists()
