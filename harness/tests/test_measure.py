from PIL import Image
from sdd.measure import compare_images


def test_ssim_identical_image_is_one(tmp_path):
    Image.new('RGB', (32, 32), 'white').save(tmp_path / 'a.png')
    value = compare_images(tmp_path / 'a.png', tmp_path / 'a.png', tmp_path / 'result.png', tmp_path / 'diff.png')
    assert value == 1.0
    assert Image.open(tmp_path / 'diff.png').size == (32, 32)


def test_result_is_cropped_or_padded_to_mockup_size(tmp_path):
    Image.new('RGB', (32, 32), 'white').save(tmp_path / 'a.png')
    Image.new('RGB', (16, 16), 'white').save(tmp_path / 'b.png')
    assert compare_images(tmp_path / 'a.png', tmp_path / 'b.png', tmp_path / 'result.png', tmp_path / 'diff.png') == 1.0
    assert Image.open(tmp_path / 'result.png').size == (32, 32)

def test_isolation_flags_host_plugins_hooks_and_files():
    import json
    from sdd.measure import isolation
    clean = json.dumps({'event': {'type': 'system', 'subtype': 'init', 'mcp_servers': [],
                                  'plugins': [{'name': 'cc-plugin-privacy', 'path': 'builtin'}]}})
    assert isolation(clean) == {'plugins': [], 'hooks': [], 'mcp_servers': [], 'host_files': []}
    dirty = '\n'.join([
        json.dumps({'event': {'type': 'system', 'subtype': 'init', 'mcp_servers': [{'name': 'godot'}],
                              'plugins': [{'name': 'context-mode', 'path': '/root/.claude/plugins/x'}]}}),
        json.dumps({'event': {'type': 'system', 'subtype': 'hook_started', 'hook_name': 'SessionStart:startup'}})])
    found = isolation(dirty, ['/tmp/sdd-codex-s1/config.toml'])
    assert found == {'plugins': ['context-mode'], 'hooks': ['SessionStart:startup'], 'mcp_servers': ['godot'],
                     'host_files': ['/tmp/sdd-codex-s1/config.toml']}


def test_code_metrics_read_only_the_files_the_agent_changed(tmp_path):
    from sdd.measure import code_metrics
    ws = tmp_path / 'workspace'; (ws / 'app').mkdir(parents=True)
    branches = '\n'.join(f'    if x == {i}:\n        return {i}' for i in range(20))
    (ws / 'app/existing.py').write_text(f'def big(x):\n{branches}\n    return -1\n')
    (ws / 'app/added.py').write_text('def small(x):\n    return x\n')
    (tmp_path / 'changed.txt').write_text('app/added.py\n../outside.py\n')
    assert code_metrics(ws, tmp_path / 'changed.txt')['complexity_avg'] == 1.0
    assert code_metrics(ws)['complexity_avg'] > 1.0  # no list: whole workspace (greenfield runs)
