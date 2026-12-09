import base64
import shutil
import subprocess
import sys
from pathlib import Path


def test_chain_report_cli(tmp_path):
    root = Path(__file__).resolve().parents[2]
    source = root / 'results/toy-chain/claude-code__plan/chain/rep-1'
    rep = tmp_path / 'rep-1'
    shutil.copytree(source, rep)
    shots = rep / 'shots/feature-01'
    shots.mkdir(parents=True)
    (shots / 'runs-1280.png').write_bytes(base64.b64decode(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0y8AAAAASUVORK5CYII='
    ))
    output = tmp_path / 'report.html'
    subprocess.run([sys.executable, '-m', 'sdd.chain_report', str(rep), '-o', str(output), '--shots', '1'], check=True)
    html = output.read_text(encoding='utf-8')
    assert '<svg' in html
    assert 'data:image/png;base64' in html
    for number in range(1, 4):
        assert f'Feature {number}' in html
