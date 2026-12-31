"""Pure chain measurements and the optional host-side documentation judge."""

import json
import re
from pathlib import Path

from .po import call_claude

ERROR_MARKERS = (
    "no such file or directory",
    "does not exist",
    "command not found",
    "enoent",
    "cannot find module",
    "no module named",
    "modulenotfounderror",
    "unknown command",
    "unknown option",
    "unrecognized option",
    "is not a function",
    "has no attribute",
    "404 not found",
)


def regressions(previous, current):
    return sorted(key for key, value in previous.items() if value is True and current.get(key) is False)


def new_passed(previous, current):
    return sorted(key for key, value in current.items() if value is True and previous.get(key) is not True)


def _events(events):
    for row in events:
        event = row.get("event", row)
        if isinstance(event, dict):
            yield event


def docs_opened(events, doc_paths):
    """Return start-of-session paths explicitly mentioned in read/search commands."""
    reads = []
    for event in _events(events):
        if event.get("type") == "assistant":
            for block in (event.get("message") or {}).get("content", []):
                if block.get("type") == "tool_use" and block.get("name") in ("Read", "Grep", "Glob", "Bash"):
                    inp = block.get("input") or {}
                    reads.extend(str(inp.get(k, "")) for k in ("file_path", "path", "pattern", "command"))
        if event.get("method") == "item/started":
            item = (event.get("params") or {}).get("item") or {}
            if item.get("type") == "commandExecution":
                reads.append(str(item.get("command", "")))
    found = []
    for path in sorted(set(doc_paths)):
        # Avoid partial filename matches such as prd.md.bak; also permit absolute /app paths.
        pattern = re.compile(r"(?<![\w./-])(?:/app/)?" + re.escape(path) + r"(?![\w./-])")
        if any(pattern.search(text) for text in reads):
            found.append(path)
    return found


def hallucinations(events):
    """Count failed tool results matching a fixed heuristic; not proof of hallucination."""
    examples, count, tools = [], 0, {}

    def add(tool, text):
        nonlocal count
        text = text if isinstance(text, str) else json.dumps(text, ensure_ascii=False)
        if any(marker in text.lower() for marker in ERROR_MARKERS):
            count += 1
            if len(examples) < 5:
                examples.append({"tool": str(tool), "error": text[:200]})

    for event in _events(events):
        if event.get("type") == "assistant":
            for block in (event.get("message") or {}).get("content", []):
                if block.get("type") == "tool_use":
                    tools[block.get("id")] = block.get("name", "tool")
        if event.get("type") == "user":
            content = (event.get("message") or {}).get("content", [])
            for block in content if isinstance(content, list) else []:
                if block.get("type") == "tool_result" and block.get("is_error"):
                    add(tools.get(block.get("tool_use_id"), "tool"), block.get("content", ""))
        if event.get("method") == "item/completed":
            item = (event.get("params") or {}).get("item") or {}
            if item.get("type") == "commandExecution" and (
                item.get("exitCode") not in (None, 0) or item.get("status") == "failed"
            ):
                add(item.get("command", "commandExecution"), item.get("aggregatedOutput", ""))
            elif item.get("type") in ("mcpToolCall", "dynamicToolCall") and (
                item.get("error") or item.get("status") == "failed"
            ):
                add(item.get("tool", item.get("type")), item.get("error") or item.get("result", ""))
    return {"count": count, "examples": examples}


def doc_lies(workspace_dir, doc_globs, command=None, changed=None):
    """Ask a model for documented claims contradicted by changed code, or None on failure."""
    root = Path(workspace_dir).resolve()
    try:
        docs = sorted(
            {
                p
                for pattern in doc_globs
                for p in root.glob(pattern)
                if p.is_file() and not p.is_symlink() and p.resolve().is_relative_to(root)
            }
        )
        if not docs:
            return None

        def gather(paths, limit):
            parts, remaining = [], limit
            for path in paths:
                if remaining <= 0:
                    break
                text = path.read_bytes()[:remaining].decode("utf-8", errors="replace")
                parts.append(f"--- {path.relative_to(root)} ---\n{text}")
                remaining -= len(text.encode("utf-8"))
            return "\n".join(parts)

        code = []
        if changed and Path(changed).is_file():
            for name in Path(changed).read_text().splitlines():
                p = (root / name).resolve()
                if p.is_relative_to(root) and p.is_file() and p not in docs:
                    code.append(p)
        prompt = (
            'Return ONLY a JSON array of {"claim", "doc", "evidence"} for statements in the docs '
            "contradicted by the code. Do not infer a contradiction from missing evidence.\n"
            + "Documentation:\n"
            + gather(docs, 60000)
            + "\nChanged code:\n"
            + gather(code, 120000)
        )
        items = json.loads((command or call_claude)(prompt))
        if not isinstance(items, list) or any(
            not isinstance(item, dict)
            or any(not isinstance(item.get(key), str) for key in ("claim", "doc", "evidence"))
            for item in items
        ):
            return None
        return {"count": len(items), "items": items}
    except Exception:  # noqa: BLE001 - a judge failure must not invalidate the run
        return None
