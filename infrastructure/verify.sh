#!/usr/bin/env bash
set -euo pipefail
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
sha256sum -c SHA256SUMS
tar -xzf summit-linux.tar.gz -C "$dir"
cd "$dir/summit"
test -x summit-window
test -s dist/platform.js
python3 -m unittest -q
bash check-install.sh
