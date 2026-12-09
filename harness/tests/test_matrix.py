import subprocess
import sys


def test_dry_run_prints_twelve_commands():
    p=subprocess.run([sys.executable,'-m','sdd.cli','run','--case','toy','--dry-run','--force'],capture_output=True,text=True)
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

def test_claude_week_used_parses_hermes_usage():
    from sdd.cli import claude_week_used
    out = 'Provider: x\nCurrent week: 10% remaining (90% used) • resets in 3d\nFable week: 60% remaining (40% used)'
    assert claude_week_used(out) == 90
    assert claude_week_used('no data') is None


def test_claude_runs_stop_at_quota_but_codex_continue(monkeypatch, tmp_path):
    from sdd import cli
    monkeypatch.setattr(cli, 'claude_week_used', lambda text=None: 98)
    monkeypatch.setattr(cli, 'codex_gate', lambda: True)
    ran = []
    monkeypatch.setattr(cli, '_run_trial', lambda item, measure=True: ran.append(item['harness']) or {'tests': {'passed': 0, 'total': 0}})
    assert cli.run_one({'harness': 'claude-code', 'slug': 's'}) is None
    assert cli.run_one({'harness': 'codex', 'slug': 's'}) is not None
    assert ran == ['codex']


def test_codex_waits_for_its_five_hour_window_and_stops_at_the_week_limit(monkeypatch):
    from sdd import cli
    reads = iter([{'primary': {'usedPercent': 92, 'resetsAt': 0}, 'secondary': {'usedPercent': 40}},
                  {'primary': {'usedPercent': 3}, 'secondary': {'usedPercent': 41}}])
    slept = []
    assert cli.codex_gate(lambda: next(reads), slept.append) is True
    assert slept == [60]
    assert cli.codex_gate(lambda: {'primary': {'usedPercent': 1}, 'secondary': {'usedPercent': 95}}) is False
    assert cli.codex_gate(lambda: None) is True


def test_claude_runs_wait_for_a_refreshed_token(tmp_path):
    import json
    from sdd.cli import wait_claude_token
    creds = tmp_path / 'c.json'
    clock = {'t': 1000.0}
    creds.write_text(json.dumps({'claudeAiOauth': {'expiresAt': (1000 + 600) * 1000}}))
    def sleep(s):
        clock['t'] += s
        creds.write_text(json.dumps({'claudeAiOauth': {'expiresAt': (clock['t'] + 8 * 3600) * 1000}}))
    slept = []
    assert wait_claude_token(creds, lambda s: (slept.append(s), sleep(s)), lambda: clock['t'], cover=6000) is True
    assert slept == [780]


def test_every_case_passes_two_cuts_to_the_agent():
    import json
    import shlex
    from sdd.cli import matrix
    for case in ('toy', 'greenfield', 'brownfield', 'security'):
        item = next(matrix(case, force=True, protocols=['interrupted']))
        assert len(item['interrupt_after']) == 2
        inner = shlex.split(shlex.split(item['command'])[-1])
        [value] = [a.split('=', 1)[1] for a in inner if a.startswith('interrupt_after=')]
        assert json.loads(value) == item['interrupt_after']


def test_agent_model_hosts_are_allowed_per_harness():
    from sdd.cli import matrix
    items = {i['harness']: i['command'] for i in matrix('toy', force=True)}
    assert '--allow-agent-host api.anthropic.com' in items['claude-code']
    assert '--allow-agent-host chatgpt.com' in items['codex'] and 'anthropic' not in items['codex']
