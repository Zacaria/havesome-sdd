"""Fixed, arm-independent prompt text."""

PO_NOTE = ('A product owner (PO) knows the details of this request. '
           'If you need information or design material, end your turn with your questions; the PO will reply.')
APPROVE = 'The plan is approved. Implement it now.'
CONTINUE = 'Continue until the requested work is finished.'
RESUME = 'A previous session started this work in this repository and was interrupted. Finish the work.'


def initial_prompt(approach, instruction):
    prefixes = {
        'plan': '',
        'spec-kit': 'Use the spec-kit workflow installed in this repository (specify, clarify, plan, tasks, implement, in that order) to deliver this request:',
        'openspec': 'Use the OpenSpec workflow installed in this repository (propose, then apply, then archive) to deliver this request:',
    }
    if approach not in prefixes:
        raise ValueError(f'unknown approach: {approach}')
    return '\n\n'.join(part for part in (prefixes[approach], instruction, PO_NOTE) if part)


def resume_prompt():
    return RESUME + '\n\n' + PO_NOTE
