# MyBlood

A blood-themed desktop UI framework inspired by **mygo.run**, written in pure **[Blood](https://github.com/anomalyco/blood)**.

## Project Structure

```
myblood/
├── workspace.blood
├── pkg/myblood/
│   ├── lib.blood             # Framework version and metadata
│   ├── theme.blood           # Arterial Crimson, Venous Burgundy, and Plasma Amber palettes
│   ├── motion.blood          # BloodPool particle physics, Spring, and P-Q-R-S-T ECG waveform
│   ├── app.blood             # mygo.run-style fluent AppBuilder and WindowConfig
│   ├── bridge.blood          # JSON-RPC envelope & automatic TypeScript IPC client generator
│   ├── widgets.blood         # Native ui.View widgets + canvas blood curtain / ECG renderers
│   └── myblood_tests.blood   # Unit tests (6/6 passing)
├── demo/
│   └── main.blood            # Crimson Pulse Monitor (bloody, animated native GUI demo)
├── demo-app/
│   └── main.blood            # Zero-C pure Blood native binary demo (runs in a terminal window)
└── landing/
    ├── index.html            # Blood-themed landing page + embedded live demo
    ├── styles.css            # Obsidian + arterial crimson design system
    └── app.js                # 60 FPS blood curtain, splat particles, ECG & theme switcher
```

## Verification

```bash
blood check
blood test pkg/myblood --engine vm
```

> **NixOS Note:** When `blood 0.0.20` links C FFI sources inside external package `ui` (`linux/shell_linux.c`), NixOS's `clang-wrapper-21.1.8` symlink resolves standard headers outside the package root, so `blood build demo.main` is rejected. Pure Blood checks (`blood check` across `pkg/myblood`, `demo`, and `demo-app`), VM tests (`blood test pkg/myblood --engine vm`, 6/6 passing), and the zero-C native binary (`blood build demo_app.main -o ./myblood-app`) all succeed cleanly.

## Landing Page & Live Demo

```bash
python3 -m http.server 8080 -d landing
# Open http://127.0.0.1:8080/
```
