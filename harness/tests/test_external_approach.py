import pytest
from sdd import approaches


def test_load_external_approach_defaults(tmp_path):
    path = tmp_path / "my-framework.toml"
    path.write_text('version = "1"\n')
    spec = approaches.load_approach(str(path))
    assert spec == {
        "name": "my-framework",
        "version": "1",
        "plan_mode": False,
        "setup": None,
        "install": None,
        "prompt": "",
        "docs": [],
        "plugins": [],
        "hooks": [],
        "path": path.resolve(),
    }


@pytest.mark.parametrize(
    "name,content",
    [("bad__name", 'version="1"'), ("good", "extra=1"), ("good", "plan_mode=true"), ("good", "version=1")],
)
def test_reject_invalid_approaches(tmp_path, name, content):
    path = tmp_path / (name + ".toml")
    path.write_text(content)
    with pytest.raises(ValueError):
        approaches.load_approach(str(path))


def test_published_name_and_path_match():
    by_name = approaches.load_approach("plan")
    assert approaches.load_approach(by_name["path"]) == by_name
    assert by_name["plan_mode"] is True


def test_example_scaffold_cache(tmp_path):
    import os
    import shutil
    import subprocess
    from pathlib import Path

    harbor = shutil.which("harbor")
    if harbor is None:
        pytest.skip("Harbor not installed")
    interpreter = Path(harbor).read_text().splitlines()[0][2:]
    script = """
from pathlib import Path
from sdd import agents
from sdd.approaches import load_approach
import sys
agents.CACHE = Path(sys.argv[1])
spec = load_approach(sys.argv[2])
a = agents.scaffold(spec, 'codex')
assert (a / 'specs/SPEC.md').read_text() == '# Specification\\n\\nWrite the whole specification here before any code.\\n'
spec['setup'] += ' && printf extra > extra'
b = agents.scaffold(spec, 'codex')
assert a != b and (b / 'extra').read_text() == 'extra'
"""
    example = approaches.ROOT / "approaches/examples/one-spec-file.toml"
    proc = subprocess.run(
        [interpreter, "-c", script, str(tmp_path), str(example)],
        check=False,
        env={**os.environ, "PYTHONPATH": str(approaches.ROOT / "harness")},
        capture_output=True,
        text=True,
    )
    assert proc.returncode == 0, proc.stderr
