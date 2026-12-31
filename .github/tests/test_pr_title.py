import os
import subprocess
import textwrap
import unittest
from pathlib import Path

WORKFLOW = Path(__file__).resolve().parents[1] / "workflows" / "pr-title.yml"
SCRIPT = textwrap.dedent(WORKFLOW.read_text().split("        run: |\n", 1)[1])


class PullRequestTitleTest(unittest.TestCase):
    def test_titles(self):
        cases = {
            "feat: add framework comparison": True,
            "fix: correct result parsing": True,
            "docs(api)!: describe changes": True,
            "custom-type: x": True,
            "feat: $(printf injected >&2)": True,
            "$(printf injected >&2)": False,
            "feat:": False,
            "feat: ": False,
            "feat:   ": False,
            "feat(): missing scope": False,
            "feat(scope: malformed": False,
            "feat missing colon": False,
            "feat: first\nsecond": False,
        }
        for title, valid in cases.items():
            with self.subTest(title=title):
                result = subprocess.run(
                    ["bash", "-e", "-c", SCRIPT],
                    check=False,
                    env={**os.environ, "PR_TITLE": title},
                    capture_output=True,
                    text=True,
                )
                self.assertEqual(result.returncode == 0, valid, result.stdout)
                self.assertEqual(result.stderr, "")


if __name__ == "__main__":
    unittest.main()
