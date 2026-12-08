"""Codex app-server stdio transport and event accounting (stdlib only)."""
import json
import os
import queue
import subprocess
import tempfile
import threading
import time

from .drive_claude import log_event, outcome, refusal

# Stock Codex, without what the ChatGPT account adds on top: connected apps and remote plugins.
# Claude Code likewise runs with no claude.ai connectors (its init reports no MCP server).
NATIVE_FLAGS = ['--disable', 'apps', '--disable', 'plugins', '--disable', 'remote_plugin']


class CodexEvents:
    def __init__(self, limit=None):
        self.limit=limit; self.tool_calls=0; self.interrupted=False; self.error=None
        self.final_text=''; self.input_tokens=0; self.output_tokens=0; self.cached_tokens=0; self.plan_ready=False

    def new_turn(self):
        self.final_text=''; self.plan_ready=False

    def accept(self, event):
        found = refusal(event)
        if found: self.error=found
        method=event.get('method'); params=event.get('params') or {}
        if method == 'error' and not self.error and not params.get('willRetry'):  # Codex retries reconnects itself
            info=params.get('error',{})
            disconnected = isinstance(info, dict) and 'responseStreamDisconnected' in (info.get('codexErrorInfo') or {})
            self.error=('infra: network: ' if disconnected else 'agent: ')+str(info.get('message',info) if isinstance(info, dict) else info)
        if method == 'turn/completed':
            turn = params.get('turn') or {}
            if turn.get('status') == 'failed' and not self.error:
                info = turn.get('error') or 'turn failed'
                self.error = 'agent: ' + str(info.get('message', info) if isinstance(info, dict) else info)
        if method == 'item/started':
            item=params.get('item') or {}
            if item.get('type') not in ('agentMessage','reasoning','userMessage','plan'):
                self.tool_calls += 1
                if self.limit is not None and self.tool_calls >= self.limit:
                    self.interrupted=True
                    return True
        if method == 'item/completed':
            item=params.get('item') or {}
            if item.get('type') == 'agentMessage': self.final_text=item.get('text','')
            if item.get('type') == 'plan': self.plan_ready=True
        if method == 'thread/tokenUsage/updated':
            usage=params.get('tokenUsage',{}).get('total',{})
            # Codex inputTokens include cached ones; results keep them apart like Claude.
            self.input_tokens=usage.get('inputTokens',0)-usage.get('cachedInputTokens',0); self.cached_tokens=usage.get('cachedInputTokens',0); self.output_tokens=usage.get('outputTokens',0)
        return False


