# Vendored Blood Native runtime

This directory contains a source snapshot of the Blood `native` package from
[`erkamyaman/blood-native`](https://github.com/erkamyaman/blood-native), used by
MyBlood's optional mobile target (`myblood.mobile` and `examples/mobile`).

- Upstream commit: `d59710d488156f813edd339dabb127d3f6e6f8d7` (2026-12-28, npm **0.2.2**)
- Upstream path: `blood/native/`
- License: MIT (see `LICENSE`)

Only the Blood runtime package is vendored here. The Expo/React Native host and
CLI live in the upstream `blood-native` npm package and are declared by the
example app's `package.json` (`"blood-native": "^0.2.2"`).

Upstream targets Blood **0.0.23** and Node **>= 22.13**. The vendored runtime is
kept compatible with MyBlood's pinned Blood 0.0.20 toolchain so the repository's
`blood check` and native test runs work without network access. The snapshot
includes Blood Native 0.2.2's `selected`/`disabled` accessibility states,
`v.action` custom accessibility actions, `nonmodal` sheets, and key-reusing
virtualized lists; all 249 vendored native tests pass under Blood 0.0.20.
