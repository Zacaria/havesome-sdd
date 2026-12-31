import pytest
from sdd.approaches import APPROVE, CHAIN_NOTE, initial_prompt, load_approach


def test_approach_plugin_hook_declarations(tmp_path):
    path = tmp_path / "sample.toml"
    path.write_text('version = "1"\nplugins = ["./vendor/tool/", "other"]\nhooks = ["SessionStart", "PostToolUse"]\n')
    spec = load_approach(path)
    assert spec["plugins"] == ["vendor/tool", "other"]
    assert spec["hooks"] == ["SessionStart", "PostToolUse"]
    path.write_text('version = "1"\n')
    assert load_approach(path)["plugins"] == []
    assert load_approach(path)["hooks"] == []


@pytest.mark.parametrize(
    "declaration",
    [
        'plugins = "/abs"',
        'plugins = ["/abs"]',
        'plugins = ["../escape"]',
        'plugins = ["inside/../escape"]',
        'plugins = [""]',
        'plugins = ["./"]',
        "plugins = [1]",
        'hooks = "SessionStart"',
        "hooks = [1]",
        'hooks = [""]',
        'hooks = ["SessionStart:startup"]',
        'hooks = ["Session1"]',
    ],
)
def test_invalid_plugin_hook_declarations(tmp_path, declaration):
    path = tmp_path / "sample.toml"
    path.write_text('version = "1"\n' + declaration + "\n")
    with pytest.raises(ValueError, match="approach (plugins|hooks)"):
        load_approach(path)


def test_approaches_preserve_same_po_note():
    p = initial_prompt(load_approach("plan"), "Build a site.")
    assert p.startswith("Build a site.")
    assert "A product owner (PO)" in p
    assert (
        initial_prompt(load_approach("spec-kit"), "Build a site.")
        == "Use the spec-kit workflow installed in this repository (specify, clarify, plan, tasks, implement, in that order) to deliver this request:\n\n"
        + p
    )
    assert (
        initial_prompt(load_approach("openspec"), "Build a site.")
        == "Use the OpenSpec workflow installed in this repository (propose, then apply, then archive) to deliver this request:\n\n"
        + p
    )
    assert CHAIN_NOTE.startswith("This repository")
    assert APPROVE == "The plan is approved. Implement it now."


def test_invalid_approach_is_rejected():
    import pytest

    with pytest.raises(ValueError):
        load_approach("other")
