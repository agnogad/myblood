#!/usr/bin/env node
// Generate the agent-facing docs (llms.txt, llms-full.txt, api.json) from
// the actual Blood sources in pkg/myblood. No dependencies; run after
// adding public APIs:  node scripts/gen-docs.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PKG = join(ROOT, 'pkg', 'myblood');
const libSource = readFileSync(join(PKG, 'lib.blood'), 'utf8');
const versionMatch = libSource.match(/pub const VERSION: str = "([^"]+)"/);
if (!versionMatch) throw new Error('could not read VERSION from pkg/myblood/lib.blood');
const VERSION = versionMatch[1];
const BLOOD = '0.0.20';
const SITE = 'https://agnogad.github.io/myblood';
const REPO = 'https://github.com/agnogad/myblood';
const FEATURED = ['date', 'picker', 'color_picker', 'number_field', 'color'];

const squash = (s) => s.replace(/\s+/g, ' ').trim();

function parseModule(file, source) {
  const lines = source.split('\n');
  const functions = [];
  const structs = [];
  const enums = [];
  const constants = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    if (trimmed.startsWith('pub fn ')) {
      let sig = trimmed;
      let j = i;
      while (!sig.includes('{') && j + 1 < lines.length) {
        j++;
        sig += ' ' + lines[j].trim();
      }
      sig = sig.slice(0, sig.indexOf('{') >= 0 ? sig.indexOf('{') : sig.length);
      sig = squash(sig).replace(/\s*\{\s*$/, '');
      const m = sig.match(/^pub fn\s+([A-Za-z0-9_.]+)/);
      if (m) functions.push({ name: m[1], signature: sig, line: i + 1 });
      i = j;
      continue;
    }
    let m = trimmed.match(/^pub const\s+([A-Za-z0-9_]+)/);
    if (m) {
      constants.push({ name: m[1], line: i + 1 });
      continue;
    }
    m = trimmed.match(/^pub struct\s+([A-Za-z0-9_]+)/);
    if (m) {
      structs.push({ name: m[1], line: i + 1 });
      continue;
    }
    m = trimmed.match(/^pub enum\s+([A-Za-z0-9_]+)/);
    if (m) {
      enums.push({ name: m[1], line: i + 1 });
      continue;
    }
  }
  return {
    name: basename(file, '.blood'),
    path: `pkg/myblood/${file}`,
    functions,
    structs,
    enums,
    constants,
  };
}

const files = readdirSync(PKG).filter((f) => f.endsWith('.blood'));
const testFiles = files.filter((f) => f.endsWith('_tests.blood'));
const moduleFiles = files.filter((f) => !f.endsWith('_tests.blood'));

let testCount = 0;
const testsByFile = {};
for (const f of files) {
  const src = readFileSync(join(PKG, f), 'utf8');
  const n = (src.match(/^test\s+"/gm) || []).length;
  if (n > 0) testsByFile[f] = n;
  testCount += n;
}

const modules = moduleFiles
  .map((f) => parseModule(f, readFileSync(join(PKG, f), 'utf8')))
  .sort((a, b) => a.name.localeCompare(b.name));

const counts = {
  modules: modules.length,
  sourceFiles: files.length,
  testFiles: testFiles.length,
  publicFunctions: modules.reduce((n, m) => n + m.functions.length, 0),
  structs: modules.reduce((n, m) => n + m.structs.length, 0),
  enums: modules.reduce((n, m) => n + m.enums.length, 0),
  constants: modules.reduce((n, m) => n + m.constants.length, 0),
  tests: testCount,
};

const api = {
  package: 'myblood',
  version: VERSION,
  blood: BLOOD,
  description:
    'Multi-design-system desktop & WebGPU UI framework in pure Blood: 5 design systems × dark/light, ds_*/m3_*/draw_* widgets, state machines, charts, and web tooling.',
  generatedBy: 'scripts/gen-docs.mjs',
  counts,
  featured: FEATURED,
  modules,
  testsByFile,
};
writeFileSync(join(ROOT, 'api.json'), JSON.stringify(api, null, 2) + '\n');

const byName = new Map(modules.map((m) => [m.name, m]));
const sigLines = (m, pred = () => true) =>
  m.functions.filter(pred).map((fn) => `- \`${fn.signature}\``).join('\n');

function fullModule(m) {
  const out = [`### \`${m.path}\` (${m.functions.length} functions)`];
  if (m.structs.length) out.push(`Structs: ${m.structs.map((s) => `\`${s.name}\``).join(', ')}`);
  if (m.enums.length) out.push(`Enums: ${m.enums.map((s) => `\`${s.name}\``).join(', ')}`);
  if (m.constants.length) out.push(`Constants: ${m.constants.map((s) => `\`${s.name}\``).join(', ')}`);
  if (m.functions.length) out.push(m.functions.map((fn) => `- \`${fn.signature}\``).join('\n'));
  return out.join('\n');
}

