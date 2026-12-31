"""Pinned baseline tools installed inside the benchmark container, not the host.

The caller must pass session_env to *every* setup, CLI, hook and probe exec.
Claude's caller must append claude_mcp_args to each Claude invocation.
"""

import json
import shlex

RTK_VERSION = "1.3.0"
CONTEXT_MODE_VERSION = "2.2.11"
NODE_VERSION = "24.24.0"
ROOT = "/opt/sdd-baseline"
RTK_SHA256 = "cdef84131115926a1a9c42aa4ec24cdadfac430d757f90424d3c07876aa83163"
NODE_SHA256 = "dde10a3a9dc4b3a942ecd0aef322dd9ed3ad869eebe7988cfba8101efd6ea937"
CM_SHA256 = "f0a02f3f231e9066fba7c975b799d057fb7e088a75ea6c5f99ca41cce534902c"
CM = ROOT + "/cm/node_modules/context-mode"


def _check(harness, home):
    if harness not in ("claude-code", "codex"):
        raise ValueError("unknown harness: " + str(harness))
    if not home.startswith("/") or "\n" in home:
        raise ValueError("home must be an absolute path")


def install_script():
    return f"""set -eu
[ "$(uname -m)" = x86_64 ] || {{ echo 'baseline requires x86_64' >&2; exit 1; }}
mkdir -p {ROOT}/bin
work=$(mktemp -d /tmp/sdd-baseline-install.XXXXXX)
trap 'rm -rf "$work"' EXIT
curl -fsSL --retry 3 https://nodejs.org/dist/v{NODE_VERSION}/node-v{NODE_VERSION}-linux-x64.tar.gz -o "$work/node.tgz"
echo '{NODE_SHA256}  '"$work/node.tgz" | sha256sum -c -
curl -fsSL --retry 3 https://github.com/rtk-ai/rtk/releases/download/v{RTK_VERSION}/rtk-x86_64-unknown-linux-musl.tar.gz -o "$work/rtk.tgz"
echo '{RTK_SHA256}  '"$work/rtk.tgz" | sha256sum -c -
curl -fsSL --retry 3 https://registry.npmjs.org/context-mode/-/context-mode-{CONTEXT_MODE_VERSION}.tgz -o "$work/cm.tgz"
echo '{CM_SHA256}  '"$work/cm.tgz" | sha256sum -c -
tar -xzf "$work/node.tgz" -C "$work"
tar -xzf "$work/rtk.tgz" -C "$work"
rm -rf {ROOT}/node {ROOT}/cm
mv "$work/node-v{NODE_VERSION}-linux-x64" {ROOT}/node
install -m 755 "$work/rtk" {ROOT}/bin/rtk
PATH={ROOT}/node/bin:$PATH npm install --prefix {ROOT}/cm --no-audit --no-fund "$work/cm.tgz"
chmod -R a+rX {ROOT}
{ROOT}/bin/rtk --version
{ROOT}/node/bin/node --version
"""


def session_env(harness, home):
    _check(harness, home)
    # The caller should append its container's original PATH, not the host PATH.
    return [
        f"PATH={ROOT}/bin:{ROOT}/node/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin",
        f"XDG_DATA_HOME={home}/data",
        f"XDG_CONFIG_HOME={home}/config",
        f"CONTEXT_MODE_DATA_DIR={home}/context-mode",
        f"{'CLAUDE_CONFIG_DIR' if harness == 'claude-code' else 'CODEX_HOME'}={home}",
    ]


def claude_mcp_args(home):
    _check("claude-code", home)
    return ["--mcp-config", home + "/sdd-mcp.json"]


