#!/usr/bin/env bash
set -euo pipefail

# Launch any MyBlood demo cleanly (auto-wraps GUI binaries in nix-shell when needed).
# Usage:
#   ./scripts/run-demo.sh [studio|music|gallery|pulse|hybrid|cli]

TARGET="${1:-studio}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

run_gui() {
  local bin="$1"
  if [[ ! -x "$bin" ]]; then
    echo "error: binary not found or not executable: $bin" >&2
    exit 1
  fi
  if [[ -n "${MYBLOOD_NIX_WGPU_LIB:-}" ]]; then
    exec "$bin"
  elif command -v nix-shell >/dev/null 2>&1 && [[ -f "$ROOT/shell.nix" ]]; then
    exec nix-shell "$ROOT/shell.nix" --run "$bin"
  else
    exec "$bin"
  fi
}

case "$TARGET" in
  studio)  run_gui "./bin/demo-studio-app" ;;
  music)   run_gui "./bin/demo-music-app" ;;
  gallery) run_gui "./bin/demo-gallery-app" ;;
  pulse)   run_gui "./bin/demo-gui-app" ;;
  hybrid)
    if [[ -x "./bin/demo-hybrid-app" ]]; then
      exec ./bin/demo-hybrid-app
    else
      exec blood run demo_hybrid.main
    fi
    ;;
  cli)     exec ./bin/myblood-app ;;
  *)
    echo "usage: $0 [studio|music|gallery|pulse|hybrid|cli]" >&2
    exit 2
    ;;
esac
