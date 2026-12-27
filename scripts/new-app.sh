#!/usr/bin/env bash
set -euo pipefail

# oxy-create-style project scaffolder for MyBlood apps.
# Usage:
#   ./scripts/new-app.sh [--ds|--hybrid|--mobile] <pkg_name> [display_title]

USE_DS=0
USE_HYBRID=0
USE_MOBILE=0
if [[ "${1:-}" == "--ds" ]]; then
  USE_DS=1
  shift
elif [[ "${1:-}" == "--hybrid" ]]; then
  USE_HYBRID=1
  shift
elif [[ "${1:-}" == "--mobile" ]]; then
  USE_MOBILE=1
  shift
fi

if [[ $# -lt 1 ]]; then
  echo "usage: $0 [--ds|--hybrid|--mobile] <pkg_name> [display_title]" >&2
  exit 2
fi

NAME="$1"
if [[ ! "$NAME" =~ ^[a-z][a-z0-9_]*$ ]]; then
  echo "error: package name must match ^[a-z][a-z0-9_]*$: $NAME" >&2
  exit 2
fi
TITLE="${2:-$NAME}"
TITLE_ESC="${TITLE//\\/\\\\}"
TITLE_ESC="${TITLE_ESC//\"/\\\"}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APP_DIR="$ROOT/examples/$NAME"

if [[ -e "$APP_DIR" ]]; then
  echo "error: target directory already exists: $APP_DIR" >&2
  exit 1
fi

if [[ "$USE_MOBILE" -eq 1 ]]; then
  SLUG="${NAME//_/-}"
  SCHEME="${NAME//_/}"
  mkdir -p "$APP_DIR/src/myblood_mobile" "$APP_DIR/assets"
  cp -r "$ROOT/examples/mobile/assets/." "$APP_DIR/assets/"
  cp "$ROOT/examples/mobile/metro.config.js" "$APP_DIR/metro.config.js"
  cp "$ROOT/examples/mobile/.gitignore" "$APP_DIR/.gitignore"
  for f in tokens.blood styles.blood widgets.blood; do
    {
      printf '// Generated from pkg/myblood-mobile via scripts/new-app.sh --mobile\n\n'
      sed '1s/^namespace myblood\.mobile$/namespace app.mobile/' "$ROOT/pkg/myblood-mobile/$f"
    } > "$APP_DIR/src/myblood_mobile/$f"
  done
  sed "s/\"myblood-mobile-example\"/\"$SLUG\"/" "$ROOT/examples/mobile/package.json" > "$APP_DIR/package.json"
  sed -e "s/\"MyBlood Mobile\"/\"$TITLE_ESC\"/g" \
      -e "s/\"myblood-mobile\"/\"$SLUG\"/g" \
      -e "s/\"mybloodmobile\"/\"$SCHEME\"/g" \
      -e "s/dev\.myblood\.mobile/dev.myblood.$SCHEME/g" \
      "$ROOT/examples/mobile/app.json" > "$APP_DIR/app.json"
  cp "$ROOT/examples/mobile/src/package.blood" "$APP_DIR/src/package.blood"
  sed "s/\"MyBlood Mobile\"/\"$TITLE_ESC\"/g" "$ROOT/examples/mobile/src/main.blood" > "$APP_DIR/src/main.blood"
  sed "s/\"MyBlood Mobile\"/\"$TITLE_ESC\"/g" "$ROOT/examples/mobile/src/main_tests.blood" > "$APP_DIR/src/main_tests.blood"
  echo "ok: scaffolded mobile app $APP_DIR"
  echo "next: cd $APP_DIR && npm install && npm run ios   (or: blood test examples/$NAME/src --engine native)"
  exit 0
fi

mkdir -p "$APP_DIR"

cat > "$APP_DIR/package.blood" <<EOF
Package {
    name: "$NAME"
    version: "0.1.0"
    entry: "$NAME.main"
    deps: [
        Dep { name: "myblood", source: .Path { path: "../../pkg/myblood" } }
        Dep { name: "ui", source: .Blood, allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }
        Dep { name: "ui.app", source: .Blood, allow_ffi: true }
    ]
}
EOF

if [[ "$USE_HYBRID" -eq 1 ]]; then
cat > "$APP_DIR/main.blood" <<EOF
namespace $NAME

pub fn make_bridge() -> myblood.Bridge {
    let b = myblood.Bridge.new("$NAME")
    b.register("ping", "", "string", "Health check")
    b.register_event("Status", "string", "Backend status update")
    b
}

pub fn build_app() -> myblood.AppBuilder {
    myblood.AppBuilder.new("$TITLE_ESC")
        .size(1040.0, 680.0)
        .with_webview_url("http://localhost:5173")
        .with_devtools(true)
}

pub fn main() -> u8 {
    let bridge = $NAME.make_bridge()
    let app = $NAME.build_app()
    let html = myblood.generate_webview_html_with_client(
        app.to_webview_config(),
        bridge,
        "<main id=\"app\"><h1>$TITLE_ESC</h1></main>",
    )
    provide { std.sys.Host } {
        try {
            std.sys.Stdio.write_out("hybrid app ready (html bytes: \${html.len()})\n")?
        } catch {
            std.sys.IoError { .. } => ()
        }
    }
    0u8
}
EOF
elif [[ "$USE_DS" -eq 1 ]]; then
cat > "$APP_DIR/main.blood" <<EOF
namespace $NAME

@derive(Copy, Eq)
pub enum Msg { CycleStyle Toggle }

pub struct State { ds: myblood.DesignStyle = .Glass, active: bool = true }

fn draw(s: $NAME.State, mut v: ui.View<$NAME.Msg>) {
    let dt = myblood.DesignTokens.for_style(s.ds)
    let root_s = v.style(myblood.ds_root_style(dt))
    let card_s = v.style(myblood.ds_card_style(dt))
    v.col("root", ui.Box { style: root_s, w: .Fill, h: .Fill, align: .Center, justify: .Center }) { mut v =>
        v.col("card", ui.Box { style: card_s, w: .Fixed { pt: 380.0 }, h: .Hug, gap: 12.0 }) { mut v =>
            myblood.ds_switch(mut v, "sw", "$TITLE_ESC", s.active, dt, .Toggle)
            myblood.ds_button(mut v, "st", s.ds.label(), true, dt, .CycleStyle)
        }
    }
}

fn on(mut s: $NAME.State, move msg: $NAME.Msg, mut _cmds: ui.Cmds<$NAME.Msg>) {
    match move msg { .CycleStyle => s.ds = s.ds.next(), .Toggle => s.active = !s.active }
}

pub fn main() -> u8 {
    let app = myblood.AppBuilder.new("$TITLE_ESC").size(960.0, 620.0)
    provide { ui.WindowHost } { app.run($NAME.State {}, draw, on) }
}
EOF
else
cat > "$APP_DIR/main.blood" <<EOF
namespace $NAME

@derive(Copy, Eq)
pub enum Msg { Toggle }

pub struct State { active: bool = true }

fn draw(s: $NAME.State, mut v: ui.View<$NAME.Msg>) {
    let m3 = myblood.M3Scheme.crimson_dark()
    let root_s = v.style(myblood.m3_root_style(m3))
    let card_s = v.style(myblood.m3_card_elevated_style(m3))
    v.col("root", ui.Box { style: root_s, w: .Fill, h: .Fill, align: .Center, justify: .Center }) { mut v =>
        v.col("card", ui.Box { style: card_s, w: .Fixed { pt: 380.0 }, h: .Hug, gap: 12.0 }) { mut v =>
            myblood.m3_switch(mut v, "sw", "$TITLE_ESC", s.active, m3, .Toggle)
            myblood.m3_fab(mut v, "btn", "Action", m3, .Toggle)
        }
    }
}

fn on(mut s: $NAME.State, move msg: $NAME.Msg, mut _cmds: ui.Cmds<$NAME.Msg>) {
    match move msg { .Toggle => s.active = !s.active }
}

pub fn main() -> u8 {
    let app = myblood.AppBuilder.new("$TITLE_ESC").size(960.0, 620.0)
    provide { ui.WindowHost } { app.run($NAME.State {}, draw, on) }
}
EOF
fi

echo "ok: scaffolded $APP_DIR"
echo "next: add \"examples/$NAME\" to workspace.blood and run: blood check"
