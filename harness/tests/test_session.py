from sdd.session import run_session


def test_plan_questions_approval_and_stop():
    calls=[]
    def turn(prompt, mode):
        calls.append((prompt,mode))
        return {'final_text':['Question?','My plan.','Done.'][len(calls)-1]}
    def po(text, session):
        return {'kind':'question' if text == 'Question?' else 'done','answer':'Answer'}
    run_session(turn, po, 'initial', 'plan', 1)
    assert calls == [('initial','plan'),('Answer','plan'),('The plan is approved. Implement it now.','default')]


def test_refusal_stops_before_po():
    def turn(prompt,mode): return {'error':'refused: blocked'}
    def po(*args): raise AssertionError('must not call PO')
    assert run_session(turn,po,'initial','default',1)['error']=='refused: blocked'
