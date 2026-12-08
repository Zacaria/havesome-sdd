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


def test_unimplemented_execution_fails_closed():
    p=subprocess.run([sys.executable,'-m','sdd.cli','run','--case','toy'],capture_output=True,text=True)
    assert p.returncode != 0 and 'not implemented' in p.stderr
