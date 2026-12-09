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

def test_plan_ready_with_approval_question_switches_to_execution():
    calls=[]
    outs=[{'final_text':'Plan written. Approve?','plan_ready':True},{'final_text':'Built.'}]
    def turn(prompt, mode):
        calls.append((prompt,mode)); return outs[len(calls)-1]
    def po(text, session):
        return {'kind':'question','answer':'Approved.'} if 'Approve' in text else {'kind':'done','answer':''}
    run_session(turn, po, 'initial', 'plan', 1)
    assert calls == [('initial','plan'),('Approved.\n\nThe plan is approved. Implement it now.','default')]


def test_claude_plan_file_write_marks_plan_ready():
    from sdd.drive_claude import ClaudeEvents, outcome
    e=ClaudeEvents()
    e.accept({'type':'assistant','message':{'content':[{'type':'tool_use','name':'Write','input':{'file_path':'/tmp/h/plans/x.md'}}]}})
    assert outcome(e)['plan_ready'] is True
    e.new_turn(); assert outcome(e)['plan_ready'] is False
    e.accept({'type':'assistant','message':{'content':[{'type':'tool_use','name':'Write','input':{'file_path':'/app/site/index.html'}}]}})
    assert outcome(e)['plan_ready'] is False


def test_codex_plan_item_marks_plan_ready():
    from sdd.drive_codex import CodexEvents
    from sdd.drive_claude import outcome
    e=CodexEvents()
    e.accept({'method':'item/completed','params':{'item':{'type':'plan','text':'1. build'}}})
    assert outcome(e)['plan_ready'] is True


def test_progress_report_gets_fixed_continue_until_finished():
    calls=[]
    def turn(prompt, mode):
        calls.append((prompt,mode))
        return {'final_text':['Researched the API.','Built the app.'][len(calls)-1]}
    def po(text, session):
        return {'kind':'progress' if text.startswith('Researched') else 'done','answer':''}
    run_session(turn, po, 'initial', 'default', 1)
    assert calls == [('initial','default'),('Continue until the requested work is finished.','default')]
