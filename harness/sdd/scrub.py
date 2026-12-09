"""Best-effort redaction and a matching pre-publication scanner."""
import json
import re
from pathlib import Path

PATTERNS = (
    (re.compile(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b'), '<email>'),
    (re.compile(r'/home/[^/\s"\']+'), '~'),
    (re.compile(r'/srv/hermes-ssd(?:/[^\s"\']*)?'), '<path>'),
    (re.compile(r'\bsk-(?:ant-)?[A-Za-z0-9_-]{16,}\b'), '<token>'),
    (re.compile(r'\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b'), '<token>'),
    (re.compile(r'(?i)\bbearer\s+[A-Za-z0-9_+/=-]{24,}'), 'Bearer <token>'),
    (re.compile(r'\b[0-9a-fA-F]{40,}\b'), '<token>'),
    (re.compile(r'(?<![A-Za-z0-9_+/=-])(?=[A-Za-z0-9_+/=-]{48,}(?![A-Za-z0-9_+/=-]))(?=[A-Za-z0-9_+/=-]*[A-Z])(?=[A-Za-z0-9_+/=-]*[a-z])(?=[A-Za-z0-9_+/=-]*[0-9])[A-Za-z0-9_+/=-]+'), '<token>'),
)


def scrub(text):
    for pattern, replacement in PATTERNS:
        text = pattern.sub(replacement, text)
    return text


def scan(root):
    root = Path(root)
    if not root.exists():
        raise FileNotFoundError(root)
    files = [root] if root.is_file() else sorted(p for p in root.rglob('*') if p.is_file())
    findings = []
    for path in files:
        try:
            data = path.read_bytes()
            if b'\0' in data:
                continue
            lines = data.decode('utf-8').splitlines()
        except (UnicodeDecodeError, OSError):
            continue
        for number, line in enumerate(lines, 1):
            if any(pattern.search(line) for pattern, _ in PATTERNS):
                findings.append((path, number))
        if path.suffix == '.json' and path.name.startswith('rep-'):
            try:
                result = json.loads('\n'.join(lines) or '{}')
                isolation = result.get('isolation') or {}
            except (ValueError, AttributeError):
                continue
            if any(isolation.values()):  # host plugins, hooks or config reached the agent: set aside, not published
                findings.append((path, 'isolation'))
            cuts = (result.get('interruption') or {}).get('cuts_after_tool_calls')
            if result.get('protocol') == 'interrupted' and not (isinstance(cuts, list) and len(cuts) == 2):
                findings.append((path, 'single cut'))  # results-format: only two-cut runs (9/12) are published
    return findings