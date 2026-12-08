import json
import os
import subprocess
from pathlib import Path

HARBOR_PYTHON = '/home/user/.local/share/uv/tools/harbor/bin/python'


def test_codex_refresh_only_replaces_newer_auth_atomically(tmp_path):
    host = tmp_path / 'host.json'
    newer = tmp_path / 'newer.json'
    older = tmp_path / 'older.json'
    host.write_text(json.dumps({'last_refresh': '2026-01-02T00:00:00Z', 'token': 'old'}))
    newer.write_text(json.dumps({'last_refresh': '2026-01-03T00:00:00Z', 'token': 'new'}))
    older.write_text(json.dumps({'last_refresh': '2026-01-01T00:00:00Z', 'token': 'older'}))
    script = ('from pathlib import Path; from sdd.agents import update_codex_auth; '
              f'assert not update_codex_auth(Path({str(host)!r}), Path({str(older)!r})); '
              f'assert update_codex_auth(Path({str(host)!r}), Path({str(newer)!r}))')
    subprocess.run([HARBOR_PYTHON, '-c', script], check=True, env={'PATH': os.environ['PATH'], 'PYTHONPATH': str(Path(__file__).resolve().parents[1])})
    assert json.loads(host.read_text())['token'] == 'new'
    assert host.stat().st_mode & 0o777 == 0o600