const moduleIndex = modules
  .map(
    (m) =>
      `- \`${m.name}\` — ${m.functions.length} fn${m.functions.length === 1 ? '' : 's'}${m.structs.length ? `, ${m.structs.length} struct${m.structs.length === 1 ? '' : 's'}` : ''} — \`${m.path}\``,
  )
  .join('\n');

const featuredSections = FEATURED.map((name) => byName.get(name))
  .filter(Boolean)
  .map(fullModule)
  .join('\n\n');

const llms = `# MyBlood

> MyBlood is a multi-design-system desktop & WebGPU UI framework written in pure Blood (${BLOOD}). Write a view once, then switch the whole app live across Material 3, Liquid Glass, Fluent, Monochrome and Brutalist in dark and light mode — with headless state machines, canvas charts, typed IPC bridges and a browser showcase.

Version ${VERSION} · ${counts.modules} modules · ${counts.publicFunctions} public functions · ${counts.tests} tests · ${counts.structs} structs · ${counts.enums} enums

## Links

- [Manifesto](${SITE}/): design systems, circulation identity, interactive specimens
- [Live Lab](${SITE}/demo/): WebGPU/WGSL domain-warped fluid with Canvas 2D fallback
- [Component Atlas](${SITE}/atlas/): every control across 5 systems × 2 modes, live Calendar, Picker, Color Studio and Number Field workbenches
- [Full API catalog](${SITE}/api.json): machine-readable list of every module and public signature
- [Full agent reference](${SITE}/llms-full.txt): every public signature in the package
- [Source](${REPO})

## Quick start

Scaffold a runnable app (add \`--ds\` for the multi-design-system starter):

\`\`\`bash
./scripts/new-app.sh --ds my_app "My App"
blood check
blood test pkg/myblood --engine vm
\`\`\`

\`\`\`blood
namespace hello

@derive(Copy, Eq)
pub enum Msg { Cycle Toggle }

pub struct State {
    ds: myblood.DesignStyle = .Glass
    on: bool = true
}

fn draw(s: hello.State, mut v: ui.View<hello.Msg>) {
    let dt = myblood.DesignTokens.for_style(s.ds)
    v.col("root", ui.Box { style: v.style(myblood.ds_root_style(dt)), w: .Fill, h: .Fill, align: .Center, justify: .Center }) { mut v =>
        myblood.ds_switch(mut v, "sw", "Notifications", s.on, dt, .Toggle)
        myblood.ds_button(mut v, "go", s.ds.label(), true, dt, .Cycle)
    }
}
\`\`\`

## Design systems & themes

- Five live styles: \`.Material3\`, \`.Glass\`, \`.Fluent\`, \`.Monochrome\`, \`.Brutalist\` — \`DesignStyle.label/next/prev/to_id/from_id\`.
- Tokens: \`DesignTokens.for_style(ds)\` / \`for_style_mode(ds, dark)\` (second argument is a bool, \`true\` = dark); persistence via \`AppPrefs\`, \`ThemePresetJson\`, \`save_prefs_file\`, \`save_theme_file\`.
- Material 3 schemes: \`M3Preset\` (CrimsonDark, VenousDark, PlasmaDark, RoseLight, Environment dark/light presets) in \`m3.blood\`.
- Accessibility: \`contrast_ratio\`, \`meets_wcag_aa\`, \`meets_wcag_aaa\`, plus a11y state helpers.

## Featured modules (new in ${VERSION})

${featuredSections}

## Module index

${moduleIndex}

## Agent rules

- Blood ${BLOOD} syntax: \`let\` is mutable by default (no \`let mut\`), use \`.len()\`, pattern matching with \`if x is .Some(v)\` or \`match\`, failures through \`fails / ? / ?? / try-catch\`, attributes use \`@derive(...)\`.
- \`std.time\` is not available in the ${BLOOD} toolchain: use \`date.blood\` (\`CivilDate\`, \`CivilTime\`, \`MonthGrid\`, \`CalendarState\`, \`DateRange\`, \`RangePickerState\`) for calendar math.
- After changing Blood files run \`blood check\` and \`blood test pkg/myblood --engine vm\`.
- After changing public APIs run \`node scripts/gen-docs.mjs\` to refresh \`api.json\`, \`llms.txt\` and \`llms-full.txt\`.
`;

writeFileSync(join(ROOT, 'llms.txt'), llms);

const llmsFull = `# MyBlood — full API reference

Generated from pkg/myblood by scripts/gen-docs.mjs. Version ${VERSION}, Blood ${BLOOD}.
${counts.modules} modules · ${counts.publicFunctions} public functions · ${counts.tests} tests.
See llms.txt for quick start, design-system guidance and agent rules.

${modules.map(fullModule).join('\n\n')}
`;
writeFileSync(join(ROOT, 'llms-full.txt'), llmsFull);

console.log(
  `gen-docs: ${counts.modules} modules, ${counts.publicFunctions} public fns, ${counts.tests} tests -> api.json, llms.txt (${llms.length} bytes), llms-full.txt (${llmsFull.length} bytes)`,
);
