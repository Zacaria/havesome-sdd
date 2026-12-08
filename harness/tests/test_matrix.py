import subprocess
import sys


def test_dry_run_prints_twelve_commands():
    p=subprocess.run([sys.executable,'-m','sdd.cli','run','--case','toy','--dry-run'],capture_output=True,text=True)
    assert p.returncode==0, p.stderr
    lines=p.stdout.splitlines(); assert len(lines)==12
    assert all('harbor run' in line and '--delete' in line and '-n 1' in line for line in lines)


def test_concurrency_over_three_is_rejected():
    p=subprocess.run([sys.executable,'-m','sdd.cli','run','--case','toy','--dry-run','-j','4'],capture_output=True,text=True)
    assert p.returncode != 0


def test_run_error_prefers_agent_record_and_maps_harbor_exceptions(tmp_path):
    import json
    from sdd.cli import run_error
    assert run_error(None) == 'infra: harbor produced no trial'
    (tmp_path / 'agent').mkdir()
    (tmp_path / 'result.json').write_text(json.dumps({'exception_info': {'exception_type': 'AgentTimeoutError'}}))
    assert run_error(tmp_path) == 'agent: timeout'
    (tmp_path / 'agent' / 'sdd.json').write_text(json.dumps({'error': 'refused: Cyber safeguards flagged this message'}))
    assert run_error(tmp_path) == 'refused: Cyber safeguards flagged this message'
    (tmp_path / 'agent' / 'sdd.json').write_text(json.dumps({'error': None}))
    (tmp_path / 'result.json').write_text(json.dumps({'exception_info': None}))
    assert run_error(tmp_path) is None
