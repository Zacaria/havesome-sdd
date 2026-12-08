"""Claude stream-json session transport and accounting (stdlib only)."""
import json
from pathlib import Path
import subprocess
import tempfile
import uuid


def refusal(event):
    """Classify only provider refusal/error fields, never tool or file content."""
    kind = event.get('type')
    method = event.get('method')
    if kind == 'result':
        value = {k: event.get(k) for k in ('subtype', 'error', 'result', 'stop_reason', 'finish_reason')}
    elif kind == 'assistant' and (event.get('message') or {}).get('stop_reason') == 'refusal':
        value = {'stop_reason': 'refusal'}
    elif kind == 'error':
        value = event.get('error') or event.get('message') or event
    elif method == 'error':
        value = (event.get('params') or {}).get('error') or (event.get('params') or {})
    elif method == 'turn/completed':
        value = ((event.get('params') or {}).get('turn') or {}).get('error')
    else:
        return None
    if value is None:
        return None
    text = json.dumps(value, ensure_ascii=False).lower()
    if not any(x in text for x in ('content_filter', 'cyber safeguards', 'usage policy', 'refusal', 'cyber', 'high_risk')):
        return None
    if kind == 'result':
        message = event.get('result') or event.get('error') or event.get('subtype') or 'content filter'
    else:
        message = value
    if isinstance(message, dict):
        message = message.get('message') or json.dumps(message, ensure_ascii=False)
    return 'refused: ' + str(message)


class ClaudeEvents:
    def __init__(self, limit=None):
        self.limit=limit; self.tool_calls=0; self.interrupted=False; self.error=None
        self.final_text=''; self.input_tokens=0; self.output_tokens=0; self.cached_tokens=0

    def accept(self, event):
        self.error = refusal(event) or self.error
        if event.get('type') == 'error' and not self.error:
            info = event.get('error') or event.get('message') or 'unknown error'
            self.error = 'agent: ' + str(info.get('message', info) if isinstance(info, dict) else info)
        if event.get('type') == 'assistant':
            message=event.get('message') or {}
            for block in message.get('content', []):
                if block.get('type') == 'tool_use':
                    self.tool_calls += 1
                    if self.limit is not None and self.tool_calls >= self.limit:
                        self.interrupted=True
                        return True
                elif block.get('type') == 'text': self.final_text=block.get('text','')
        if event.get('type') == 'result':
            usage=event.get('usage') or {}
            self.input_tokens += usage.get('input_tokens',0)+usage.get('cache_creation_input_tokens',0)
            self.cached_tokens += usage.get('cache_read_input_tokens',0)
            self.output_tokens += usage.get('output_tokens',0)
            if isinstance(event.get('result'),str): self.final_text=event['result']
            if event.get('is_error') and not self.error: self.error='agent: '+self.final_text
        return False


def log_event(path, session, turn, event):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open('a', encoding='utf-8') as stream:
        stream.write(json.dumps({'session': session, 'turn': turn, 'event': event}, ensure_ascii=False) + '\n')


def outcome(events):
    return {'final_text': events.final_text, 'interrupted': events.interrupted, 'error': events.error}


class ClaudeSession:
    def __init__(self, exec_prefix, model, limit_state=None, log=None, *, session=1, limit=None, executable='claude'):
        self.exec_prefix = list(exec_prefix); self.model = model; self.log = log
        self.session = session; self.id = str(uuid.uuid4()); self.turn_number = 0
        self.executable = executable
        self.events = limit_state if isinstance(limit_state, ClaudeEvents) else ClaudeEvents(limit if limit is not None else limit_state)

    def turn(self, prompt, mode):
        self.turn_number += 1
        self.events.final_text = ''
        cmd = self.exec_prefix + [self.executable, '-p', '--output-format', 'stream-json', '--verbose', '--model', self.model]
        cmd += ['--session-id' if self.turn_number == 1 else '--resume', self.id]
        cmd += ['--permission-mode', 'plan'] if mode == 'plan' else ['--dangerously-skip-permissions']
        saw_result = False
        try:
            with tempfile.TemporaryFile(mode='w+t', encoding='utf-8') as err:
                proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=err, text=True, encoding='utf-8')
                try:
                    proc.stdin.write(prompt); proc.stdin.close()
                    for line in proc.stdout:
                        try: event = json.loads(line)
                        except ValueError: continue
                        if self.log is not None: log_event(self.log, self.session, self.turn_number, event)
                        saw_result |= event.get('type') == 'result'
                        if self.events.accept(event) or self.events.error:
                            proc.kill(); break
                    proc.wait()
                finally:
                    if proc.poll() is None: proc.kill(); proc.wait()
                    proc.stdout.close()
                err.seek(0, 2); size = err.tell(); err.seek(max(0, size - 4096)); stderr = err.read().strip()
                if not self.events.error and not self.events.interrupted and proc.returncode and not saw_result:
                    self.events.error = refusal({'type': 'error', 'error': stderr}) or 'agent: ' + (stderr or f'exit {proc.returncode}')
        except (OSError, BrokenPipeError) as exc:
            self.events.error = 'agent: ' + str(exc)
        return outcome(self.events)
