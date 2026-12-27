# MyBlood Native WebView Hosts

MyBlood ships a **dual-mode** UI architecture:

- **Native GPU (`RenderBackend.NativeWgpu`)** — GPUI/Rune-style GPU rendering via Blood's `ui.app.run` (`Wayland/X11`, `HarfBuzz`, `FreeType`, `wgpu`).
- **Embedded WebView (`RenderBackend.WebView`)** — Electron/Tauri-style OS-embedded WebView paired with the pure-Blood `myblood.WebViewRuntime` and `myblood.Bridge` JSON-RPC layer.

## Linux (`webview_linux.c`)

Uses `webkit2gtk-4.1` and `gtk+-3.0`. Automatically detected by `scripts/build-nixos.sh`:

```bash
# Enter the optional WebKitGTK + wgpu NixOS shell
nix-shell shell-webview.nix --run "./scripts/build-nixos.sh demo_studio.main -o ./bin/demo-studio-app"
```

- When `webkit2gtk-4.1` and `gtk+-3.0` are installed (via `pkg-config`), `myblood_webview_is_available()` returns `1` and `myblood_webview_run()` opens a native WebKitGTK window with `window.__myblood` injected at document start.
- When those headers are absent, the shim compiles cleanly as a stub returning `0` from `myblood_webview_is_available()` and `127` from `myblood_webview_run()`, keeping native `wgpu` builds green.

## C ABI

```c
int32_t myblood_webview_is_available(void);
int32_t myblood_webview_run(const myblood_webview_opts_t* opts);
```

See [webview.blood](../webview.blood) for the Blood-side `WebViewConfig`, `WebViewRuntime`, `is_safe_webview_url`, `generate_ipc_bootstrap_js`, and `drain_js_scripts` APIs.
