import subprocess
import sys


def test_scan_cli_reports_only_file_and_line(tmp_path):
    p = tmp_path / "data.txt"
    p.write_text("contact test@example.test\n")
    result = subprocess.run(
        [sys.executable, "-m", "sdd.cli", "scan", str(tmp_path)], check=False, capture_output=True, text=True
    )
    assert result.returncode == 1
    assert f"{p}:1" in result.stdout
    assert "test@example.test" not in result.stdout


def test_scan_rejects_a_result_run_with_host_plugins_or_hooks(tmp_path):
    import json

    clean = tmp_path / "rep-1.json"
    clean.write_text(json.dumps({"isolation": {"plugins": [], "hooks": [], "mcp_servers": [], "host_files": []}}))
    dirty = tmp_path / "rep-2.json"
    dirty.write_text(
        json.dumps({"isolation": {"plugins": [], "hooks": ["SessionStart"], "mcp_servers": [], "host_files": []}})
    )
    result = subprocess.run(
        [sys.executable, "-m", "sdd.cli", "scan", str(tmp_path)], check=False, capture_output=True, text=True
    )
    assert result.returncode == 1
    assert f"{dirty}:isolation" in result.stdout and str(clean) not in result.stdout
