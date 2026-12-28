#!/usr/bin/env bash
set -euo pipefail
tmp=$(mktemp -d)
export WEBKIT_DISABLE_DMABUF_RENDERER=1 LIBGL_ALWAYS_SOFTWARE=1
export SUMMIT_HOME="$tmp" SUMMIT_OFFLINE=1 SUMMIT_SYNC='' XDG_CONFIG_HOME="$tmp/config" XDG_CACHE_HOME="$tmp/cache"
python3 summit.py --no-browser >"$tmp/launch" &
service=$!
window=''
cleanup() {
  kill "$service" 2>/dev/null || true
  if [[ -n "$window" ]]; then kill "$window" 2>/dev/null || true; fi
  rm -rf "$tmp"
}
trap cleanup EXIT
for i in {1..50}; do [[ -s "$tmp/launch" ]] && break; sleep .1; done
apps/desktop/target/release/summit-window "$(head -1 "$tmp/launch")" &
window=$!
for i in {1..40}; do
  kill -0 "$window"
  if xdotool search --onlyvisible --pid "$window" > /dev/null; then
    sleep 3
    kill -0 "$window"
    echo "Native window visible on virtual Linux display"
    exit 0
  fi
  sleep .5
done
xwininfo -root -tree | head -20
exit 1
