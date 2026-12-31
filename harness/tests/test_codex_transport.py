import json
import sys

from sdd.drive_codex import CodexSession


def test_user_input_approval_completion_and_cumulative_usage(tmp_path):
    fake = tmp_path / "server.py"
    fake.write_text(
        """import sys,json\ndef send(x): print(json.dumps(x),flush=True)\nturns=0\nfor line in sys.stdin:\n m=json.loads(line); method=m.get("method"); i=m.get("id")\n if method=="initialize":\n  assert m["params"]["capabilities"]["experimentalApi"] is True\n  send({"id":i,"result":{}})\n elif method=="thread/start":\n  assert m["params"]["cwd"]=="/app"\n  send({"id":i,"result":{"thread":{"id":"t1"}}})\n elif method=="turn/start":\n  turns+=1\n  assert m["params"]["collaborationMode"]["settings"]["developer_instructions"] is None\n  send({"id":i,"result":{"turn":{"id":str(turns)}}})\n  send({"method":"item/started","params":{"item":{"type":"commandExecution"}}})\n  send({"id":42,"method":"item/tool/requestUserInput","params":{"questions":[{"id":"q1","question":"Colour?","options":[]}]}})\n elif m.get("id")==42:\n  assert m["result"]=={"answers":{"q1":{"answers":["blue"]}}}\n  send({"id":43,"method":"item/commandExecution/requestApproval","params":{}})\n elif m.get("id")==43:\n  assert m["result"]=={"decision":"accept"}\n  send({"method":"item/completed","params":{"item":{"type":"agentMessage","text":"done"}}})\n  send({"method":"thread/tokenUsage/updated","params":{"tokenUsage":{"total":{"inputTokens":turns*5,"cachedInputTokens":turns,"outputTokens":turns*2}}}})\n  send({"method":"turn/completed","params":{"turn":{"id":str(turns),"status":"completed","error":None}}})\n"""
    )
    answers = []

    def po(questions):
        answers.append(questions)
        return {"q1": "blue"}

    with CodexSession(
        [sys.executable, str(fake)], "model", None, tmp_path / "log", po, session=3, timeout=2
    ) as session:
        assert session.turn("first", "plan")["final_text"] == "done"
        assert session.turn("second", "default")["final_text"] == "done"
        assert session.events.tool_calls == 2
        assert session.events.input_tokens == 8  # 10 input, 2 of them cached
    assert len(answers) == 2
    assert all(json.loads(line)["session"] == 3 for line in (tmp_path / "log").read_text().splitlines())


def test_codex_timeout_and_failed_turn(tmp_path):
    fake = tmp_path / "server.py"
    fake.write_text(
        """import sys,json,time\nfor line in sys.stdin:\n m=json.loads(line); method=m.get("method"); i=m.get("id")\n if method=="initialize": print(json.dumps({"id":i,"result":{}}),flush=True)\n elif method=="thread/start": print(json.dumps({"id":i,"result":{"thread":{"id":"t"}}}),flush=True)\n elif method=="turn/start":\n  print(json.dumps({"id":i,"result":{"turn":{"id":"u"}}}),flush=True)\n  if m["params"]["input"][0]["text"]=="fail": print(json.dumps({"method":"turn/completed","params":{"turn":{"status":"failed","error":{"message":"oops"}}}}),flush=True)\n"""
    )
    with CodexSession([sys.executable, str(fake)], "m", None, tmp_path / "log", timeout=1) as session:
        assert session.turn("fail", "default")["error"] == "agent: oops"
    with CodexSession([sys.executable, str(fake)], "m", None, tmp_path / "log", timeout=0.2) as session:
        assert session.turn("hang", "default")["error"] == "agent: timeout"


def test_codex_timeout_when_server_does_not_read_large_prompt(tmp_path):
    fake = tmp_path / "server.py"
    fake.write_text(
        """import sys,json,time\nfor line in sys.stdin:\n m=json.loads(line); method=m.get("method"); i=m.get("id")\n if method=="initialize": print(json.dumps({"id":i,"result":{}}),flush=True)\n elif method=="thread/start":\n  print(json.dumps({"id":i,"result":{"thread":{"id":"t"}}}),flush=True)\n  time.sleep(20)\n"""
    )
    with CodexSession([sys.executable, str(fake)], "m", None, tmp_path / "log", timeout=0.3) as session:
        assert session.turn("x" * 1000000, "default")["error"] == "agent: timeout"


def test_codex_tool_output_is_not_refusal():
    from sdd.drive_codex import CodexEvents

    events = CodexEvents()
    events.accept(
        {
            "method": "item/completed",
            "params": {"item": {"type": "commandExecution", "aggregatedOutput": "usage policy"}},
        }
    )
    assert events.error is None


def test_sub_agent_turn_does_not_end_the_main_turn(tmp_path):
    # Superpowers makes Codex spawn sub-agents; their turn/completed and messages carry their own threadId.
    fake = tmp_path / "server.py"
    fake.write_text("""import sys,json
def send(x): print(json.dumps(x),flush=True)
for line in sys.stdin:
 m=json.loads(line); method=m.get("method"); i=m.get("id")
 if method=="initialize": send({"id":i,"result":{}})
 elif method=="thread/start": send({"id":i,"result":{"thread":{"id":"main"}}})
 elif method=="turn/start":
  send({"id":i,"result":{"turn":{"id":"1"}}})
  send({"method":"thread/tokenUsage/updated","params":{"threadId":"main","tokenUsage":{"total":{"inputTokens":100,"cachedInputTokens":40,"outputTokens":10}}}})
  send({"method":"item/completed","params":{"threadId":"sub","item":{"type":"agentMessage","text":"Nothing important left."}}})
  send({"method":"thread/tokenUsage/updated","params":{"threadId":"sub","tokenUsage":{"total":{"inputTokens":30,"cachedInputTokens":20,"outputTokens":3}}}})
  send({"method":"turn/completed","params":{"threadId":"sub","turn":{"id":"s1","status":"failed","error":{"message":"sub oops"}}}})
  send({"method":"item/completed","params":{"threadId":"main","item":{"type":"agentMessage","text":"Built."}}})
  send({"method":"turn/completed","params":{"threadId":"main","turn":{"id":"1","status":"completed","error":None}}})
""")
    with CodexSession([sys.executable, str(fake)], "m", None, tmp_path / "log", timeout=2) as session:
        result = session.turn("go", "default")
        assert result["error"] is None
        assert result["final_text"] == "Built."
        events = session.events
        assert (events.input_tokens, events.cached_tokens, events.output_tokens) == (70, 60, 13)  # both threads summed
