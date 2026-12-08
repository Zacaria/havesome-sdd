import subprocess
import sys


def test_scan_cli_reports_only_file_and_line(tmp_path):
    p = tmp_path / 'data.txt'
    p.write_text('contact test@example.test\n')
    result = subprocess.run([sys.executable, '-m', 'sdd.cli', 'scan', str(tmp_path)], capture_output=True, text=True)
    assert result.returncode == 1
    assert f'{p}:1' in result.stdout
    assert 'test@example.test' not in result.stdout
