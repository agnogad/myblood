<p align="center">
  <img src="assets/banner.jpg" alt="MyBlood — Write it once. Watch it circulate. Landing page hero" width="920" />
</p>

<h1 align="center">MyBlood</h1>

<p align="center">
  <strong>A multi-design-system desktop &amp; WebGPU UI framework written in pure <a href="https://github.com/anomalyco/blood">Blood</a>.</strong><br />
  Write your view once — switch the entire window live across 5 design systems in Dark &amp; Light mode.<br />
  <a href="https://agnogad.github.io/myblood/"><strong>Manifesto →</strong></a> ·
  <a href="https://agnogad.github.io/myblood/demo/"><strong>Live Lab →</strong></a> ·
  <a href="https://agnogad.github.io/myblood/atlas/"><strong>Component Atlas →</strong></a> ·
  <a href="#quick-start"><strong>Quick Start</strong></a> ·
  <a href="#design-systems"><strong>Design Systems</strong></a> ·
  <a href="#workspace-demos"><strong>Demos</strong></a> ·
  <a href="#architecture--modules-pkgmyblood"><strong>Architecture</strong></a> ·
  <a href="#hard-invariants"><strong>Invariants</strong></a> ·
  <a href="#test-suite"><strong>Tests</strong></a> ·
  <a href="#project-layout"><strong>Layout</strong></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-2.3.0-c8102e?style=flat-square" alt="Version 2.3.0" />
  <img src="https://img.shields.io/badge/blood-0.0.20-160a0e?style=flat-square" alt="Blood 0.0.20" />
  <img src="https://img.shields.io/badge/design%20systems-5%20%C3%97%202%20modes-c8102e?style=flat-square" alt="5 Design Systems x 2 Modes" />
  <img src="https://img.shields.io/badge/modules-142-160a0e?style=flat-square" alt="142 Modules" />
  <img src="https://img.shields.io/badge/tests-481%2F481%20passing-c8102e?style=flat-square" alt="481/481 Tests Passing" />
  <img src="https://img.shields.io/badge/public%20functions-1929-160a0e?style=flat-square" alt="1929 Public Functions" />
</p>

<p align="center">
  <a href="https://agnogad.github.io/myblood/"><strong>Open the Manifesto →</strong></a>
  &nbsp;·&nbsp;
  <a href="https://agnogad.github.io/myblood/demo/"><strong>Open the Live Lab →</strong></a>
  &nbsp;·&nbsp;
  <a href="https://agnogad.github.io/myblood/atlas/"><strong>Open the Component Atlas →</strong></a>
</p>

---

## Why MyBlood?

