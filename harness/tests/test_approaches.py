from sdd.approaches import initial_prompt, resume_prompt, APPROVE, load_approach


def test_approaches_preserve_same_po_note():
    p = initial_prompt(load_approach('plan'), 'Build a site.')
    assert p.startswith('Build a site.')
    assert 'A product owner (PO)' in p
    assert initial_prompt(load_approach('spec-kit'), 'Build a site.') == 'Use the spec-kit workflow installed in this repository (specify, clarify, plan, tasks, implement, in that order) to deliver this request:\n\n' + p
    assert initial_prompt(load_approach('openspec'), 'Build a site.') == 'Use the OpenSpec workflow installed in this repository (propose, then apply, then archive) to deliver this request:\n\n' + p
    assert 'previous session' in resume_prompt()
    assert APPROVE == 'The plan is approved. Implement it now.'


def test_invalid_approach_is_rejected():
    import pytest
    with pytest.raises(ValueError):
        load_approach('other')
