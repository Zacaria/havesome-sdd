import json
import sys

from sdd.approaches import APPROVE
from sdd.drive_claude import ClaudeEvents, ClaudeSession
from sdd.session import run_session


def test_fake_claude_plan_po_resume_and_accounting(tmp_path):
    fake = tmp_path / 'claude.py'
    fake.write_text('''import json,sys\na=sys.argv[1:]; p=sys.stdin.read()\nassert p not in a\nif "--session-id" in a: text="Which colour?"\nelif "--permission-mode" in a: text="The plan"\nelse: text="Done"\nprint(json.dumps({"type":"assistant","message":{"content":[{"type":"tool_use"}]}}),flush=True)\nprint(json.dumps({"type":"result","result":text,"usage":{"input_tokens":2,"output_tokens":1}}),flush=True)\n''')
    log = tmp_path / 'events.jsonl'
    session = ClaudeSession([sys.executable, str(fake)], 'model', None, log, session=2)
    replies = iter([{'kind': 'question', 'answer': 'Blue'}, {'kind': 'done'}, {'kind': 'done'}])
    outcome = run_session(session.turn, lambda *_: next(replies), 'Build', 'plan', 2)
    assert outcome['final_text'] == 'Done'
    assert session.events.tool_calls == 3
    assert session.events.input_tokens == 6
    assert [x['turn'] for x in map(json.loads, log.read_text().splitlines())] == [1, 1, 2, 2, 3, 3]
    assert APPROVE == 'The plan is approved. Implement it now.'


def test_tool_result_policy_text_is_not_refusal():
    events = ClaudeEvents()
    events.accept({'type': 'user', 'message': {'content': [{'type': 'tool_result', 'content': 'usage policy'}]}})
    assert events.error is None


def test_interrupt_kills_process_and_refusal_result(tmp_path):
    fake = tmp_path / 'fake.py'
    fake.write_text('''import json,sys,time\np=sys.stdin.read()\nif p=="refuse":\n print(json.dumps({"type":"result","is_error":True,"result":"Usage Policy blocked"}),flush=True)\nelse:\n print(json.dumps({"type":"assistant","message":{"content":[{"type":"tool_use"}]}}),flush=True)\n time.sleep(30)\n''')
    session = ClaudeSession([sys.executable, str(fake)], 'm', 1, tmp_path/'log')
    assert session.turn('go', 'default')['interrupted']
    session = ClaudeSession([sys.executable, str(fake)], 'm', None, tmp_path/'log')
    assert session.turn('refuse', 'default')['error'] == 'refused: Usage Policy blocked'


def test_limit_is_shared_across_turns_and_exit_errors(tmp_path):
    fake = tmp_path / 'fake.py'
    fake.write_text('''import json,sys,time\np=sys.stdin.read()\nif p=="crash":\n print("cli failed",file=sys.stderr); sys.exit(7)\nprint(json.dumps({"type":"assistant","message":{"content":[{"type":"tool_use"}]}}),flush=True)\nprint(json.dumps({"type":"result","result":"ok"}),flush=True)\n''')
    session = ClaudeSession([sys.executable, str(fake)], 'm', 2, tmp_path/'log')
    assert not session.turn('first', 'plan')['interrupted']
    assert session.turn('second', 'default')['interrupted']
    assert session.events.tool_calls == 2
    crash = ClaudeSession([sys.executable, str(fake)], 'm', None, tmp_path/'log')
    assert crash.turn('crash', 'default')['error'] == 'agent: cli failed'


def test_interrupted_turn_keeps_its_tokens():
    from sdd.drive_claude import ClaudeEvents
    ev = ClaudeEvents(limit=2)
    msg = lambda i, tool: {'type': 'assistant', 'message': {'id': f'm{i}', 'usage': {'input_tokens': 100, 'output_tokens': 10, 'cache_read_input_tokens': 50},
                                                             'content': [{'type': 'tool_use'} if tool else {'type': 'text', 'text': 'x'}]}}
    ev.accept(msg(1, False)); ev.accept(msg(1, False))  # same message streamed twice: counted once
    assert ev.accept(msg(2, True)) is False
    assert ev.accept(msg(3, True)) is True
    assert (ev.input_tokens, ev.output_tokens, ev.cached_tokens) == (300, 30, 150)
    ev2 = ClaudeEvents()
    ev2.accept(msg(1, False)); ev2.accept({'type': 'result', 'usage': {'input_tokens': 7, 'output_tokens': 1}})
    assert (ev2.input_tokens, ev2.output_tokens) == (7, 1)  # the result's exact usage replaces the estimate