Inspired by **[mygo.run](https://mygo.run)**, MyBlood keeps getting started effortless while shipping the widgets, headless state machines, charts, persistence, accessibility helpers, and typed IPC client generation needed for real desktop apps:

| Without MyBlood | With MyBlood |
|---|---|
| Hardcoding colors and spacing into every screen | Style-agnostic `ds_*` widgets swap live across **5 design systems × 2 modes** |
| Rebuilding routers, undo stacks, toasts, and tables per app | Built-in `Router<R>`, `History<T>`, `ToastQueue`, `TableState`, `ModalStack`, `TabBarState`, `HotkeyMap` |
| Hand-writing JSON-RPC envelopes and TypeScript IPC clients | `Bridge` emits RPC envelopes and generates typed `invoke<T>` / `subscribe<T>` TS clients |
| Unchecked contrast, broken UTF-8 slices, unbounded logs | WCAG AA/AAA helpers, UTF-8-safe text/HTML escaping, capped/zero-cap-safe buffers |
| Starting every project from blank boilerplate | `./scripts/new-app.sh --ds my_app "My App"` scaffolds a runnable app in one command |

### How MyBlood Compares (vs GPUI, Rune, BloodUI & mygo)

| Capability | GPUI | Rune | BloodUI | mygo | **MyBlood** |
|---|---|---|---|---|---|
| 5 live design systems × Dark/Light (`ds_*`) | No | No | No | No | **Yes (Desktop + Mobile)** |
| Flexbox + CSS Grid (`LayoutTree`, Taffy tests) | Taffy | Custom | Partial | Gio | **Yes (`layout_engine.blood`)** |
| Retained subtree cache (`PaintKeep` / translate reuse) | Partial | Yes | 4-view | No | **Yes (`ViewCache`)** |
| Clipped z-order hit tree & marquee selection | Yes | Yes | Yes | Basic | **Yes (`HitTree`)** |
| Multi-line UTF-8 caret/word/soft-wrap editor + undo | Yes | Yes | No | Partial | **Yes (`TextEditorState`)** |
| Sub-stepped RK4 spring physics & collapsible split panes | Split panes | Yes | No | No | **Yes (`SpringPhysics`, `SplitPaneState`)** |
| Recursive IDE dock tree (tabs, drop zones, pane zoom) | App-level | No | No | No | **Yes (`DockTree`)** |
| Incremental multi-language syntax highlighter (5 skins) | App-level | No | No | No | **Yes (`tokenize_document`, `SyntaxTheme`)** |
| 2D virtualized 1M-row data grid with pinned columns | No | Grid bench | No | No | **Yes (`DataGridState`)** |
| Markdown block/inline parser + auto-TOC + syntax fences | No | No | No | No | **Yes (`parse_markdown`, `MdBlock`)** |
| Infinite 2D canvas & Bézier DAG node-graph engine | No | No | No | No | **Yes (`CanvasCamera`, `GraphCanvasState`)** |
| SWR `QueryCache` (stale-drop tokens) + debounce/throttle | No | No | No | No | **Yes (`QueryCache`, `DebounceState`)** |
| Generational entities + topological reactive signals | Entities | Signals | Entities | No | **Yes (`EntityPool`, `SignalGraph`)** |
| Native iOS & Android mobile target + one-cmd scaffold | No | No | No | No | **Yes (`myblood.mobile` + `--mobile`)** |
| Embedded WebView + typed TS JSON-RPC bridge | No | No | No | Yes | **Yes (`webview.blood` + `bridge.blood`)** |

---

## Web Showcase — *Circulation*

The public face of MyBlood is a hand-built static site with no web framework and no bundler: **Circulation**, a dark cinematic editorial identity in ink, bone and arterial crimson.

| Route | What lives there |
|---|---|
| [`/`](https://agnogad.github.io/myblood/) | **Manifesto** — WebGL arterial-flow hero with a live ECG HUD, scroll-driven chapters, a five-skin token theatre, four interactive browser specimens, live code tabs, and a WCAG contrast matrix computed in the browser from the same tokens. |
| [`/demo/`](https://agnogad.github.io/myblood/demo/) | **Live Lab** — a domain-warped fluid rendered with WGSL on WebGPU and an adaptive low-resolution Canvas 2D fallback. Four Material 3 tonal schemes (Crimson, Venous, Plasma, Rose), pointer stirring, pulse on click or `Space`, `P` to pause, `T` to cycle, `1`–`4` to pick a scheme, `I` for the token sheet. |
| [`/atlas/`](https://agnogad.github.io/myblood/atlas/) | **Component Atlas** — interactive specimens of every `ds_*` primitive across five design systems and two polarities, plus 16 live workbenches (Calendar, Picker, Color Studio, Number Field, BM25/VDOM, JSON Pointer & Regex, JSON Schema / SemVer / Cron, and CSV / TOML / Template Studio) whose transitions mirror the Blood state machines, a measured 10-skin WCAG contrast matrix and AA/AAA table, and an API explorer reading `api.json`. |
| [`/launcher/`](https://agnogad.github.io/myblood/launcher/) | **Crimson Launcher Specimen** — interactive Minecraft launcher UI rebuilt in MyBlood's Arterial Crimson & Venous Glass aesthetic with live `BloodPool` droplet physics, collapsible instance groups, frosted inspector, and matching native Blood app (`examples/blood_launcher/`). |
| [`/api.json`](https://agnogad.github.io/myblood/api.json) | **Generated API catalog** — machine-readable index of all 142 modules, 1929 public signatures, structs, enums and test counts, generated from source by `scripts/gen-docs.mjs`. |
| [`/llms.txt`](https://agnogad.github.io/myblood/llms.txt) · [`/llms-full.txt`](https://agnogad.github.io/myblood/llms-full.txt) | **Agent docs** — compact usage guide and full signature reference for coding agents, generated from the same source of truth. |

All three pages self-host Instrument Serif, Instrument Sans and JetBrains Mono, honour `prefers-reduced-motion`, and work from any static file server.

```bash
./scripts/assemble-site.sh _site                 # landing /, Live Lab /demo/, Atlas /atlas/, generated docs, visuals /assets/
python3 -m http.server 8080 --directory _site     # preview the exact GitHub Pages artifact
```

The [Deploy GitHub Pages](.github/workflows/pages.yml) workflow runs the same script on every push to `main` that touches `web/`, `pkg/myblood/`, the generated docs, `assets/`, or the script.

---

## Design Systems

<p align="center">
  <img src="assets/systems.jpg" alt="One tree. Five bodies. — the live token theatre switching five design systems" width="920" />
</p>
<p align="center"><em>The live token theatre from the landing page: one widget tree re-skinned across <strong>Material 3</strong>, <strong>Liquid Glass</strong>, <strong>Fluent</strong>, <strong>Monochrome</strong>, and <strong>Brutalist</strong>, with dark/light polarity and contrast readout.</em></p>

MyBlood gives you **two ways to build UI** sharing the exact same app shell, router, store, and IPC bridge:

- **Multi-Design-System Native UI (`ds_*`)** — Write your view once against style-agnostic widgets (`ds_button`, `ds_switch`, `ds_dialog`, `ds_command_palette`, `ds_table_row`, `draw_ds_*` charts) and cycle the entire window at runtime between `Material3`, `Glass`, `Fluent`, `Monochrome`, and `Brutalist` in both **Dark** and **Light** modes (10 built-in presets + `ThemePresetJson` custom skins).
- **Material 3 & Classic Native UI (`m3_*`)** — Reach directly for tonal Material 3 schemes (`CrimsonDark`, `VenousDark`, `PlasmaDark`, `RoseLight`, `OceanDark`, `ForestDark`, `PaperLight`) or classic MyBlood palettes with full color-role parity and vector canvas rendering.
- **Seed-to-WCAG Generator (`palette_gen.blood`)** — Pass any single brand `ui.Color` to `generate_tokens_from_seed(style, seed, dark)` to synthesize a full 11-stop `TonalRamp` and WCAG AA-verified `DesignTokens` for any of the 5 design systems.

---

## Why MyBlood (Capability Matrix)

Every row below is backed by zero-dependency, unit-tested Blood modules shipping in-tree (no external widget crates or JS bundlers required):

| Capability | MyBlood (`pkg/myblood` + `pkg/myblood-mobile`) | Typical Minimal GPU UI Kits (GPUI / Rune / BloodUI) |
|---|---|---|
| **Multi-Design-System Engine** | 5 complete design languages × Dark/Light + algorithmic seed-to-WCAG AA generator (`design_system`, `palette_gen`) | Single aesthetic or hand-rolled styles per app |
| **Targets from One Design Language** | Desktop Native (`wgpu`) + WebView Hybrid + Mobile iOS/Android (`pkg/myblood-mobile` / Blood Native) + Zero-C CLI/TUI | Desktop-only or separate mobile/web codebases |
| **IDE & Productivity Primitives** | `DockTree`, `SplitPaneState` (RK4 springs), `FileTreeState` + fuzzy finder, `TextEditorState` + `Syntax`, `DiffView` (unified & split), `TerminalBuffer` (ANSI/VT100), `IdeWorkbench` | Mostly external application-layer code |
| **Data, Canvas & Collaboration** | 1M-row 2D `DataGridState`, `MasonryLayout`, infinite `GraphCanvasState` (DAG + Bézier), `CrdtTextDoc` (RGA collaborative text + presence), `ChatStreamState` (AI streaming + tool cards) | Built per application |
| **Input, Layout & Accessibility** | Flexbox/Grid (`layout_engine`), z-ordered `HitTree` + `ViewCache`, floating flip/shift `overlay_layout`, `GestureRecognizer`, 2D spatial `A11yNavTree` + focus traps + live WCAG `UiInspector` | Partial focus/layout; rarely includes spatial nav, floating collision, or DevTools audit |
| **Built-in Verification** | **500 automated tests** (481 core VM + 19 mobile) + **56 self-verifying native benchmark workloads** (`blood run demo_bench.main`) + live Component Atlas (16 live workbenches) | External test harnesses |

---

## Quick Start

### 1. Scaffold a New App

Generate a runnable project in one command (add `--ds` for a multi-design-system starter):

```bash
./scripts/new-app.sh --ds my_notes "My Notes"
./scripts/new-app.sh --mobile my_mobile "My Mobile"   # Expo + Blood Native starter
```

### 2. Multi-Design-System UI (`ds_*`)

```blood
namespace hello_ds

@derive(Copy, Eq)
pub enum Msg { CycleStyle Toggle }

pub struct State {
    ds: myblood.DesignStyle = .Glass
    active: bool = true
}

fn draw(s: hello_ds.State, mut v: ui.View<hello_ds.Msg>) {
    let dt = myblood.DesignTokens.for_style(s.ds)
    let root_s = v.style(myblood.ds_root_style(dt))
    let card_s = v.style(myblood.ds_card_style(dt))

    v.col("root", ui.Box { style: root_s, w: .Fill, h: .Fill, align: .Center, justify: .Center }) { mut v =>
        v.col("card", ui.Box { style: card_s, w: .Fixed { pt: 380.0 }, h: .Hug, gap: 12.0 }) { mut v =>
            myblood.ds_switch(mut v, "sw", "Hello MyBlood", s.active, dt, .Toggle)
            myblood.ds_button(mut v, "st", s.ds.label(), true, dt, .CycleStyle)
        }
    }
}

fn on(mut s: hello_ds.State, move msg: hello_ds.Msg, mut _cmds: ui.Cmds<hello_ds.Msg>) {
    match move msg {
        .CycleStyle => s.ds = s.ds.next()
        .Toggle => s.active = !s.active
    }
}

pub fn main() -> u8 {
    let app = myblood.AppBuilder.new("Hello MyBlood")
        .size(960.0, 620.0)
        .single_instance(true)
        .remember_bounds(true)
    provide { ui.WindowHost } {
        app.run(hello_ds.State {}, draw, on)
    }
}
```

### 3. Material 3 UI (`m3_*`)

```blood
namespace hello_m3

@derive(Copy, Eq)
pub enum Msg { Toggle }

pub struct State { enabled: bool = false }

fn draw(s: hello_m3.State, mut v: ui.View<hello_m3.Msg>) {
    let m3 = myblood.M3Scheme.crimson_dark()
    myblood.m3_scaffold(mut v, "root", m3) { mut v =>
        myblood.m3_panel(mut v, "card", m3) { mut v =>
            myblood.m3_switch(mut v, "sw", "Notifications", s.enabled, m3, .Toggle)
            myblood.m3_fab(mut v, "go", "Continue", m3, .Toggle)
        }
    }
}

fn on(mut s: hello_m3.State, move msg: hello_m3.Msg, mut _cmds: ui.Cmds<hello_m3.Msg>) {
    match move msg {
        .Toggle => s.enabled = !s.enabled
    }
}

pub fn main() -> u8 {
    let app = myblood.AppBuilder.new("Hello Material 3")
        .size(960.0, 620.0)
    provide { ui.WindowHost } {
        app.run(hello_m3.State {}, draw, on)
    }
}
```

---

## Building & Verification

### Type-Check & Test

```bash
blood check
blood test pkg/myblood --engine vm             # 481/481 passed
blood test examples/showcase_suite --engine vm # 4-in-1 GPU UI Kit showcase state test
blood test examples/blood_launcher --engine vm # Crimson Launcher state test
blood test pkg/myblood-mobile --engine vm      # 10/10 passed (mobile tokens, seed themes, list/sheet helpers & styles)
blood test examples/mobile/src --engine native # 9/9 passed (Blood Native widget, action & sheet tests)
blood run demo_sync_search_lab.main            # native zero-C BM25 + Keyed VDOM + Offline Sync + Spotlight Tour lab
blood run demo_enterprise_suite.main           # native zero-C RBAC + DAG + OLAP Pivot + Notif + Spatial + Print pipeline
blood run demo_pro_suite.main                  # native zero-C Router + i18n + Kanban + Calendar + Gantt + Chart + RichText pipeline
blood run demo_agent_lab.main                  # native zero-C AI agent + CRDT + flamegraph + DAG lab
blood run demo_ide.main                        # native zero-C composite IDE workbench demo
blood run demo_bench.main                      # native zero-C 56-workload benchmark suite
./scripts/test-mobile.sh                       # sync check + blood check + mobile suites
node scripts/gen-docs.mjs                      # refresh api.json, llms.txt, llms-full.txt
```

### Mobile Target (Blood Native — iOS & Android)

MyBlood includes an optional mobile adapter (`pkg/myblood-mobile`) and an Expo + [Blood Native](https://github.com/erkamyaman/blood-native) starter (`examples/mobile/`, vendored runtime synced to Blood Native **0.2.2**) bringing all 5 design systems (`Material3`, `Glass`, `Fluent`, `Monochrome`, `Brutalist` × Dark/Light, plus dynamic `MobileTokens.from_seed_rgb`) and `ds_*` widgets (`ds_page`, `ds_card`, `ds_button`, `ds_button_enabled`, `ds_badge`, `ds_chip`, `ds_progress`, `ds_stat_card`, `ds_alert`, `ds_avatar`, `ds_tabs`, `ds_toast`, `ds_skeleton`, `ds_empty_state`, `ds_search_bar`, `ds_stepper`, `ds_bottom_sheet`, `ds_sheet`, `ds_list`, `ds_accordion`, `ds_fab`, `ds_segmented_control`, `ds_banner_notice`, `ds_metric_strip`, `ds_timeline_row`, `ds_spotlight_card`, `ds_switch`, `ds_field`, `ds_list_row`, `ds_divider`) to native iOS and Android views without touching the desktop `pkg/myblood` core. The adapter uses Blood Native 0.2.2 accessibility states (`selected`, `disabled`), custom screen-reader actions (`v.action` / `t.act`), nonmodal/half sheets (`native.Screen.nonmodal`), and key-reusing virtualized `v.list`:

<p align="center">
  <img src="assets/specimen-mobile.jpg" alt="MyBlood Mobile running across Material 3 Dark, Liquid Glass Dark, and Brutalist Light" width="920" />
</p>
<p align="center"><em><code>examples/mobile/src/main.blood</code> rendered across <strong>Material 3</strong> (Crimson Dark), <strong>Liquid Glass</strong> (Frosted Dark), and <strong>Brutalist</strong> (Ink Light) using <code>myblood.mobile</code> tokens and <code>ds_*</code> native widgets.</em></p>

```bash
# Offline verification inside the MyBlood workspace (no Node/Expo required)
./scripts/test-mobile.sh

# Keep examples/mobile/src/myblood_mobile synced with pkg/myblood-mobile
./scripts/sync-mobile-example.sh

# Run on iOS, Android, or web via Expo + Blood Native (requires Node >= 22.13, Blood 0.0.23)
cd examples/mobile && npm install && npm run ios
```

### Static Web Showcase

```bash
./scripts/assemble-site.sh _site
python3 -m http.server 8080 --directory _site
# open http://localhost:8080/, http://localhost:8080/demo/, http://localhost:8080/atlas/ and http://localhost:8080/launcher/
```

### Building Native GUI Apps on NixOS

With `blood 0.0.20`, linking C FFI sources inside the external `ui` package (`linux/shell_linux.c`) can fail under NixOS's `clang-wrapper` symlink resolution. Use the included [shell.nix](shell.nix) and [scripts/build-nixos.sh](scripts/build-nixos.sh), which emits LLVM IR via `blood build --emit ir` and links natively with `clang`, `pkg-config`, Wayland/X11, HarfBuzz, FreeType, and `wgpu`:

```bash
# MyBlood Studio (flagship multi-design-system app)
nix-shell --run "./scripts/build-nixos.sh demo_studio.main -o ./bin/demo-studio-app"
nix-shell --run "./bin/demo-studio-app"

# MyBlood GPU Showcase Suite (4-in-1 Rose Music, Multi-Col IDE, Multi-Agent Glass, Fluent Music)
nix-shell --run "./scripts/build-nixos.sh demo_showcase_suite.main -o ./bin/demo-showcase-app"
nix-shell --run "./bin/demo-showcase-app"

# MyBlood Crimson Launcher (Arterial Liquid Glass desktop launcher)
nix-shell --run "./scripts/build-nixos.sh demo_launcher.main -o ./bin/demo-launcher-app"
nix-shell --run "./bin/demo-launcher-app"

# PulseWave (Material 3 music player)
nix-shell --run "./scripts/build-nixos.sh demo_music.main -o ./bin/demo-music-app"
nix-shell --run "./bin/demo-music-app"

# Material 3 Kitchen Sink Gallery
nix-shell --run "./scripts/build-nixos.sh demo_gallery.main -o ./bin/demo-gallery-app"
nix-shell --run "./bin/demo-gallery-app"

# Crimson Pulse Monitor
nix-shell --run "./scripts/build-nixos.sh demo.main -o ./bin/demo-gui-app"
nix-shell --run "./bin/demo-gui-app"
```

---

## Workspace Demos

<p align="center">
  <img src="assets/specimen-blood-launcher.png" alt="MyBlood Crimson Launcher in Arterial Liquid Glass" width="920" />
</p>
<p align="center"><em><strong>MyBlood Crimson Launcher</strong> (<code>examples/blood_launcher/</code> &amp; <code>web/launcher/</code>) — Arterial Liquid Glass desktop launcher with frosted inspector, 6-column instance grid, procedural pixel blocks, 3D isometric avatar, and rounded-hexagon crimson Play control.</em></p>

<table>
  <tr>
    <td align="center" width="50%">
      <img src="assets/specimen-studio.jpg" alt="MyBlood Studio live browser specimen in Liquid Glass" width="100%" /><br />
      <strong>MyBlood Studio</strong> (<code>examples/studio/</code>) — Flagship <code>ds_*</code> workspace
    </td>
    <td align="center" width="50%">
      <img src="assets/specimen-pulsewave.jpg" alt="PulseWave live browser specimen in Crimson" width="100%" /><br />
      <strong>PulseWave</strong> (<code>examples/music/</code>) — Material 3 music player
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="assets/specimen-gallery.jpg" alt="M3 Gallery live browser specimen" width="100%" /><br />
      <strong>M3 Gallery</strong> (<code>examples/gallery/</code>) — Kitchen sink &amp; TS IPC preview
    </td>
    <td align="center" width="50%">
      <img src="assets/specimen-pulse.jpg" alt="Crimson Pulse live browser specimen" width="100%" /><br />
      <strong>Crimson Pulse</strong> (<code>examples/pulse/</code>) — Live ECG &amp; particle monitor
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="assets/specimen-mobile.jpg" alt="MyBlood Mobile demo in Material 3 Dark, Liquid Glass Dark, and Brutalist Light" width="100%" /><br />
      <strong>MyBlood Mobile</strong> (<code>examples/mobile/</code>) — Blood Native iOS/Android starter
    </td>
    <td align="center" width="50%">
      <img src="assets/specimen-mobile-modes.jpg" alt="MyBlood Mobile tokens in Fluent Light, Monochrome Dark, and Material 3 Rose Light" width="100%" /><br />
      <strong>Mobile Polarity &amp; Tokens</strong> (<code>pkg/myblood-mobile/</code>) — 5 systems × Dark/Light
    </td>
  </tr>
</table>
<p align="center"><em>Live browser specimens from the landing page (<code>S.01</code>–<code>S.04</code>, powered by <code>web/landing/specimens.js</code>) — each re-creates the interaction model of its native counterpart in <code>examples/</code>.</em></p>

| Directory | App | Highlights |
|---|---|---|
| [`examples/studio/`](examples/studio/) | **MyBlood Studio** *(Flagship)* | 100% `ds_*` app with live style switching (`Ctrl+T`), dark/light toggle (`Ctrl+L`), `Ctrl+K` command palette, `Ctrl+D` dialog, `Ctrl+1/2/3` navigation, dot-grid aurora charts, progress ring, slider, timeline, table, and toasts. |
| [`examples/showcase_suite/`](examples/showcase_suite/) | **GPU UI Kit Showcase (4-in-1)** | High-level native `wgpu` UI Kit (`gpu_icons`, `gpu_surfaces`, `gpu_ide_widgets`) switching live between Material You Rose Music, 3-Column Zed/Mayoi Code IDE, Pastel Glass Multi-Agent Workspace, and Fluent Mist Music with animated wavy scrubber & stacked vinyl hero. |
| [`examples/blood_launcher/`](examples/blood_launcher/) | **MyBlood Crimson Launcher** | Arterial Liquid Glass Minecraft launcher in pure Blood (`wgpu` + GPU `frost`/`glass`/`squircle`, 6-column `v.grid`, 8×8 pixel blocks, 16 custom 1.5px vector glyphs, 3D avatar, and rounded-hexagon Play button) paired with live web showcase at [`web/launcher/`](web/launcher/). |
| [`examples/music/`](examples/music/) | **PulseWave** | Material 3 desktop music player with navigation rail, live search, genre chips, vinyl hero artwork, progress waveform, peak-hold equalizer, reorderable queue, shortcuts, and 4 themes. |
| [`examples/gallery/`](examples/gallery/) | **M3 Gallery** | Interactive showcase of Material 3 widgets, `Router` back/forward, `History` undo/redo, `ToastQueue`, dialogs, canvas icons, and `Bridge` TypeScript client preview. |
| [`examples/pulse/`](examples/pulse/) | **Crimson Pulse** | Original animated blood curtain, particle physics, and cardiac ECG monitor. |
| [`examples/mobile/`](examples/mobile/) | **MyBlood Mobile** | Expo + Blood Native 0.2.2 iOS/Android starter with `myblood.mobile` tokens, spring-animated pulse counter, native input/switch controls, accessibility states/actions, nonmodal sheets and live 5-system × Dark/Light switching. |
| [`examples/bench/`](examples/bench/) | **Engine Benchmark CLI** | Zero-C native runner (`blood run demo_bench.main`) executing all 56 self-verifying engine workloads. |
| [`examples/cli/`](examples/cli/) | **Terminal Demo** | Pure Blood zero-C native binary example. |
| [`web/landing/`](web/landing/) | **Manifesto** | Circulation showcase: WebGL hero, token theatre, four interactive specimens, WCAG matrix, static and framework-free. |
| [`web/demo/`](web/demo/) | **Live Lab** | WebGPU/WGSL fluid with adaptive Canvas 2D fallback, four tonal schemes, pulse, pause, keyboard shortcuts, and a Material 3 role sheet. |

---

## Architecture & Modules (`pkg/myblood/`)

MyBlood ships **142 framework modules** (225 `.blood` files including 83 test suites) organized into cohesive, independently testable units:

### App Shell, Config & IPC

| Module | Purpose |
|---|---|
| `lib.blood` | Framework version (`2.3.0`) and banner metadata |
| `app.blood` | Fluent `AppBuilder`, `WindowConfig`, `TrayConfig`, deduplicating `MenuItem`/`Shortcut`, single-instance & bounds flags |
| `bridge.blood` | JSON-RPC envelopes, deduplicating `RpcMethod`/`RpcEvent` registry, and TypeScript client generator |
| `config.blood` | Serializable `AppPrefs` JSON encode/decode with safe sanitization |
| `storage.blood` | Disk persistence helpers for prefs, theme JSON, and app manifests via `std.sys.Fs` |
| `manifest.blood` | `AppManifest` packaging metadata, JSON encode/decode, and validation |
| `file_dialog.blood` | Path utilities (`basename`, `dirname`, `stem`, `extension`, `join`), extension matchers, and bounded MRU `RecentFiles` |
| `clipboard.blood` | Zero-FFI cross-target `ClipboardState` |

### Layout, Rendering, Text & Input Engine

| Module | Purpose |
|---|---|
| `geometry.blood` | Typed `Pixels`/`Rems`/`ScaledPixels`, generic `Point`/`Size`/`Bounds`/`Edges`/`Corners`, intersection/union/inset, plus `Rgba`/`Hsla` conversion |
| `style.blood` | `Style` and `StyleRefinement` for layout, background/border/text colors, corner radius, shadows, opacity, and cursor |
| `layout_engine.blood` | Flexbox and CSS Grid layout engine (`LayoutTree`, `LayoutStyle`, flex/grid planning, wrapping, alignment, gaps, absolute positioning, rem sizing) |
| `layout_math.blood` | Legacy `Breakpoint`, `aspect_fit`, and `Rect` hit-testing/geometry helpers |
| `text_system.blood` | UTF-8 shaped lines and runs, caret positions (`x_for_index`, `index_for_x`, `closest_index_for_x`), and word-aware wrapping |
| `font.blood` | TrueType font parsing, glyph lookup, kerning/advances, and embedded font support |
| `glyph_atlas.blood` | Glyph atlas pages, fast glyph caches, tile packing, and alpha-to-RGBA expansion |
| `shared_string.blood` | Interned string storage shared by fonts, styles, and scene primitives |
| `default_font.blood` | Embedded default font bytes for zero-configuration text rendering |
| `scene.blood` | Batched paint primitives (`Quad`, `Shadow`, `Underline`, text runs, sprites, paths) with content masks and ordering |
| `hit_tree.blood` | Z-ordered, clip-aware `HitTree` (`hit_point`, `hit_all`, `hit_rect`, cursor resolution) and retained subtree `ViewCache` (`Reuse` / `Translate` / `Rebuild`) |
| `text_editor.blood` | UTF-8-safe multi-line `TextEditorState` with selection, word/line/soft-wrap caret navigation, sticky columns, auto-indent, IME commit, find/replace, and bounded undo/redo |
| `split_pane.blood` | Sub-stepped RK4 `SpringPhysics` (`Snappy`/`Bouncy`/`Gentle`/`Stiff`/`Critical`), `Spring2D`, and resizable/collapsible `SplitPaneState` with spring animations |
| `reactive.blood` | Generational ABA-proof `EntityPool` with coalescing subscriptions and cycle-rejecting topological `SignalGraph` |
| `dock.blood` | Recursive IDE `DockTree` with binary splits, tabbed panes, drag-and-drop zones, pane zoom, and empty-leaf auto-collapse |
| `syntax.blood` | Multi-language incremental syntax tokenizer (`Blood`/`Rust`/`TypeScript`/`Json`) with 5-design-system `SyntaxTheme` and `TextHighlight` bridge |
| `data_grid.blood` | 2D virtualized 1M-row `DataGridState` with left/right pinned columns, resize/reorder, multi-sort, and keyboard range selection |
| `markdown.blood` | Zero-dependency Markdown block & inline parser (`Heading`, `CodeFence`, task lists, tables, quotes, links) with TOC slug extraction |
| `canvas_graph.blood` | Infinite 2D `CanvasCamera` (cursor-anchored zoom, fit-bounds) and `GraphCanvasState` (grid snap, marquee select, DAG wires, cubic Bézier, culling) |
| `scheduler.blood` | Deterministic virtual-clock `DebounceState`, `ThrottleState`, and stale-while-revalidate `QueryCache` with out-of-order response dropping |
| `session.blood` | Clamped, deduplicated JSON `WorkspaceSession` serializer for theme, bounds, split ratio, tabs, and recent files |
| `file_tree.blood` | Virtualized IDE project explorer `FileTreeState` with auto-creating paths, git status badges, breadcrumbs, O(visible) slicing, and fuzzy path finder with match indices |
| `a11y_nav.blood` | 2D spatial focus router `A11yNavTree` (directional arrows/D-pad, Tab/Shift+Tab, modal focus-trap stack with restore, prioritized live-region queue, and WCAG auditor) |
| `timeline.blood` | Multi-track keyframe & stagger animation orchestrator `TimelineState` with `Once`/`Loop`/`PingPong`, scrubbing, speed scaling, and OS reduced-motion snap |
| `form_schema.blood` | Reactive multi-field `FormSchemaState` with cross-field validation (`MatchesField`), dirty/touched tracking, and generation-guarded async field checks |
| `diff_view.blood` | Fast prefix/suffix-trimmed LCS line diff engine (`compute_line_diff`, `build_diff_hunks`, `diff_to_side_by_side`, `diff_stats`, `format_unified_diff`) |
| `command_bus.blood` | Application-wide transactional undo/redo `CommandBus` with time-window coalescing, savepoint dirty tracking, and named action macro recording |
| `ide_workbench.blood` | Composite `IdeWorkbench` unifying `FileTreeState`, `DockTree`, multi-buffer `TextEditorState`, `Syntax`, live `DiffView`, `Markdown` TOC, `CommandBus`, and `WorkspaceSession` |
| `terminal_buf.blood` | Zero-dependency ANSI/VT100 virtual terminal `TerminalBuffer` (truecolor SGR, CSI cursor/erase ops, bounded scrollback, resize, and full-history search) |
| `chat_stream.blood` | AI/agent streaming conversation engine `ChatStreamState` with token/reasoning deltas, inline tool-call cards, sticky scroll, Markdown parsing, and conversation branching |
| `inspector.blood` | Live UI DevTools `UiInspector` (`HitTree` box-model picker, `A11yNavTree` audit summary, FPS telemetry, `DesignTokens` WCAG contrast check, and HUD formatter) |
| `gesture.blood` | Unified desktop & mobile `GestureRecognizer` supporting tap, double-tap, long-press, drag, velocity-thresholded swipe, and two-finger pinch zoom |
| `crdt_doc.blood` | Zero-dependency RGA CRDT collaborative text engine `CrdtTextDoc` with Lamport ordering, idempotent remote sync, tombstones, and remote cursor presence |
| `overlay_layout.blood` | Collision-aware floating popover/tooltip positioning (`compute_floating_placement` with flip, shift, arrow anchor) and multi-level `ContextMenuStack` |
| `virtual_masonry.blood` | Virtualized shortest-column multi-column `MasonryLayout` with responsive column counts, O(visible) viewport slicing, and point hit-testing |
| `palette_gen.blood` | Algorithmic seed-color 11-stop `TonalRamp` generator, iterative `ensure_wcag_contrast`, and WCAG AA-verified `generate_tokens_from_seed` across all 5 styles |
| `state_machine.blood` | Deterministic XState-style UI workflow `StateMachine` with guards, enter/exit hooks, wildcard transitions, bounded history, and Mermaid `stateDiagram-v2` export |
| `audio_timeline.blood` | Multi-track DAW / Video NLE clip sequencer `NleSequencer` with magnetic grid snap, playhead clip splitting, ripple delete, and mute/solo routing |
| `query_filter.blood` | GitHub/Linear-style structured search query DSL (`parse_search_query`, `matches_search_query`, `filter_record_ids`) with field filters, negation, and quoted phrases |
| `spreadsheet.blood` | Zero-dependency reactive `SpreadsheetEngine` with A1/range formulas (`SUM`, `AVG`, `MIN`, `MAX`, `COUNT`, `ABS`, `IF`), Kahn topological DAG recalculation, cycle detection (`#CYCLE!`), and CSV export |
| `flamegraph.blood` | Hierarchical trace profiler `FlamegraphModel` with exclusive/inclusive timing, zoomable clipped rect layout, hit-testing, search highlighting, and hot-frame leaderboards |
| `vector_canvas.blood` | Figma/Inkscape-style `VectorCanvas` with multi-layer z-order, locked/visible flags, grid snapping, multi-selection alignment/distribution, smart snap guides, and standalone SVG export |
| `gantt.blood` | Zero-dependency project `GanttScheduler` with topological Critical Path Method (CPM) forward/backward passes, slack calculation, cycle detection, cascade task shifting, and bar/edge viewport layout |
| `rich_text.blood` | Notion/ProseMirror-style structured `RichTextDoc` block editor (`Paragraph`, `Heading`, `BulletItem`, `CheckItem`, `CodeBlock`, `Quote`, `Callout`) with inline marks, split/merge editing, word counts, and Markdown/HTML export |
| `chart_engine.blood` | Zero-dependency multi-series `ChartEngine` (`Line`, `Area`, `Bar`, `Scatter`) with 1-2-5 nice-number axis scaling, SVG path synthesis, and crosshair nearest-point lookup |
| `kanban_board.blood` | Zero-dependency `KanbanBoard` engine with per-column WIP limit enforcement, drag-drop reordering, multi-criteria filtering, bottleneck diagnostics, completion ratio, and Markdown export |
| `calendar_grid.blood` | Zero-dependency interactive `CalendarGrid` time-grid engine with recurrence expansion (`Daily`/`Weekly`), Google Calendar-style overlap collision column packing, free-slot discovery, and hit-testing |
| `i18n_engine.blood` | Zero-dependency `I18nCatalog` with BCP-47 fallback chains, CLDR cardinal plural rules (`en`/`tr`/`fr`/`ru`/`ar`/`ja`), `{param}` interpolation, RTL/LTR BiDi detection, locale currency formatting, and translation coverage |
| `url_router.blood` | Zero-dependency client-side `UrlRouter` with specificity-ranked pattern matching (`static` > `:param` > `*wildcard`), query/fragment parsing, auth guards, back/forward history stack, and hierarchical breadcrumbs |
| `pivot_table.blood` | Zero-dependency OLAP `PivotTable` engine with `Sum`/`Avg`/`Min`/`Max`/`Count`/`P95` aggregations, row/column cross-tabs, descending group sorting, inline drill-down expansion, and Markdown table export |
| `print_layout.blood` | Zero-dependency PDF/Print `PrintDocument` pagination engine (`A4`/`Letter`/`Legal`, Portrait/Landscape) with `keep_with_next` widow/orphan protection, repeating table headers, `{page}/{total}` headers/footers, and multi-page print HTML export |
| `workflow_dag.blood` | Zero-dependency visual `WorkflowDag` compute graph engine with typed port contracts, cycle rejection, Kahn parallel execution layers, scalar operators, and dirty-downstream invalidation |
| `notification_center.blood` | Zero-dependency `NotificationCenter` with smart `group_key` collapsing, overnight Do-Not-Disturb windows with `Critical` bypass, channel muting, snoozing, and severity-ranked feeds |
| `rbac_policy.blood` | Zero-dependency RBAC + ABAC `PolicyEngine` with transitive role inheritance, deny-overrides-allow wildcard rules, audit explanations, and deterministic percentage-rollout `FeatureFlag` evaluation |
| `spatial_index.blood` | Zero-dependency 2D uniform-grid `SpatialGrid` hash index for high-speed viewport rectangle culling, z-layer sorted point picking, and broad-phase overlap pair detection |
| `fulltext_index.blood` | Zero-dependency BM25 `FullTextIndex` search engine with ASCII/UTF-8 tokenization, stop-word filtering, 2× title boost, prefix matching, and highlighted context `extract_snippet` |
| `vdom_reconciler.blood` | Zero-dependency keyed virtual tree diffing engine (`VNode`, `reconcile_trees`) emitting minimal `ReplaceNode`/`UpdateText`/`SetProp`/`RemoveProp`/`InsertChild`/`RemoveChild`/`MoveChild` patch streams |
| `sync_queue.blood` | Zero-dependency offline-first optimistic `SyncQueue` with idempotency-key deduplication, exponential backoff retries, `ClientWins`/`ServerWins`/`LastWriteWins` conflict resolution, and ack compaction |
| `onboarding_tour.blood` | Zero-dependency interactive product tour `TourState` with conditional step skipping, progress tracking, spotlight mask cutout, and viewport edge auto-flipping coachmark placement |
| `perf_bench.blood` | Self-verifying 56-workload benchmark suite (`hit_tree_spatial`, `view_cache_scroll`, `data_grid_1m_scroll`, `spring_split_120hz`, `text_editor_syntax_burst`, `signal_graph_cascade`, `markdown_parse_toc`, `graph_canvas_cull`, `file_tree_fuzzy`, `timeline_stagger`, `a11y_spatial_nav`, `code_diff_engine`, `ide_workbench_e2e`, `terminal_ansi_scroll`, `ai_chat_stream`, `gesture_multitouch`, `crdt_convergence`, `floating_popover`, `virtual_masonry_2k`, `palette_wcag_gen`, `statechart_workflow`, `nle_clip_sequencer`, `query_filter_dsl`, `spreadsheet_dag_recalc`, `flamegraph_layout_1k`, `vector_canvas_align_svg`, `gantt_cpm_schedule`, `rich_text_doc_export`, `chart_multi_series_layout`, `kanban_wip_rebalance`, `calendar_collision_grid`, `i18n_cldr_plural`, `url_router_nav`, `pivot_olap_p95`, `print_pagination_report`, `workflow_dag_eval`, `notif_center_dnd_group`, `rbac_policy_eval`, `spatial_hash_cull`, `enterprise_pipeline_e2e`, `bm25_fulltext_search`, `vdom_keyed_reconcile`, `offline_sync_queue`, `spotlight_tour_layout`, `json_data_interop`, `encoding_crypto_hash`, `regex_pike_vm`, `json_schema_validation`, `semver_range_resolution`, `cron_schedule_planner`, `csv_table_roundtrip`, `toml_config_parse`, `template_render_invoice`) |
| `json_value.blood` | Zero-dependency RFC 8259 JSON DOM (`JsonValue`, ordered `JsonEntry`) with strict parser (depth cap, UTF-16 surrogates, error offsets), compact/pretty serializers, deep equality, JSON Pointer (RFC 6901), JSON Patch (RFC 6902 apply + diff), and Merge Patch (RFC 7396) |
| `encoding.blood` | Zero-FFI encoding and hashing toolkit: hex, Base64/Base64URL, percent/form encoding, CRC32, Adler-32, FNV-1a 32/64, SHA-256, and HMAC-SHA256 |
| `regex_engine.blood` | Zero-dependency Pike VM regex engine with classes/shorthands, anchors/word boundaries, alternation, captures, greedy/lazy quantifiers including `{m,n}`, `case_insensitive`/`multiline`/`dot_all` flags, step budget, and find/all/split/replace |
| `json_schema.blood` | Zero-dependency JSON Schema validator (`type`, `enum`, `const`, numeric bounds/`multipleOf`, UTF-8 `minLength`/`maxLength`/`pattern` via the regex engine, array `prefixItems`/`items`/`uniqueItems`, object `required`/`properties`/`additionalProperties`, `allOf`/`anyOf`/`oneOf`/`not`/`if-then-else`, and local `#/$defs` refs) with path-aware issues |
| `semver.blood` | SemVer 2.0.0 parser, precedence ordering, prerelease rules, build metadata, bump helpers, npm-style ranges (`^`, `~`, comparators, wildcards, x-ranges, hyphen, `||`), max-satisfying resolution, and sorting |
| `cron_schedule.blood` | Zero-dependency 5-field cron parser and planner: lists, ranges, steps (including `5/20`), month/weekday names, `?`, macros (`@yearly`…`@hourly`), Vixie day-of-month/day-of-week OR matching, and next-occurrence search |
| `csv.blood` | Zero-dependency RFC 4180 CSV parser/writer with configurable delimiter/quote/trim/CRLF options, strict rectangular `CsvTable` header validation, column lookup, and JSON record conversion |
| `toml.blood` | Zero-dependency TOML parser producing ordered `JsonValue` documents: tables, arrays of tables, dotted/quoted keys, inline tables, arrays, basic/literal/multiline strings, escapes, integer bases, floats, inf/nan, dates/times, and located diagnostics |
| `template.blood` | Zero-dependency Mustache-style template engine over `JsonValue`: escaped and raw variables, dotted/indexed lookup, array/object/inverted sections, comments, named partials with recursion cap, and an inspectable `TemplateNode` AST |
| `input.blood` | Hitboxes, pointer/keyboard modifiers, keystroke parsing, mouse/scroll/key event models, and topmost `hit_test` |
| `focus.blood` | Hierarchical focus tree, focus paths, key contexts, and capture/bubble `ActionDispatch` with stop-propagation |
| `keymap.blood` | Contextual `Keymap` with predicate scoring, multi-stroke sequences, and pending/action matching |
| `scroll.blood` | Clamped `ScrollHandle`, uniform virtualized `UniformList`, and variable-height `ListState` with binary-search visible ranges |
| `os_integration.blood` | IME preedit/commit state, drag-and-drop with hit-tested targets, semantic `A11yNode` tree, and OS menu models |
| `bench_harness.blood` | `FrameBudget`, `FrameStats`, nearest-rank percentiles, budget overruns, summaries, and scene checksums |

### Multi-Design-System Engine (`ds_*`)

| Module | Purpose |
|---|---|
| `design_system.blood` | `DesignStyle` (5 styles), `DesignTokens` (10 dark/light presets), `ds_root_style`, `ds_card_style`, `ds_button`, `ds_badge` |
| `ds_kit.blood` | Core inputs and display widgets: `ds_input_style`, `ds_divider`, `ds_switch`, `ds_progress`, `ds_stat`, `ds_alert`, `ds_nav_item` |
| `ds_overlays.blood` | Overlays and bars: `ds_chip`, `ds_tabs_3`, `ds_dialog`, `ds_empty_state`, `ds_toast`, `ds_snackbar`, `ds_toast_banner`, `ds_search_bar` |
| `ds_forms.blood` | Form controls: `ds_checkbox`, `ds_radio`, `ds_stepper`, `ds_rating` |
| `ds_controls.blood` | Interactive controls: `ds_icon_button`, `ds_segmented_3`, `ds_slider_visual`, `ds_interactive_slider`, `ds_otp_display` |
| `ds_more.blood` | Navigation & status: `ds_breadcrumbs`, `ds_accordion_header`, `ds_radio_card`, `ds_skeleton`, `ds_copy_pill`, `ds_status_dot` |
| `ds_docs.blood` | Docs, errors & metrics: `ds_code_pill`, `ds_code_block`, `ds_quote_block`, `ds_kbd_hint`, `ds_field_error`, `ds_labeled_value`, `ds_stat_tile`, `ds_pagination`, `ds_meter`, `ds_password_meter`, `ds_filter_summary` |
| `ds_workflow.blood` | Workflow & chrome: `ds_kanban_header`, `ds_kanban_card`, `ds_timeline_item`, `ds_callout`, `ds_menu_item`, `ds_perf_overlay`, `ds_step_indicator`, `ds_accordion_item` |
| `app_shell.blood` | Chrome & tables: `ds_sidebar_style`, `ds_toolbar_style`, `ds_titlebar`, `ds_section_header`, `ds_keycap`, `ds_avatar`, `ds_table_header`, `ds_table_row` |
| `command_center.blood` | Cross-style `ds_command_palette` (`Ctrl+K`) and `ds_notification_item` |
| `theme_json.blood` | JSON skinning (`ThemePresetJson`) with clamped `to_tokens` conversion |

### Material 3 & Classic Kits

| Module | Purpose |
|---|---|
| `m3.blood` | Material 3 tonal schemes (`CrimsonDark`, `VenousDark`, `PlasmaDark`, `RoseLight`) and duration formatters |
| `presets.blood` | Additional schemes (`ocean_dark`, `forest_dark`, `paper_light`), `scheme_from_id`, `scheme_id_list` |
| `theme.blood` | Classic MyBlood palettes (`Crimson`, `Venous`, `Plasma`) |
| `color.blood` | Spacing scale (`SPACE_XS`–`SPACE_2XL`), color math (`color_mix`, `color_lighten`, `color_darken`, `color_luminance`, `color_with_alpha`, `color_alpha_scale`, `color_is_dark`, `color_invert`, `color_on`) and HSV/HSL/hex conversion (`ColorHsv`, `ColorHsl`, `color_to_hsv`, `color_from_hsv`, `color_to_hsl`, `color_from_hsl`, `color_to_hex`, `color_from_hex`) |
| `layout.blood` | `m3_*` and `ds_*` layout wrappers (`scaffold`, `toolbar`, `panel`, `form_row`) |
| `m3_widgets.blood` | Core M3 controls, equalizer, artwork, and progress wave |
| `m3_extras.blood` | M3 switches, checkboxes, radios, dialogs, avatars, callouts, skeletons, titlebar, and toast banners |
| `m3_pro.blood` | `StatusTone`, status dot, breadcrumbs, stepper, table rows, and progress ring |
| `m3_notes.blood` | Quote blocks, code blocks, and keyboard hint chips |
| `cui_kit.blood` | Keycaps, code pills, segmented controls, ratings, pagination, meters, OTP display, radio cards, timeline, bar & donut charts |
| `kanban.blood` | `TaskStatus` state transitions and M3 kanban header/card widgets |
| `widgets.blood` | Classic MyBlood widgets plus animated blood curtain, drops, and ECG renderers |
| `component.blood` | Custom component SDK (`ComponentSpec`, `ComponentState`, M3 & DS style resolvers, custom buttons and dials) |

### Visualization, Icons & Motion

| Module | Purpose |
|---|---|
| `gpu_icons.blood` | 45 crisp 1.5px resolution-independent GPU vector glyphs (`GpuIcon`, `draw_gpu_icon`, `gpu_icon_button`) for media, IDE, and agent UIs |
| `gpu_surfaces.blood` | 5 curated GPU presets (`GpuTheme`: Arterial Glass, Rose Light, Midnight IDE, Pastel Agent, Fluent Mist), `gpu_nav_rail`, `gpu_media_card`, `gpu_hero_banner`, `gpu_track_tile`, `gpu_floating_player_bar`, procedural 2×2 collages, vinyl stack, and wavy sinusoidal scrubbers |
| `gpu_ide_widgets.blood` | Multi-column IDE & agent-window GPU kit: `gpu_editor_tab_bar`, `gpu_breadcrumb_bar`, syntax-highlighted `gpu_code_pane` with diff gutters & inline git blame, `gpu_ide_status_bar`, `gpu_session_row`, and `gpu_agent_pane_card` |
| `canvas_fx.blood` | Cross-style dot grid, aurora, bar/area/donut charts, sparkline, semi-gauge, heatmap row, ripple, spinner, and radar pulse |
| `charts.blood` | M3 area chart, heatmap row, and semi-gauge visualizations |
| `canvas_icons.blood` | Vector canvas icons (`play`, `pause`, `next`, `prev`, `check`, `search`, `disc`, `plus`, `minus`, `close`, `refresh`, `chevron_*`) |
| `motion.blood` | `BloodPool` particle physics, `Rng`, `Spring`, trig approximations, and `ecg_sample` |
| `animate.blood` | Easing curves, `Tween`, `SmoothValue`, `ping_pong`, `pulse_wave`, and `stagger_progress` |
| `m3_motion.blood` | M3 ripple, spinner, radar pulse, aurora, sparkline, interactive slider, and accordion widgets |

### Headless State, Layout & Utilities

| Module | Purpose |
|---|---|
| `router.blood` | Generic `Router<R>` back/forward navigation stack with bounded history |
| `store.blood` | `ToastQueue` (auto-expiring, tone-filtered, capped) and generic undo/redo `History<T>` |
| `events.blood` | `ascii_lower`, `CommandRegistry` with ranked search, and bounded `EventLog` |
| `fuzzy.blood` | Fuzzy subsequence matcher and scorer powering ranked command palette search |
| `table.blood` | Headless `TableState` with sorting, filtering, pagination, and row selection |
| `hotkeys.blood` | Case-insensitive `HotkeyMap` with category lookup |
| `selection.blood` | Generic `SelectionSet<T>` multi-selection helper |
| `workspace_state.blood` | `TabBarState`, `ModalStack`, `StepFlow`, `AccordionState`, and `FilterBarState` |
| `headless.blood` | `Roving`, `Debouncer`, `ZoomPanState`, and `TreeState` |
| `metrics.blood` | Rolling `SeriesBuffer` with `min`, `max`, `sum`, `range`, `avg`, `latest`, `delta`, and normalization |
| `layout_math.blood` | `Breakpoint`, `aspect_fit`, and `Rect` hit-testing/geometry operations |
| `list_ops.blood` | Generic `swap_items`, `move_item`, `reverse_items`, and `rotate_left` |
| `text_utils.blood` | UTF-8-safe `truncate_text` and `initials_from_name`, plus trim, blank, capitalize, slugify, and word count |
| `format.blood` | `format_bytes`, `format_percent`, `format_ms`, `format_fps`, `format_signed_delta`, `format_ratio_pair`, `format_padded_u64` |

### Calendar, Pickers & Numeric Input

| Module | Purpose |
|---|---|
| `date.blood` | Civil calendar arithmetic: `CivilDate` (Gregorian validation, leap years, epoch days, weekdays, ISO parse/format, month/year math, labels), `CivilTime`, `MonthGrid`, `CalendarState`, `DateRange`, and two-click `RangePickerState` |
| `color_picker.blood` | Color picker state machine: `PickerSpace` (HSB/HSL/RGB), `PickerChannel`, `PickerColor` conversions/round-trips, hex and channel parsing, brand swatches, and `ColorPickerState` |
| `picker.blood` | Generic `PickerState<T>` and `PickerOption<T>`: fuzzy-filtered single and multiple combobox with keyboard active row, disabled skipping, selection toggling and `PickerEvent` transitions |
| `number_field.blood` | `NumberFieldState` and `NumberEvent` (`Edit`, `Commit`, `Step`, `Cancel`): bound sanitization, step snapping, clamped stepping, draft restore on invalid commit and display formatting |

### Accessibility, Forms & Localization

| Module | Purpose |
|---|---|
| `a11y.blood` | WCAG contrast ratio, AA/AA-large/AAA checks, `wcag_grade`, `alpha_composite`, and `pick_accessible_fg` |
| `forms.blood` | Composable validators (`required`, `min_len`, `max_len`, `matches`, `email`, `password`, ranges) plus `m3_field_error` and `m3_labeled_value` |
| `i18n.blood` | `MessageCatalog` with cardinal pluralization (`tr_plural`) and compact number formatting (`K`/`M`/`B`) |

### Targets, Tooling & Scaffolding

| Module | Purpose |
|---|---|
| `render_target.blood` | `RenderBackend` (`NativeWgpu`, `WebView`, `WebGpu`, `WebCanvas`, `Headless`) and `TargetConfig` presets |
| `webview.blood` | Embedded WebView config/source, URL guards, `window.__myblood` IPC bootstrap, JS escaping, and HTML shell generators |
| `native/webview_linux.c` | Optional Linux `webkit2gtk-4.1` + `gtk+-3.0` native WebView host shim (auto-detected by `scripts/build-nixos.sh`) |
| `web.blood` | WGSL aurora shader generator and UTF-8-safe escaped HTML bootstrapper |
| `devtools.blood` | `PerfMonitor`, deduplicating `KnobRegistry`, and `m3_perf_overlay` HUD |
| `scaffold.blood` | Starter code generators for `package.blood`, M3 `main.blood`, and multi-design-system `main.blood` |

---

## Hard Invariants

1. **WCAG AA verified across all presets:** All 5 `DesignStyle` values in both dark and light polarities and all Material 3 schemes are tested against contrast thresholds.
2. **Bounded, zero-cap-safe containers:** `Router`, `History`, `ToastQueue`, `EventLog`, `SeriesBuffer`, and `RecentFiles` enforce capacity limits and handle zero capacity safely.
3. **Deduplicating registries:** `AppBuilder` menus/shortcuts, `CommandRegistry`, `KnobRegistry`, and `Bridge` RPC methods/events never accumulate duplicate entries.
4. **UTF-8 & escaping safety:** `truncate_text`, `initials_from_name`, and `generate_web_html()` operate safely on UTF-8 text and escape HTML output.
5. **Clamped custom skins:** `ThemePresetJson.to_tokens` clamps untrusted numeric parameters before constructing `DesignTokens`.
6. **Virtualized scrolling:** `ScrollHandle` clamps offsets to content/viewport extents; virtualized list visible ranges are bounded and binary-searched.
7. **UTF-8-safe editing & input:** `ImeState` validates byte ranges on character boundaries; keystroke parsing rejects missing keys, invalid keys, and duplicate modifiers.
8. **Focus/action stop semantics:** Capture/bubble action dispatch stops immediately when a handler calls `stop_propagation`.

---

## Test Suite

Run the full suite with `blood test pkg/myblood --engine vm` (**481 / 481 passing**, 0 refused):

| Test File | Coverage |
|---|---|
| `myblood_tests.blood` | Core design systems, M3, CUI kit, overlays, clipboard, file dialog, theme JSON, metrics, WCAG, kanban, i18n, headless, devtools, scaffold, forms, color, motion, easing, router, store, config, manifest, bridge, and `AppBuilder` |
| `extra_tests.blood` | AAA contrast, preset parity & polarity, bridge TS forwarding/dedup, knob/perf reset, validator edge cases, queue/history/router eviction, UTF-8 safety, and zero-capacity guards |
| `ds_tests.blood` | Menu/shortcut dedup, DS `ComponentSpec`, enum ID round-trips, `alpha_composite`, path utilities, `RecentFiles`, `MessageCatalog`, `ZoomPanState`, `TreeState`, `Rng`, `BloodPool`, and `wcag_grade` |
| `app_utils_tests.blood` | `TableState`, `HotkeyMap`, `SelectionSet`, `format.blood`, `text_utils`, `Breakpoint`, `aspect_fit`, `Rect`, `ToastQueue`, and `list_ops` |
| `workspace_tests.blood` | `TabBarState`, `ModalStack`, `StepFlow`, `AccordionState`, `FilterBarState`, fuzzy matching, ranked command search, and geometry/metric edge cases |
| `studio_tests.blood` | Whitespace-trimmed enum parsing, cycle inversions, `Breakpoint` columns, duration & signed formatters, password/email validation, `Bridge` inspection, zero-cap containers, and dark/light WCAG AA matrix across all 5 design systems |
| `date_tests.blood` | 11 tests — Gregorian validation and leap years, epoch offsets/weekdays, ISO parsing, arithmetic, relative labels, six-week month grids, calendar navigation, date ranges, range picker anchoring/preview/commit, civil time and civil datetime |
| `color_tests.blood` | 4 tests — hex parsing/formatting, HSV primaries and round trips, HSL hue/round trips |
| `color_picker_tests.blood` | 6 tests — space/channel metadata, HSB/HSL/RGB/hex conversion, channel editing, channel text parsing, brand swatches, picker state transitions |
| `picker_tests.blood` | 5 tests — fuzzy filtering, disabled-row skipping, single/multiple selection semantics, event state machine |
| `number_field_tests.blood` | 3 tests — constructor sanitization, draft edit/commit/restore, stepping/clamping/display formatting |
| `geometry_tests.blood` | Typed geometry, bounds ops, intersections, insets, color conversions, and HSL/RGB round-trips |
| `layout_engine_tests.blood` | Flexbox/grid planning, sizes, gaps, wrapping, alignment, absolute positioning, and rem sizing |
| `taffy_conformance_tests.blood` | Cross-checks layout results against Taffy reference cases (flex/grid rounding, padding, margins, percentages, min/max) |
| `text_system_tests.blood` | UTF-8 shaping/caret mapping, word wrapping, embedded font rasterization, atlas lookup, and glyph-page RGBA expansion |
| `scene_tests.blood` | Paint primitive batching, content masks, ordering, and checksums |
| `scroll_tests.blood` | Scroll clamping, uniform/variable-height visible ranges, binary search, and scroll-into-view |
| `bench_harness_tests.blood` | Frame percentiles, budgets, overruns, summary text, and scene checksums |
| `os_integration_tests.blood` | IME preedit/commit/UTF-8 validation, drag-drop target selection, a11y tree search, hit testing, and keystroke parsing |
| `focus_keymap_tests.blood` | Focus capture/bubble order, stop propagation, ancestor key contexts, and contextual keymap ranking |
| `webview_tests.blood` | `RenderBackend.WebView`, `WebViewConfig`, URL scheme guards, `WebViewRuntime` outbox/idempotency, `handle_rpc_json`, dual-mode helpers, JS escaping, and hybrid scaffold/client generation |
| `text_editor_tests.blood` | 5 tests — UTF-8 boundary snapping, sticky-column multi-line movement, soft-wrap visual rows, word selection, auto-indent, duplicate line, IME commit, find/replace, and bounded undo/redo |
| `hit_tree_tests.blood` | 2 tests — `HitTree` z-order/clipping/opaque stopping/marquee selection and `ViewCache` reuse, scroll translation, rebuild, and frame eviction |
| `split_pane_tests.blood` | 2 tests — RK4 `SpringPhysics` presets, `Spring2D` convergence, and `SplitPaneState` min/max drag clamping & spring-animated collapse |
| `reactive_tests.blood` | 2 tests — `EntityPool` generational ABA prevention & notification coalescing, and `SignalGraph` cycle rejection & diamond topological flush |
| `dock_tests.blood` | 2 tests — recursive `DockTree` splits, pane zoom, drag-and-drop docking zones, tab moves, and empty-pane collapse |
| `syntax_tests.blood` | 3 tests — Blood/Rust/TypeScript/JSON tokenization, multi-line block comments, 5-system `SyntaxTheme`, and `TextHighlight` conversion |
| `data_grid_tests.blood` | 2 tests — 1M-row × 22-column 2D viewport virtualization with pinned edges, resize/reorder, multi-sort, and range selection |
| `markdown_tests.blood` | 2 tests — inline Markdown spans, headings/TOC slugs, syntax-tagged code fences, task lists, blockquotes, tables, and breaks |
| `canvas_graph_tests.blood` | 2 tests — cursor-anchored `CanvasCamera` zoom/fit-bounds and `GraphCanvasState` snap-to-grid, marquee select, DAG wires, Bézier, and culling |
| `scheduler_tests.blood` | 2 tests — virtual-clock `DebounceState`/`ThrottleState` and `QueryCache` stale-drop generation tokens, SWR refresh, TTL, and prefix invalidation |
| `session_tests.blood` | 1 test — `WorkspaceSession` JSON round-trip, clamping, tab/recent deduplication, and malformed-JSON fallback |
| `file_tree_tests.blood` | 2 tests — `FileTreeState` dirs-first sorting, path reveal, breadcrumbs, ignored filter, O(visible) windowing, and fuzzy finder highlight indices |
| `a11y_nav_tests.blood` | 2 tests — 2D directional spatial focus navigation, modal focus-trap stack & restoration, prioritized live announcements, and WCAG audit flags |
| `timeline_tests.blood` | 2 tests — multi-track keyframe interpolation, ping-pong looping, scrubbing, staggered track generation, and reduced-motion snapping |
| `form_schema_tests.blood` | 2 tests — cross-field form validation, dirty/touched tracking, reset, and stale out-of-order async validation token rejection |
| `diff_view_tests.blood` | 2 tests — LCS line diff, hunk grouping, unified diff formatting, and side-by-side split alignment |
| `command_bus_tests.blood` | 2 tests — coalescing command history, atomic transaction undo/redo, savepoint dirty state, and named macro recording |
| `ide_workbench_tests.blood` | 1 test — end-to-end `IdeWorkbench` orchestration across file tree, fuzzy quick-open, dock splits, live diff, syntax, Markdown TOC, and session JSON |
| `terminal_buf_tests.blood` | 2 tests — ANSI truecolor SGR attributes, CSI cursor/clear/erase ops, scrollback retention, resize preservation, and search |
| `chat_stream_tests.blood` | 1 test — AI token/reasoning streaming, inline tool-call cards, sticky auto-scroll unseen counters, Markdown block parsing, and branching |
| `inspector_tests.blood` | 1 test — `UiInspector` clipped hitbox picking, WCAG token/a11y auditing, FPS snapshot, and HUD readout formatting |
| `gesture_tests.blood` | 1 test — tap, double-tap, long-press, drag, velocity swipe, and two-finger pinch zoom recognition |
| `crdt_doc_tests.blood` | 1 test — concurrent two-replica RGA CRDT convergence, out-of-order & duplicate delivery idempotency, tombstones, and remote cursor clamping |
| `overlay_layout_tests.blood` | 2 tests — viewport-edge popover flip/shift/arrow positioning and cascading `ContextMenuStack` submenu flipping |
| `virtual_masonry_tests.blood` | 1 test — responsive multi-column shortest-column masonry layout, visible viewport slicing, and point hit-testing |
| `palette_gen_tests.blood` | 1 test — 11-stop tonal ramp monotonicity and WCAG AA verification of seed-generated `DesignTokens` across all 5 styles × Dark/Light |
| `state_machine_tests.blood` | 2 tests — guarded transitions, exit/transition/enter action ordering, wildcard edges, bounded history, reset, and Mermaid export |
| `audio_timeline_tests.blood` | 2 tests — clip splitting, ripple deletion, grid snapping, mute/solo routing, boundary split rejection, and total duration |
| `query_filter_tests.blood` | 2 tests — structured `field:value`, negated `-field:value`, quoted phrases, quoted field values, and empty-query matching |
| `spreadsheet_tests.blood` | 3 tests — A1/multi-letter ref round-trips, reactive formula DAG (`SUM`, `AVG`, `IF`), cycle & `#DIV/0!` detection, and CSV export |
| `flamegraph_tests.blood` | 2 tests — call-stack depth, exclusive self-time calculation, zoomable layout clipping, hit-testing, search match flags, and hot-frame ranking |
| `vector_canvas_tests.blood` | 2 tests — layer z-ordering, hit-testing, grid-snapped translation, locking, horizontal distribution, top alignment, smart guides, and SVG export |
| `gantt_tests.blood` | 2 tests — CPM critical path & slack calculation, bar/edge layout, hit-testing, cascade task shifting, and dependency cycle detection |
| `rich_text_tests.blood` | 1 test — block splitting/merging with mark offset preservation, checklist toggling, word counting, and Markdown/HTML export |
| `chart_engine_tests.blood` | 2 tests — 1-2-5 nice-number axis scaling, multi-series line/bar layout, SVG paths, and crosshair nearest-point hit lookup |
| `kanban_board_tests.blood` | 2 tests — WIP limit enforcement, intra/cross-column drag-drop reordering, completion ratio, multi-filter search, bottleneck columns, and Markdown export |
| `calendar_grid_tests.blood` | 2 tests — side-by-side overlap collision column packing, recurrence expansion, free-slot discovery, move/resize, pixel-to-minute snapping, and hit-testing |
| `i18n_engine_tests.blood` | 2 tests — BCP-47 fallback chains, RTL/LTR detection, template interpolation, CLDR pluralization across `en`/`fr`/`ru`/`ar`/`ja`, currency formatting, and coverage metrics |
| `url_router_tests.blood` | 2 tests — specificity-ranked route matching (`static` > `:param` > `*wildcard`), query/fragment parsing, URL builder, auth guard redirects, history stack, and breadcrumbs |
| `pivot_table_tests.blood` | 1 test — OLAP cross-tab `Sum`/`Avg`/`P95`, descending group sorting, drill-down child rows, and Markdown table export |
| `print_layout_tests.blood` | 1 test — A4/Letter dimensions, `keep_with_next` widow protection, repeating table headers across page breaks, footer interpolation, and print HTML export |
| `workflow_dag_tests.blood` | 1 test — port type checking, cycle rejection, Kahn parallel execution layers, scalar ops, dirty-downstream tracking, and live parameter updates |
| `notification_center_tests.blood` | 1 test — overnight DND windowing, critical bypass, channel muting, snooze expiration, and severity-ranked group collapsing |
| `rbac_policy_tests.blood` | 1 test — transitive role inheritance, ABAC attribute checks, deny-overrides-allow rules, and allowlist/rollout feature flags |
| `spatial_index_tests.blood` | 1 test — 2D uniform-grid viewport culling, z-layer sorted point picking, overlap pair detection, and dynamic removal/rebuild |
| `fulltext_index_tests.blood` | 1 test — BM25 multi-term/prefix ranking, title weighting, highlighted snippet extraction, and document deletion |
| `vdom_reconciler_tests.blood` | 1 test — keyed child diffing (`InsertChild`, `RemoveChild`, `MoveChild`), prop add/remove, text updates, and zero-patch identity check |
| `sync_queue_tests.blood` | 1 test — idempotency deduplication, exponential backoff retry scheduling, `LastWriteWins` conflict resolution, and ack compaction |
| `onboarding_tour_tests.blood` | 1 test — disabled-step skipping, progress ratio, viewport bottom-to-top spotlight popover auto-flip, and tour completion |
| `json_value_tests.blood` | 7 tests — strict JSON parsing/errors, UTF-16 surrogate escapes, compact/pretty serialization, deep equality, JSON Pointer, JSON Patch, and Merge Patch |
| `encoding_tests.blood` | 6 tests — hex/Base64/Base64URL/percent round-trips, CRC32/Adler-32/FNV-1a vectors, SHA-256 and HMAC-SHA256 reference vectors |
| `regex_engine_tests.blood` | 6 tests — Pike VM classes/shorthands, anchors/boundaries, alternation/captures, greedy/lazy quantifiers, flags, split, and replacement |
| `json_schema_tests.blood` | 6 tests — type/required/additionalProperties validation, enum/const/numeric bounds, UTF-8 string length and regex patterns, array constraints, boolean composition, and local `$ref` diagnostics |
| `semver_tests.blood` | 6 tests — strict SemVer parsing/rejections, precedence and build metadata, caret/tilde/comparator/wildcard/OR/hyphen ranges, prerelease gating, max-satisfying resolution, and sorting |
| `cron_schedule_tests.blood` | 6 tests — field parsing and macros, malformed-field diagnostics, month/weekday names and steps, Vixie DOM/DOW rules, next-occurrence rollover, leap-day search, and `next_n` expansion |
| `csv_tests.blood` | 6 tests — RFC 4180 quoting/escapes/newlines/BOM, custom options/trimming, table validation and JSON conversion, writer round-trips, and malformed-input diagnostics |
| `toml_tests.blood` | 7 tests — scalars/comments/dotted/quoted keys, strings and escapes, arrays and inline tables, nested tables and arrays of tables, number bases/floats/dates, located errors, and empty/quoted-key edge cases |
| `template_tests.blood` | 7 tests — escaped/raw variables and dotted paths, array/object sections, inverted truthiness, partials and recursion errors, comments/current context/AST nodes, malformed-tag diagnostics, and a realistic HTML invoice |
| `gpu_icons_tests.blood` | 1 test — verifies all 45 GPU vector icon variants and catalog enumeration |
| `gpu_surfaces_tests.blood` | 1 test — validates all 5 curated GPU theme presets (`arterial_dark`, `rose_light`, `midnight_ide`, `pastel_glass`, `fluent_mist`) and media card descriptors |
| `gpu_ide_widgets_tests.blood` | 1 test — verifies IDE tab/line/diff/blame & agent session descriptors composed with `SyntaxLang` tokenization |
| `perf_bench_tests.blood` | 1 test — runs all 56 self-verifying competitive benchmark workloads end-to-end |

---

## Project Layout

```text
myblood/
├── assets/               # README visuals captured from the live site (banner, systems, four specimens)
├── examples/             # Runnable Blood apps
│   ├── studio/           # Flagship multi-design-system desktop app (demo_studio)
│   ├── blood_launcher/   # Crimson Minecraft Launcher native desktop app (`demo_launcher`, wgpu + BloodPool)
│   ├── showcase_suite/   # 4-in-1 GPU UI Kit Showcase (`demo_showcase_suite`: Rose Music, 3-Col IDE, Agent Glass, Fluent Music)
│   ├── music/            # PulseWave Material 3 music player (demo_music)
│   ├── gallery/          # Material 3 kitchen sink gallery (demo_gallery)
│   ├── pulse/            # Crimson Pulse ECG & particle monitor (demo)
│   ├── hybrid/           # Dual-mode Native wgpu + WebView IPC starter (demo_hybrid)
│   ├── mobile/           # Blood Native + Expo iOS/Android starter (5 design systems × dark/light)
│   ├── bench/            # Zero-C native benchmark runner (`blood run demo_bench.main`)
│   ├── ide/              # Zero-C native IDE Workbench showcase (`blood run demo_ide.main`)
│   ├── agent_lab/        # Zero-C native AI Agent + CRDT + Flamegraph + Formula DAG lab (`blood run demo_agent_lab.main`)
│   ├── pro_suite/        # Zero-C native Router + i18n + Kanban + Calendar + Gantt + Chart + RichText pipeline (`blood run demo_pro_suite.main`)
│   ├── enterprise_suite/ # Zero-C native RBAC + WorkflowDag + OLAP Pivot + Notif + SpatialGrid + Print pipeline (`blood run demo_enterprise_suite.main`)
│   ├── sync_search_lab/  # Zero-C native BM25 + Keyed VDOM + Offline Sync + Spotlight Tour lab (`blood run demo_sync_search_lab.main`)
│   └── cli/              # Zero-C pure Blood terminal demo (demo_app)
├── pkg/
│   ├── myblood/          # Core framework library & 481 unit tests (225 files, 142 modules + 83 test suites)
│   └── myblood-mobile/   # Optional Blood Native mobile tokens, styles, ds_* widgets & tests
├── vendor/
│   └── blood-native/     # Vendored MIT Blood Native `native` runtime for offline workspace checks
├── web/                  # Static browser showcase (no bundler)
│   ├── landing/          # Circulation manifesto, specimens, shared web tokens & fonts
│   ├── demo/             # Live Lab — WebGPU/Canvas 2D fluid study
│   ├── launcher/         # Crimson Launcher — interactive bloody launcher showcase + BloodPool FX
│   └── atlas/            # Component Atlas — specimens, live workbenches, contrast & API explorer
├── scripts/
│   ├── assemble-site.sh  # Assemble _site/ for GitHub Pages (landing + demo + atlas + docs + assets)
│   ├── gen-docs.mjs      # Generate api.json, llms.txt and llms-full.txt from pkg/myblood
│   ├── build-nixos.sh    # NixOS LLVM IR + clang/pkg-config native builder (outputs to ./bin/)
│   ├── new-app.sh        # Project scaffolder (creates apps under examples/)
│   ├── run-demo.sh       # Demo launcher (studio|music|gallery|pulse|hybrid|cli, auto nix-shell)
│   ├── sync-mobile-example.sh # Keep examples/mobile/src/myblood_mobile synced with pkg/myblood-mobile
│   └── test-mobile.sh    # Verify mobile sync, workspace check, VM token tests, and native widget tests
├── api.json              # Generated machine-readable API catalog
├── llms.txt              # Generated agent usage guide
├── llms-full.txt         # Generated full API reference
├── shell.nix             # NixOS GUI build dependencies (Wayland, X11, HarfBuzz, wgpu)
├── shell-webview.nix     # NixOS WebKitGTK/GTK build shell for the WebView target
└── workspace.blood       # Blood workspace manifest
```

---

## Star History

<a href="https://www.star-history.com/#agnogad/myblood&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=agnogad/myblood&type=Date&theme=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=agnogad/myblood&type=Date" />
    <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=agnogad/myblood&type=Date" />
  </picture>
</a>
