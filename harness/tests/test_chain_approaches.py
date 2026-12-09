import pytest
from sdd.approaches import load_approach


def test_approaches_publish_document_patterns():
    assert load_approach('plan')['docs'] == ['AGENTS.md', 'CLAUDE.md']
    assert load_approach('spec-kit')['docs'] == ['.specify/**', 'specs/**', 'AGENTS.md', 'CLAUDE.md']
    assert load_approach('openspec')['docs'] == ['openspec/**', 'AGENTS.md', 'CLAUDE.md']
    living = load_approach('living-docs')
    assert living['docs'] == ['prd.md', 'discovery.md', 'prototype.md']
    assert not living['plan_mode']
    assert living['prompt'].endswith('The request:')


def test_docs_must_be_strings(tmp_path):
    approach = tmp_path / 'example.toml'
    approach.write_text('version = "1"\ndocs = ["ok", 3]\n')
    with pytest.raises(ValueError):
        load_approach(approach)
