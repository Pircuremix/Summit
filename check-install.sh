#!/bin/bash
set -euo pipefail
home=$(mktemp -d)
trap 'rm -rf "$home"' EXIT
export HOME="$home" SUMMIT_OFFLINE=1 XDG_DATA_HOME="$home/data"
sh install.sh
test -f "$HOME/.local/share/applications/summit.desktop"
test -x "$HOME/.local/bin/summit"
grep -Fx "Icon=$HOME/.local/opt/summit/summit.svg" "$HOME/.local/share/applications/summit.desktop"
cmp summit.svg "$HOME/.local/opt/summit/summit.svg"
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
            assert len(json.load(r)['bank'])==1400
    finally:
        p.terminate()
PY
