import pytest

from sdd.session import cut_points, run_cut_sessions, run_session


class _Events:
    def __init__(self, calls, interrupted):
        self.tool_calls, self.interrupted = calls, interrupted


def test_two_cumulative_cuts_give_three_sessions():
    seen = []
    def session(n, limit):
        seen.append((n, limit))
        return {}, _Events(limit if limit is not None else 9, limit is not None)
    out = run_cut_sessions(session, [14, 28])
    assert seen == [(1, 14), (2, 14), (3, None)]
    assert [e.tool_calls for _, e in out] == [14, 14, 9]


def test_a_session_that_ends_before_its_cut_ends_the_run():
    seen = []
    def session(n, limit):
        seen.append((n, limit))
        return {}, _Events(5 if n == 2 else limit, n == 1)
    assert len(run_cut_sessions(session, [14, 28])) == 2
    assert seen == [(1, 14), (2, 14)]


def test_an_error_ends_the_run_and_one_shot_has_one_session():
    seen = []
    def session(n, limit):
        seen.append((n, limit)); return {'error': 'agent: x'}, _Events(limit or 3, True)
    assert len(run_cut_sessions(session, [14, 28])) == 1
    seen.clear()
    run_cut_sessions(lambda n, limit: (seen.append((n, limit)) or {}, _Events(40, False)), [])
    assert seen == [(1, None)]


def test_cut_points_accept_lists_and_reject_a_single_cut_count():
    assert cut_points([20, 40]) == [20, 40]
    assert cut_points('[20, 40]') == [20, 40]
    assert cut_points('20,40') == [20, 40]
    for bad in (12, '12', [40, 20], [0, 10], []):
        with pytest.raises(ValueError):
            cut_points(bad)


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
