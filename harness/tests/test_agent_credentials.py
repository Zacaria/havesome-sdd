import json
import pytest
from sdd.agents import claude_oauth_token


def test_claude_oauth_validates_remaining_timeout_without_exposing_token(tmp_path):
    path = tmp_path / 'credentials.json'
    path.write_text(json.dumps({'claudeAiOauth': {'accessToken': 'fake-token', 'expiresAt': 5000000}}))
    assert claude_oauth_token(path, timeout=1000, now=3000) == 'fake-token'
    try:
        claude_oauth_token(path, timeout=2400, now=3000)
    except ValueError as exc:
        assert str(exc) == 'infra: claude token expires in 33 min'
        assert 'fake-token' not in str(exc)
    else:
        assert False, 'expiry must fail closed'


def test_invalid_expiry_fails_closed(tmp_path):
    path = tmp_path / 'credentials.json'
    path.write_text(json.dumps({'claudeAiOauth': {'accessToken': 'fake', 'expiresAt': 'NaN'}}))
    with pytest.raises(ValueError, match='infra: cannot read Claude OAuth credentials'):
        claude_oauth_token(path, timeout=1000, now=3000)
