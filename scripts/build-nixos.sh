#!/usr/bin/env bash
set -euo pipefail

# Build a native MyBlood GUI binary on NixOS via `blood build --emit ir` + clang.
# Works around blood 0.0.20 rejecting NixOS clang-wrapper resource-root symlinks
# without modifying blood itself or bypassing any workspace check.
#
# Usage:
#   nix-shell --run "./scripts/build-nixos.sh demo_music.main -o ./bin/demo-music-app"
#   nix-shell --run "./scripts/build-nixos.sh demo.main -o ./bin/demo-gui-app"

if [[ $# -lt 1 ]]; then
  echo "usage: $0 <entry> [-o OUT]" >&2
  exit 2
fi

ENTRY="$1"
shift
OUT="./bin/myblood-gui"
while [[ $# -gt 0 ]]; do
  case "$1" in
    -o)
      if [[ $# -lt 2 ]]; then
        echo "error: -o requires an output path" >&2
        exit 2
      fi
      OUT="$2"
      shift 2
      ;;
    *)
      echo "unknown argument: $1" >&2
      exit 2
      ;;
  esac
done

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

SAFE_NAME="$(echo "$ENTRY" | tr './:' '___')"
BUILD_DIR="$ROOT/.build/$SAFE_NAME"
IR_DIR="$BUILD_DIR/ir"
OBJ_DIR="$BUILD_DIR/obj"

rm -rf "$BUILD_DIR"
mkdir -p "$OBJ_DIR"

echo "==> [1/4] Emitting LLVM IR via blood for $ENTRY"
blood build "$ENTRY" --emit ir -o "$IR_DIR"

NATIVE_DIR="$(find "$IR_DIR/native" -mindepth 1 -maxdepth 1 -type d | head -n 1 || true)"
if [[ -z "$NATIVE_DIR" ]]; then
  echo "error: no native directory emitted under $IR_DIR/native" >&2
  exit 1
fi

CFLAGS=(-std=c23 -O2 -I "$NATIVE_DIR" -I "$NATIVE_DIR/linux" -I "$NATIVE_DIR/linux/third_party" -I "$NATIVE_DIR/mac")
LDFLAGS=(-lm -lpthread -ldl)

PKGS=(wayland-client xkbcommon xcb xcb-randr harfbuzz fontconfig freetype2 dbus-1)
FOUND_PKGS=()
for p in "${PKGS[@]}"; do
  if pkg-config --exists "$p"; then
    FOUND_PKGS+=("$p")
    # shellcheck disable=SC2207
    CFLAGS+=($(pkg-config --cflags "$p"))
    # shellcheck disable=SC2207
    LDFLAGS+=($(pkg-config --libs "$p"))
  fi
done

if [[ -n "${MYBLOOD_NIX_WGPU_INCLUDE:-}" && -d "$MYBLOOD_NIX_WGPU_INCLUDE" ]]; then
  CFLAGS+=(-I "$MYBLOOD_NIX_WGPU_INCLUDE")
fi
if [[ -n "${MYBLOOD_NIX_WGPU_LIB:-}" && -d "$MYBLOOD_NIX_WGPU_LIB" ]]; then
  LDFLAGS+=(-L "$MYBLOOD_NIX_WGPU_LIB" -Wl,-rpath,"$MYBLOOD_NIX_WGPU_LIB" -lwgpu_native)
elif pkg-config --exists wgpu_native; then
  # shellcheck disable=SC2207
  CFLAGS+=($(pkg-config --cflags wgpu_native))
  # shellcheck disable=SC2207
  LDFLAGS+=($(pkg-config --libs wgpu_native))
fi

if [[ ${#FOUND_PKGS[@]} -gt 0 ]]; then
  echo "==> [2/4] Compiling Linux ui C sources (with: ${FOUND_PKGS[*]})"
else
  echo "==> [2/4] Compiling Linux ui C sources (headless; enter nix-shell for Wayland/X11 + wgpu)"
fi

for src in shell_linux.c wgpu_linux.c text_linux.c a11y_linux.c protocols_linux.c; do
  clang "${CFLAGS[@]}" -Wno-unused-command-line-argument -c "$NATIVE_DIR/linux/$src" -o "$OBJ_DIR/${src%.c}.o"
done

WEBVIEW_SHIM="$ROOT/pkg/myblood/native/webview_linux.c"
if [[ -f "$WEBVIEW_SHIM" ]]; then
  WV_CFLAGS=(-O2 -I "$ROOT/pkg/myblood/native")
  if pkg-config --exists webkit2gtk-4.1 gtk+-3.0; then
    echo "==> [2b/4] Compiling MyBlood WebView shim (with webkit2gtk-4.1 + gtk+-3.0)"
    # shellcheck disable=SC2207
    WV_CFLAGS+=($(pkg-config --cflags webkit2gtk-4.1 gtk+-3.0))
    # shellcheck disable=SC2207
    LDFLAGS+=($(pkg-config --libs webkit2gtk-4.1 gtk+-3.0))
  else
    echo "==> [2b/4] Compiling MyBlood WebView shim (stub; install webkit2gtk-4.1 + gtk+-3.0 to enable native WebView)"
  fi
  clang "${WV_CFLAGS[@]}" -Wno-unused-command-line-argument -c "$WEBVIEW_SHIM" -o "$OBJ_DIR/myblood_webview_linux.o"
fi

echo "==> [3/4] Compiling LLVM IR shards"
shopt -s nullglob
for ir in "$IR_DIR"/*.ll; do
  base="$(basename "$ir" .ll)"
  clang -O2 -Wno-override-module -Wno-unused-command-line-argument -c "$ir" -o "$OBJ_DIR/$base.o"
done
shopt -u nullglob

echo "==> [4/4] Linking $OUT"
mkdir -p "$(dirname "$OUT")"
clang "$OBJ_DIR"/*.o "${LDFLAGS[@]}" -o "$OUT"
echo "ok: built $OUT"
echo "run: nix-shell --run \"$OUT\""
