"""Shared PO/plan session policy; transports are injected by the drivers."""
from .approaches import APPROVE


def run_session(turn, po, prompt, mode, session, max_rounds=12):
    for _ in range(max_rounds):
        outcome=turn(prompt,mode)
        if outcome.get('interrupted') or outcome.get('error'): return outcome
        reply=po(outcome.get('final_text',''),session)
        if reply['kind']=='question':
            prompt=reply['answer']
            continue
        if mode=='plan':
            prompt=APPROVE; mode='default'
            continue
        return outcome
    return {'error':'agent: exceeded 12 rounds'}
