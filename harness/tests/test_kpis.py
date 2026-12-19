import json
from pathlib import Path
import subprocess
import sys

import pytest

ROOT = Path(__file__).resolve().parents[2]
SAMPLE = next((ROOT / 'results/project-life').rglob('feature-*.json'))


def call(*args, check=True):
    p = subprocess.run([sys.executable, '-m', 'sdd.cli', 'kpis', *map(str, args)], text=True, capture_output=True)
    if check:
        assert p.returncode == 0, p.stderr + p.stdout
    return p


def feature(root, k, rep=1, total=4, tokens=100, passed=1, ignored=None, **changes):
    d = json.loads(SAMPLE.read_text())
    d.update(case='fixture', harness='test', approach='plan', baseline='native', rep=rep, feature=k, features_total=total, po_questions=1, error=None)
    d['cost'].update(input_tokens=tokens, output_tokens=0, duration_s=1)
    d['tests'].update(passed=passed, total=10, new_passed=['a'], regressions=[])
    d['docs']['ignored'] = ignored
    d['isolation'] = dict.fromkeys(('plugins', 'hooks', 'mcp_servers', 'host_files'), [])
    d.update(changes)
    p = root / f'rep-{rep}' / f'feature-{k:02}.json'
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(d))
    return p


def result(root):
    return json.loads(call(root, '--json').stdout)


def test_cumulative_null_docs_and_drift(tmp_path):
    feature(tmp_path, 1, total=12, tokens=100, passed=0, ignored=None)
    feature(tmp_path, 2, total=12, tokens=200, passed=2, ignored=[])
    feature(tmp_path, 3, total=12, tokens=300, passed=3, ignored=['x'])
    feature(tmp_path, 10, total=12, tokens=400, passed=4)
    feature(tmp_path, 12, total=12, tokens=800, passed=5)
    arm = result(tmp_path)['arms'][0]
    run = arm['runs'][0]
    rows = run['features_detail']
    assert rows[0]['tokens_per_passed'] is None
    assert rows[1]['tokens_per_passed'] == 150
    assert rows[1]['tokens_per_new_pass'] == 200
    assert arm['docs_features'] == 2 and arm['docs_ignoring_features'] == 1
    assert arm['cost_drift'] == 3


def test_four_features_means_and_isolation(tmp_path):
    for rep in (1, 2):
        feature(tmp_path, 1, rep=rep, tokens=100 * rep)
        feature(tmp_path, 4, rep=rep, tokens=300 * rep, passed=2)
    arm = result(tmp_path)['arms'][0]
    assert arm['n'] == 2 and arm['tokens'] == 600
    assert arm['tokens_per_passed'] == 300 and arm['cost_drift'] == 3
    p = tmp_path / 'rep-2/feature-01.json'
    d = json.loads(p.read_text()); d['isolation']['hooks'] = ['leak']; p.write_text(json.dumps(d))
    res = result(tmp_path)
    assert res['arms'][0]['n'] == 1 and len(res['set_aside']) == 1


def test_validation_and_duplicates(tmp_path):
    p = feature(tmp_path, 1)
    bad = tmp_path / 'bad.json'; d = json.loads(p.read_text()); d['canary'] = 'wrong'; bad.write_text(json.dumps(d))
    duplicate = tmp_path / 'dup.json'; duplicate.write_text(p.read_text())
    proc = call(p, bad, duplicate, '--json', check=False)
    data = json.loads(proc.stdout)
    assert proc.returncode == 1 and len(data['invalid']) == 2


def test_baseline_determinism_and_against(tmp_path):
    p = feature(tmp_path / 'data', 1)
    a, b = tmp_path / 'a.json', tmp_path / 'b.json'
    call(p, '--write-baseline', a, '--date', '2026-12-19')
    call(p, '--write-baseline', b, '--date', '2026-12-19')
    assert a.read_bytes() == b.read_bytes()
    frozen = json.loads(a.read_text())
    assert frozen['canary'] == json.loads(p.read_text())['canary']
    assert 'same parameters: difference is run-to-run noise' in call(p, '--against', a).stdout
    d = json.loads(p.read_text()); d['versions']['model'] = 'new'; p.write_text(json.dumps(d))
    assert 'attributable to model:' in call(p, '--against', a).stdout
    d['versions']['harbor'] = 'new'; p.write_text(json.dumps(d))
    assert '2 parameters changed' in call(p, '--against', a).stdout
    assert 'against' in json.loads(call(p, '--against', a, '--json').stdout)


def test_alternate_baseline_and_missing_arms(tmp_path):
    p = feature(tmp_path / 'old', 1)
    baseline = tmp_path / 'baseline.json'
    call(p, '--write-baseline', baseline, '--date', '2026-12-19')
    d = json.loads(p.read_text()); d['baseline'] = 'other'; p.write_text(json.dumps(d))
    output = call(p, '--against', baseline).stdout
    assert 'attributable to baseline: native → other' in output
    d['approach'] = 'other'; p.write_text(json.dumps(d))
    output = call(p, '--against', baseline).stdout
    assert 'new arm' in output and 'missing from current' in output


def test_missing_or_zero_drift_and_bad_protocol(tmp_path):
    p = feature(tmp_path, 1, tokens=0)
    feature(tmp_path, 4, tokens=100)
    assert result(tmp_path)['arms'][0]['cost_drift'] is None
    d = json.loads(p.read_text()); d['protocol'] = 'one-shot'; p.write_text(json.dumps(d))
    proc = call(tmp_path, '--json', check=False)
    data = json.loads(proc.stdout)
    assert proc.returncode == 1 and 'protocol' in data['invalid'][0]
    assert data['arms'][0]['cost_drift'] is None


def test_real_project_life():
    arms = result(ROOT / 'results/project-life')['arms']
    for approach, expected_tokens, expected_passed in [('plan', 545852, 46), ('spec-kit', 1511882, 39)]:
        arm = next(a for a in arms if a['harness'] == 'claude-code' and a['approach'] == approach and a['baseline'] == 'rtk-context-mode')
        files = sorted((ROOT / 'results/project-life' / f'claude-code__{approach}' / 'chain/rep-1').glob('feature-*.json'))
        data = [json.loads(p.read_text()) for p in files]
        assert sum(d['cost']['input_tokens'] + d['cost']['output_tokens'] for d in data) == expected_tokens
        assert data[-1]['tests']['passed'] == expected_passed
        assert arm['tokens_per_passed'] == pytest.approx(expected_tokens / expected_passed)