def session_setup_script(harness, home):
    _check(harness, home)
    h = shlex.quote(home)
    if harness == "codex":
        trust = r"""import hashlib, json, pathlib, sys, tomllib
home = pathlib.Path(sys.argv[1]); config = home / 'config.toml'
doc = json.loads((home / 'hooks.json').read_text())
text = config.read_text() if config.exists() else ''
parsed = tomllib.loads(text)
for i, group in enumerate(doc['hooks'].get('PreToolUse', [])):
    for j, hook in enumerate(group['hooks']):
        if hook.get('command') != 'rtk hook codex': continue
        # Codex hashes the normalised hook: async and its default 600 s timeout included.
        identity = {'event_name': 'pre_tool_use', 'hooks': [{'timeout': 600, **hook, 'async': False}]}
        if 'matcher' in group: identity['matcher'] = group['matcher']
        digest = 'sha256:' + hashlib.sha256(json.dumps(identity, sort_keys=True, separators=(',', ':'), ensure_ascii=False).encode()).hexdigest()
        key = str((home / 'hooks.json').resolve()) + f':pre_tool_use:{i}:{j}'
        old = parsed.get('hooks', {}).get('state', {}).get(key)
        if old is not None:
            if old.get('trusted_hash') != digest: raise ValueError('conflicting RTK trust entry')
            continue
        text += '\n[hooks.state.' + json.dumps(key) + ']\ntrusted_hash = ' + json.dumps(digest) + '\n'
        parsed = tomllib.loads(text)
config.write_text(text)
"""
        return f"""set -eu
mkdir -p {h}/data {h}/config {h}/context-mode
rtk init -g --codex
{ROOT}/node/bin/node {CM}/cli.mjs setup --yes --agents codex
python3 - {h} <<'SDD_PY'
{trust}SDD_PY
"""
    # Python merges existing settings without overriding unrelated hooks or credentials.
    code = r"""import json, pathlib, sys
home = pathlib.Path(sys.argv[1]); package = pathlib.Path(sys.argv[2])
home.mkdir(parents=True, exist_ok=True)
settings = home / 'settings.json'
data = json.loads(settings.read_text()) if settings.exists() else {}
hooks = data.setdefault('hooks', {})
rtk = {'matcher': 'Bash', 'hooks': [{'type': 'command', 'command': 'rtk hook claude'}]}
if rtk not in hooks.setdefault('PreToolUse', []): hooks['PreToolUse'].append(rtk)
source = json.loads((package / 'hooks/claude-code.json').read_text())['hooks']
for event, entries in source.items():
    for entry in entries:
        # Direct --mcp-config servers are named mcp__context-mode__, not plugin names.
        if 'matcher' in entry:
            entry['matcher'] = entry['matcher'].replace('mcp__plugin_context-mode_context-mode__ctx_.*', 'mcp__plugin_context-mode_context-mode__ctx_.*|mcp__context-mode__ctx_.*')
        for hook in entry['hooks']:
            hook['command'] = hook['command'].replace('${CLAUDE_PLUGIN_ROOT}', str(package))
        if entry not in hooks.setdefault(event, []): hooks[event].append(entry)
settings.write_text(json.dumps(data, indent=2) + '\n')
mcp = {'mcpServers': {'context-mode': {'type': 'stdio', 'command': '/opt/sdd-baseline/node/bin/node', 'args': [str(package / 'server.mjs'), '--agent', 'claude-code']}}}
(home / 'sdd-mcp.json').write_text(json.dumps(mcp, indent=2) + '\n')
"""
    return f"set -eu\nmkdir -p {h}/data {h}/config {h}/context-mode\npython3 - {h} {shlex.quote(CM)} <<'SDD_PY'\n{code}SDD_PY\n"


def probe_script(harness, home):
    _check(harness, home)
    code = r"""import json, pathlib, sqlite3, sys
home = pathlib.Path(sys.argv[1])
def count(path, query):
    if not path.exists(): return 0
    db = sqlite3.connect('file:' + str(path) + '?mode=ro', uri=True)
    try: return db.execute(query).fetchone()[0]
    finally: db.close()
rtk = count(home / 'data/rtk/history.db', 'select count(*) from commands')
cm = sum(count(p, "select count(*) from events where tool is not null and kind <> 'cost' and tool <> 'ctx_stats'") for p in (home / 'context-mode/projects').glob('*/context.db'))
print(json.dumps({'rtk': {'active': rtk > 0, 'commands': rtk}, 'context_mode': {'active': cm > 0, 'calls': cm}}))
"""
    return f"python3 - {shlex.quote(home)} <<'SDD_PY'\n{code}SDD_PY\n"


def parse_probe(stdout):
    try:
        data = json.loads(stdout.strip())
        for name, count in (("rtk", "commands"), ("context_mode", "calls")):
            obj = data[name]
            if (
                type(obj["active"]) is not bool
                or type(obj[count]) is not int
                or obj[count] < 0
                or obj["active"] != (obj[count] > 0)
            ):
                return None
        return data
    except (ValueError, KeyError, TypeError, AttributeError):
        return None
