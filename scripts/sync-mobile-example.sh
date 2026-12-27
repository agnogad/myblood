#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SRC_DIR="$ROOT/pkg/myblood-mobile"
DST_DIR="$ROOT/examples/mobile/src/myblood_mobile"
FILES=(tokens.blood styles.blood widgets.blood)
HEADER="// Generated from pkg/myblood-mobile via scripts/sync-mobile-example.sh — do not edit directly."

MODE="sync"
if [[ "${1:-}" == "--check" ]]; then
    MODE="check"
elif [[ -n "${1:-}" ]]; then
    echo "Usage: $0 [--check]" >&2
    exit 2
fi

mkdir -p "$DST_DIR"

render_file() {
    local src="$1"
    printf '%s\n\n' "$HEADER"
    sed '1s/^namespace myblood\.mobile$/namespace app.mobile/' "$src"
}

if [[ "$MODE" == "check" ]]; then
    failed=0
    for f in "${FILES[@]}"; do
        if [[ ! -f "$DST_DIR/$f" ]]; then
            echo "missing synced file: examples/mobile/src/myblood_mobile/$f" >&2
            failed=1
            continue
        fi
        if ! diff -u <(render_file "$SRC_DIR/$f") "$DST_DIR/$f" >/dev/null; then
            echo "drift detected: examples/mobile/src/myblood_mobile/$f (run ./scripts/sync-mobile-example.sh)" >&2
            failed=1
        fi
    done
    if [[ "$failed" -ne 0 ]]; then
        exit 1
    fi
    echo "ok: mobile adapter files in sync (${#FILES[@]} files)"
    exit 0
fi

for f in "${FILES[@]}"; do
    render_file "$SRC_DIR/$f" > "$DST_DIR/$f"
done
echo "synced ${#FILES[@]} files from pkg/myblood-mobile -> examples/mobile/src/myblood_mobile"
