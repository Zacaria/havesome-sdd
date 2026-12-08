from sdd.approaches import initial_prompt, resume_prompt, APPROVE


def test_approaches_preserve_same_po_note():
    p = initial_prompt('plan', 'Build a site.')
    assert p.startswith('Build a site.')
    assert 'A product owner (PO)' in p
    assert 'specify, clarify, plan, tasks, implement, in that order' in initial_prompt('spec-kit', 'Build a site.')
    assert 'propose, then apply, then archive' in initial_prompt('openspec', 'Build a site.')
    assert 'previous session' in resume_prompt()
    assert APPROVE == 'The plan is approved. Implement it now.'


def test_invalid_approach_is_rejected():
    import pytest
    with pytest.raises(ValueError):
        initial_prompt('other', 'x')
