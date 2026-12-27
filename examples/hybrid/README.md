# MyBlood Hybrid Demo (`examples/hybrid`)

Demonstrates a **single shared `myblood.Bridge` contract** targeting both:

- **Native GPU (`RenderBackend.NativeWgpu`)** — GPUI/Rune-style desktop window via `ui.app.run` (`wgpu`)
- **Embedded WebView (`RenderBackend.WebView`)** — Electron/Tauri-style HTML/JS window using `WebViewRuntime`, `window.__myblood` IPC bootstrap, and generated JS/TS clients

## Run

```bash
# Run directly or via launcher
./scripts/run-demo.sh hybrid
blood run demo_hybrid.main

# Build standalone release binary (~314 KB, zero C FFI)
blood build demo_hybrid.main --release -o bin/demo-hybrid-app
./bin/demo-hybrid-app
```

## Scaffold a New Hybrid App

```bash
./scripts/new-app.sh --hybrid my_hybrid "My Hybrid App"
```
