"""Claude stream event accounting and refusal classification (stdlib only)."""
import json


def refusal(event):
    text = json.dumps(event, ensure_ascii=False)
    lower = text.lower()
    if any(x in lower for x in ('content_filter', 'cyber safeguards', 'usage policy', '"stop_reason": "refusal"', 'high_risk_cyber_activity')):
        message = event.get('result') or event.get('message') or event.get('error') or (event.get('params') or {}).get('error') or 'content filter'
        if isinstance(message, dict): message = message.get('message', str(message))
        return 'refused: ' + str(message)
    return None


class ClaudeEvents:
    def __init__(self, limit=None):
        self.limit=limit; self.tool_calls=0; self.interrupted=False; self.error=None
        self.final_text=''; self.input_tokens=0; self.output_tokens=0; self.cached_tokens=0

    def accept(self, event):
        self.error = refusal(event) or self.error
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
