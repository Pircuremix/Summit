#!/bin/bash
set -euo pipefail
home=$(mktemp -d)
trap 'rm -rf "$home"' EXIT
export HOME="$home" SUMMIT_OFFLINE=1 XDG_DATA_HOME="$home/data"
unset SUMMIT_HOME SUMMIT_SYNC SUMMIT_PROFILE SUMMIT_COURSE SUMMIT_AGE_KEY SUMMIT_AGE_RECIPIENTS PYTHONPATH
sh install.sh
test -f "$HOME/.local/share/applications/summit.desktop"
test -x "$HOME/.local/bin/summit"
grep -Fx "Icon=$HOME/.local/opt/summit/summit.svg" "$HOME/.local/share/applications/summit.desktop"
cmp summit.svg "$HOME/.local/opt/summit/summit.svg"
cmp item_design.py "$HOME/.local/opt/summit/item_design.py"
cmp ui/actions.mjs "$HOME/.local/opt/summit/ui/actions.mjs"
python3 - <<'PY'
import subprocess,os,json,urllib.request
with subprocess.Popen([os.path.expanduser('~/.local/bin/summit'),'--no-browser'],stdout=subprocess.PIPE,text=True) as p:
    try:
        address=p.stdout.readline().strip()
        assert address.startswith('http://127.0.0.1:')
        with urllib.request.urlopen(address+'summit.svg',timeout=5) as icon:
            assert icon.headers.get_content_type() == 'image/svg+xml'
            assert icon.read() == open('summit.svg','rb').read()
        with urllib.request.urlopen(address+'data',timeout=5) as r:
            bank = json.load(r)['bank']
            assert len(bank)==1400 and bank['3.10']['form']=='action'
        with urllib.request.urlopen(address+'ui/actions.mjs',timeout=5) as r:
            assert r.read() == open('ui/actions.mjs','rb').read()
    finally:
        p.terminate()
PY
