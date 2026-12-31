import json

import pytest
from sdd.po import ProductOwner, parse_reply


def test_feature_briefs_share_log_but_not_history(tmp_path):
    seen = []
    for n in (1, 2):
        brief = tmp_path / "case" / "features" / f"{n:02d}" / "po"
        brief.mkdir(parents=True)
        (brief / "brief.md").write_text(f"feature-{n}-secret")

        def command(prompt):
            seen.append(prompt)
            return json.dumps({"kind": "done", "questions": 0, "answer": "", "attach": []})

        po = ProductOwner(tmp_path / "case", tmp_path / "run", command, brief_dir=brief)
        po.respond(f"message-{n}", n)
    rows = [json.loads(line) for line in (tmp_path / "run/po.jsonl").read_text().splitlines()]
    assert [row["session"] for row in rows] == [1, 2]
    assert "feature-1-secret" in seen[0] and "feature-2-secret" not in seen[0]
    assert "feature-2-secret" in seen[1] and "message-1" not in seen[1]


def test_parse_rejects_bad_responses():
    assert parse_reply("not json") is None
    assert parse_reply('{"kind":"done","questions":-1,"answer":"","attach":[]}') is None
    assert parse_reply('{"kind":"question","questions":1,"answer":"yes","attach":[]}')["answer"] == "yes"


def test_fake_po_attaches_only_allowlisted_png_and_keeps_history(tmp_path):
    case = tmp_path / "case"
    (case / "po/mockup").mkdir(parents=True)
    (case / "po/brief.md").write_text("The design is blue.")
    (case / "po/mockup/home.png").write_bytes(b"PNG")
    (case / "po/mockup/home.html").write_text("secret source")
    prompts = []

    def fake(prompt):
        prompts.append(prompt)
        return json.dumps(
            {"kind": "question", "questions": 2, "answer": "Blue.", "attach": ["home.png", "home.html", "../brief.md"]}
        )

    po = ProductOwner(case, tmp_path / "run", fake, lambda source, name: copied.append((source, name)))
    copied = []
    reply = po.respond("What design?", session=1)
    assert reply["questions"] == 2
    assert reply["attach"] == ["home.png"]
    assert reply["answer"] == "Blue.\nFiles: po-files/home.png"
    assert copied == [(case / "po/mockup/home.png", "home.png")]
    po.respond("Another?", session=1)
    assert "What design?" in prompts[1]
    assert len((tmp_path / "run/po.jsonl").read_text().splitlines()) == 2


def test_po_parse_failure_retries_once_then_fails_the_run(tmp_path):
    (tmp_path / "case/po/mockup").mkdir(parents=True)
    (tmp_path / "case/po/brief.md").write_text("brief")
    calls = []

    def bad(prompt):
        calls.append(prompt)
        return "no json"

    po = ProductOwner(tmp_path / "case", tmp_path / "run", bad, lambda *_: None)
    with pytest.raises(RuntimeError, match="^infra: product owner"):
        po.respond("hello", session=1)
    assert len(calls) == 2


def test_po_accepts_fenced_json():
    from sdd.po import parse_reply

    assert parse_reply('```json\n{"kind":"question","questions":1,"answer":"CHF","attach":[]}\n```')["answer"] == "CHF"


def test_progress_kind_is_valid_and_prompt_defines_it():
    assert parse_reply('{"kind":"progress","questions":0,"answer":"","attach":[]}')["kind"] == "progress"
