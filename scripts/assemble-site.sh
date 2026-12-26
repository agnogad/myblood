#!/usr/bin/env bash
set -euo pipefail

# Assemble the static GitHub Pages site into ./_site (or a custom output dir).
#
# Layout:
#   _site/            -> web/landing/  (manifesto)
#   _site/demo/       -> web/demo/     (Live Lab; links back via ../)
#   _site/assets/     -> assets/       (README visuals)
#
# Usage: ./scripts/assemble-site.sh [output_dir]

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="${1:-$ROOT/_site}"

case "$OUT" in
  /*) ;;
  *) OUT="$ROOT/$OUT" ;;
esac

if [[ "$OUT" == "/" || "$OUT" == "$ROOT" || "$OUT" == "$ROOT/" ]]; then
  echo "refusing to assemble into $OUT" >&2
  exit 2
fi

rm -rf "$OUT"
mkdir -p "$OUT/demo" "$OUT/assets"

# Landing page is the site root; fonts, tokens and icons live beside index.html.
cp -R "$ROOT/web/landing/." "$OUT/"

# Live Lab is a self-contained page one level down, reusing the landing fonts
# and favicon via ../fonts.css and ../favicon.svg.
cp -R "$ROOT/web/demo/." "$OUT/demo/"

if [[ -d "$ROOT/assets" ]]; then
  cp -R "$ROOT/assets/." "$OUT/assets/"
fi

# Keep GitHub Pages from running Jekyll over the static output.
touch "$OUT/.nojekyll"

# Fail fast if a required entry point or shared asset is missing.
for f in index.html styles.css app.js demo/index.html demo/app.js demo/lab.css \
         fonts.css favicon.svg fonts/instrument-serif-400-normal.woff2; do
  if [[ ! -f "$OUT/$f" ]]; then
    echo "assemble-site: missing $f in $OUT" >&2
    exit 1
  fi
done

echo "Assembled Pages site in $OUT"