class CodexSession:
    def __init__(self, exec_prefix, model, limit_state=None, log=None, po_answer=None, *, session=1, limit=None, timeout=2400, executable='codex'):
        # Preserve the original test-facing (prefix, model, log, limit=...) form.
        if log is None and isinstance(limit_state, (str, os.PathLike)):
            log, limit_state = limit_state, None
        self.exec_prefix=list(exec_prefix); self.model=model; self.log=log; self.po_answer=po_answer
        self.session=session; self.timeout=timeout; self.executable=executable
        self.events=limit_state if isinstance(limit_state, CodexEvents) else CodexEvents(limit if limit is not None else limit_state)
        self.proc=None; self.turn_number=0; self.next_id=0; self.thread_id=None
        self.lines=queue.Queue(); self.stderr=None

    def __enter__(self): return self
    def __exit__(self, *args): self.close()

    def close(self):
        if self.proc:
            if self.proc.poll() is None:
                self.proc.terminate()
                try: self.proc.wait(timeout=1)
                except subprocess.TimeoutExpired: self.proc.kill(); self.proc.wait()
            self.proc.stdin.close()
            self.proc.stdout.close()
            self.proc=None
        if self.stderr: self.stderr.close(); self.stderr=None

    def _send(self, payload):
        # Pipe writes can block too, including flush on a non-reading server.
        data = json.dumps(payload) + '\n'
        completed = queue.Queue(maxsize=1)
        proc = self.proc
        def write():
            try:
                proc.stdin.write(data); proc.stdin.flush()
                completed.put(None)
            except (OSError, ValueError) as exc:
                completed.put(exc)
        threading.Thread(target=write, daemon=True).start()
        remaining = self.deadline - time.monotonic()
        try: error = completed.get(timeout=max(0, remaining))
        except queue.Empty: raise TimeoutError from None
        if error is not None: raise error

    def _request(self, method, params):
        self.next_id += 1
        self._send({'id': self.next_id, 'method': method, 'params': params})
        return self.next_id

    def _read(self, deadline):
        remaining=deadline-time.monotonic()
        if remaining <= 0: raise TimeoutError
        try: line=self.lines.get(timeout=remaining)
        except queue.Empty: raise TimeoutError from None
        if line is None:
            tail=[]
            if self.stderr is not None:
                self.stderr.seek(0); tail=[x.strip() for x in self.stderr.read().splitlines() if x.strip()][-1:]
            raise EOFError('app-server exited' + (f': {tail[0][:200]}' if tail else ''))
        try: event=json.loads(line)
        except ValueError: return {}  # stray non-JSON output (warnings) is not a protocol event
        if self.log is not None: log_event(self.log, self.session, self.turn_number, event)
        return event

    def _await_response(self, request_id, deadline):
        while True:
            event=self._read(deadline)
            if event.get('id') == request_id and 'method' not in event:
                if 'error' in event:
                    error=event['error']; raise RuntimeError(str(error.get('message',error) if isinstance(error,dict) else error))
                return event.get('result') or {}
            self._handle(event)
            if self.events.error: raise RuntimeError(self.events.error)

    def _handle(self, event):
        method=event.get('method') or ''
        params=event.get('params') or {}
        if 'id' in event and method == 'item/tool/requestUserInput':
            questions=params.get('questions') or []
            answers=self.po_answer(questions) if self.po_answer else {}
            if isinstance(answers, str): answers={q['id']: answers for q in questions}
            if isinstance(answers, list): answers={q['id']: text for q,text in zip(questions,answers)}
            answers={q['id']: {'answers': [str(answers.get(q['id'], ''))]} for q in questions}
            self._send({'id':event['id'], 'result':{'answers':answers}})
        elif 'id' in event and 'approval' in method.lower():
            self._send({'id':event['id'], 'result':{'decision':'accept'}})
        self.events.accept(event)

    def _start(self, deadline):
        self.stderr=tempfile.TemporaryFile(mode='w+t', encoding='utf-8')
        self.proc=subprocess.Popen(self.exec_prefix+[self.executable,'app-server',*NATIVE_FLAGS], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=self.stderr, text=True, encoding='utf-8', bufsize=1)
        proc = self.proc
        def reader():
            try:
                for line in proc.stdout: self.lines.put(line)
            finally: self.lines.put(None)
        threading.Thread(target=reader, daemon=True).start()
        request=self._request('initialize', {'clientInfo':{'name':'sdd','version':'1.0'}, 'capabilities':{'experimentalApi':True}})
        self._await_response(request, deadline)
        self._send({'method':'initialized','params':{}})
        request=self._request('thread/start', {'cwd':'/app','approvalPolicy':'never','sandbox':'danger-full-access','model':self.model})
        self.thread_id=self._await_response(request, deadline)['thread']['id']

    def turn(self, prompt, mode):
        self.turn_number += 1; self.events.new_turn()
        deadline=time.monotonic()+self.timeout
        self.deadline=deadline
        try:
            if self.proc is None: self._start(deadline)
            request=self._request('turn/start', {'threadId':self.thread_id,'input':[{'type':'text','text':prompt}], 'collaborationMode':{'mode':mode,'settings':{'model':self.model,'developer_instructions':None}}})
            turn_id=self._await_response(request, deadline)['turn']['id']
            while True:
                if self.events.interrupted:
                    interrupt=self._request('turn/interrupt', {'threadId':self.thread_id,'turnId':turn_id})
                    try: self._await_response(interrupt, min(deadline,time.monotonic()+1))
                    except (TimeoutError, EOFError, RuntimeError): pass
                    self.close(); break
                event=self._read(deadline)
                self._handle(event)
                if self.events.error or event.get('method') == 'turn/completed': break
        except TimeoutError:
            self.events.error='agent: timeout'; self.close()
        except (OSError, EOFError, ValueError, KeyError, RuntimeError) as exc:
            if not self.events.error:
                self.events.error=refusal({'type':'error','error':str(exc)}) or 'agent: '+str(exc)
            self.close()
        return outcome(self.events)