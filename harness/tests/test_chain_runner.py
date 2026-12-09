from sdd import cli


def test_chain_matrix_protocol_and_baseline(tmp_path, monkeypatch):
    case = tmp_path / 'cases' / 'fake'
    case.mkdir(parents=True)
    (case / 'task.toml').write_text('[metadata.sdd]\nprotocol = "chain"\n')
    monkeypatch.setattr(cli, 'ROOT', tmp_path)
    monkeypatch.setattr(cli, 'docker_shell', lambda command: command)
    items = list(cli.matrix('fake', configs=['claude-code__plan'], force=True))
    assert len(items) == 1
    assert items[0]['protocol'] == 'chain'
    assert items[0]['baseline'] == 'rtk-context-mode'
    assert items[0]['result'] == tmp_path / 'results/fake/claude-code__plan/chain/rep-1'
    alternate = list(cli.matrix('fake', configs=['claude-code__plan'], baseline='native', force=True))
    assert alternate[0]['result'] == tmp_path / 'results/fake/claude-code__plan/chain@native/rep-1'
    assert '--ak baseline=native' in alternate[0]['command']
    marker = items[0]['result'] / 'feature-01.json'
    marker.parent.mkdir(parents=True)
    marker.write_text('{}')
    assert not list(cli.matrix('fake', configs=['claude-code__plan']))
    assert list(cli.matrix('fake', configs=['claude-code__plan'], force=True))
    assert not list(cli.matrix('fake', configs=['claude-code__plan'], protocols=['one-shot'], force=True))
    (case / 'task.toml').write_text('[metadata.sdd]\n')
    one = list(cli.matrix('fake', configs=['claude-code__plan'], force=True))
    assert len(one) == 1 and one[0]['protocol'] == 'one-shot'
    assert one[0]['result'] == tmp_path / 'results/fake/claude-code__plan/one-shot/rep-1.json'
    other = list(cli.matrix('fake', configs=['claude-code__plan'], baseline='rtk-context-mode', force=True))
    assert other[0]['result'] == tmp_path / 'results/fake/claude-code__plan/one-shot@rtk-context-mode/rep-1.json'
