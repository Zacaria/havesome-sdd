"""Credential helpers for the Harbor agents (stdlib only, never logs values)."""

import json
import math
import os
import tempfile
import time
from datetime import UTC, datetime
from pathlib import Path


def claude_oauth_token(path, timeout, *, now=None):
    """Read an OAuth token only when its remaining lifetime covers the run."""
    try:
        data = json.loads(Path(path).read_text())["claudeAiOauth"]
        token, expires = data["accessToken"], float(data["expiresAt"]) / 1000
        if not isinstance(token, str) or not token or not math.isfinite(expires):
            raise ValueError("invalid credentials")
        remaining = expires - (time.time() if now is None else now)
        if remaining < timeout:
            raise ValueError(f"infra: claude token expires in {max(0, int(remaining // 60))} min")
        return token
    except (OSError, KeyError, TypeError, ValueError) as exc:
        if isinstance(exc, ValueError) and str(exc).startswith("infra:"):
            raise
        raise ValueError("infra: cannot read Claude OAuth credentials") from None


def _refresh_time(value):
    if not isinstance(value, str):
        raise ValueError("missing Codex refresh timestamp")  # noqa: TRY004 - invalid input uses the existing ValueError contract
    parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))  # noqa: FURB162 - preserve timestamp normalization for existing inputs
    if parsed.tzinfo is None:
        raise ValueError("Codex refresh timestamp has no timezone")
    return parsed.astimezone(UTC)


def update_codex_auth(host_path, container_path):
    """Atomically replace a host auth file only with a strictly newer refresh.

    Callers must serialize access to the host file across concurrent trials.
    Exceptions deliberately exclude credential contents.
    """
    host_path, container_path = Path(host_path), Path(container_path)
    try:
        current = json.loads(host_path.read_text())
        replacement_bytes = container_path.read_bytes()
        replacement = json.loads(replacement_bytes)
        if _refresh_time(replacement.get("last_refresh")) <= _refresh_time(current.get("last_refresh")):
            return False
    except (OSError, ValueError, TypeError, AttributeError):
        raise ValueError("cannot validate Codex refresh timestamps") from None
    fd, temp_name = tempfile.mkstemp(prefix=".sdd-auth-", dir=host_path.parent)
    try:
        os.fchmod(fd, 0o600)
        with os.fdopen(fd, "wb") as stream:
            fd = -1
            stream.write(replacement_bytes)
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(temp_name, host_path)
    finally:
        if fd != -1:
            os.close(fd)
        if os.path.exists(temp_name):
            os.unlink(temp_name)
    return True
