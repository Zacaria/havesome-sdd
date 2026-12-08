"""Codex app-server event accounting (stdlib only)."""
from .drive_claude import refusal


class CodexEvents:
    def __init__(self, limit=None):
        self.limit=limit; self.tool_calls=0; self.interrupted=False; self.error=None
        self.final_text=''; self.input_tokens=0; self.output_tokens=0; self.cached_tokens=0

    def accept(self, event):
        found = refusal(event)
        if found: self.error=found
        method=event.get('method'); params=event.get('params') or {}
        if method == 'error' and not self.error:
            info=params.get('error',{}); self.error='agent: '+str(info.get('message',info))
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
        if method == 'thread/tokenUsage/updated':
            usage=params.get('tokenUsage',{}).get('total',{})
            self.input_tokens=usage.get('inputTokens',0); self.cached_tokens=usage.get('cachedInputTokens',0); self.output_tokens=usage.get('outputTokens',0)
        return False
