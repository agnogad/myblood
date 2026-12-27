This is a Blood workspace (`workspace.blood` lists member packages).
Run `blood guide` for syntax/laws, `blood guide std` for typed stdlib signatures, and `blood guide list` for all topics.
Run `blood check` and `blood test` after edits (both auto-sync disk).
After changing any public Blood API, run `node scripts/gen-docs.mjs` to regenerate
`api.json`, `llms.txt` and `llms-full.txt` from source; do not hand-edit those artifacts.
Documentation counts must match the generated output (currently 133 modules, 1801 public
functions, 424 tests). The static showcase is assembled with `./scripts/assemble-site.sh _site`
(landing `/`, Live Lab `/demo/`, Component Atlas `/atlas/`, generated docs at the site root).
