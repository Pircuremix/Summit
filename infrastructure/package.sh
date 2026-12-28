#!/usr/bin/env bash
# Only build from the current tracked tree and same-run validated artifacts.
set -euo pipefail
build=$(mktemp -d)
trap 'rm -rf "$build"' EXIT
git archive --prefix=summit/ HEAD | tar -x -C "$build"
install -Dm644 dist/platform.js "$build/summit/dist/platform.js"
install -Dm755 native/summit-window "$build/summit/summit-window"
tar --sort=name --owner=0 --group=0 --numeric-owner --mtime="@$(git show -s --format=%ct HEAD)" -C "$build" -czf summit-linux.tar.gz summit
test "$(stat -c%s summit-linux.tar.gz)" -lt 8000000
sha256sum summit-linux.tar.gz > SHA256SUMS
