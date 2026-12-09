from sdd.scrub import scrub, scan


def test_scrubs_secrets_and_identifiers(tmp_path):
    sample = 'sk-ant-' + 'A' * 40 + ' user@example.test /home/alice/project /srv/hermes-ssd/workspaces/repo'
    text = scrub(sample)
    assert 'user@example.test' not in text
    assert 'sk-ant-' not in text
    assert '/home/alice' not in text
    assert '/srv/hermes-ssd/' not in text
    assert '<email>' in text
    assert '<path>' in text
    p = tmp_path / 'log.txt'
    p.write_text(sample)
    assert scan(tmp_path) == [(p, 1)]
    p.write_text(text)
    assert scan(tmp_path) == []


def test_scan_json_lines_and_binary(tmp_path):
    (tmp_path / 'x.jsonl').write_text('safe\ncontact: test@example.test\n')
    (tmp_path / 'image.png').write_bytes(b'\x89PNG\x00')
    assert scan(tmp_path) == [(tmp_path / 'x.jsonl', 2)]
