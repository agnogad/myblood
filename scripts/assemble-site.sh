#!/usr/bin/env bash
set -euo pipefail

# Assemble the static GitHub Pages site into ./_site (or a custom output dir).
#
# Layout:
#   _site/            -> web/landing/  (landing page)
#   _site/demo/       -> web/demo/     (Live Lab; links back via ../)
#   _site/atlas/      -> web/atlas/    (Component Atlas; links back via ../)
#   _site/assets/     -> assets/       (README visuals)
#   _site/api.json    -> api.json      (generated API catalog)
#   _site/llms.txt    -> llms.txt      (generated agent guide)
#   _site/llms-full.txt -> llms-full.txt (generated full API reference)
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
mkdir -p "$OUT/demo" "$OUT/atlas" "$OUT/launcher" "$OUT/assets"

# Landing page is the site root; fonts, tokens and icons live beside index.html.
cp -R "$ROOT/web/landing/." "$OUT/"

# Live Lab is a self-contained page one level down, reusing the landing fonts
# and favicon via ../fonts.css and ../favicon.svg.
cp -R "$ROOT/web/demo/." "$OUT/demo/"

# Component Atlas is a self-contained page one level down, reusing the landing
# fonts, styles and favicon via ../ paths.
cp -R "$ROOT/web/atlas/." "$OUT/atlas/"

# Crimson Launcher specimen lives at _site/launcher/
cp -R "$ROOT/web/launcher/." "$OUT/launcher/"

# Generated agent/API artifacts sit beside the atlas so ../api.json resolves.
cp "$ROOT/api.json" "$ROOT/llms.txt" "$ROOT/llms-full.txt" "$OUT/"

if [[ -d "$ROOT/assets" ]]; then
  cp -R "$ROOT/assets/." "$OUT/assets/"
fi

# Keep GitHub Pages from running Jekyll over the static output.
touch "$OUT/.nojekyll"

# Fail fast if a required entry point or shared asset is missing.
for f in index.html styles.css app.js demo/index.html demo/app.js demo/lab.css \
         atlas/index.html atlas/atlas.css atlas/atlas.js \
         launcher/index.html launcher/launcher.css launcher/launcher.js \
         api.json llms.txt llms-full.txt \
         fonts.css favicon.svg fonts/instrument-serif-400-normal.woff2; do
  if [[ ! -f "$OUT/$f" ]]; then
    echo "assemble-site: missing $f in $OUT" >&2
    exit 1
  fi
done

echo "Assembled Pages site in $OUT"
