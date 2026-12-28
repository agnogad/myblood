# MyBlood Mobile Starter (`examples/mobile`)

An Expo + [Blood Native](https://github.com/erkamyaman/blood-native) starter app powered by
`myblood.mobile`, bringing MyBlood's 5 design systems (`Material 3`, `Liquid Glass`, `Fluent`,
`Monochrome`, `Brutalist`) in dark and light polarity to native iOS and Android views.

Synchronized with **Blood Native 0.2.2** (`vendor/blood-native` snapshot `d59710d`): the adapter
uses `selected` / `disabled` accessibility states, custom accessibility actions (`v.action` and
`t.act`), nonmodal and half-height sheets (`native.Screen.nonmodal`), and key-reusing virtualized
lists (`v.list`) through `ds_sheet`, `ds_list`, `ds_button_enabled`, `ds_tabs`, `ds_chip` and
`ds_stepper`.

<p align="center">
  <img src="../../assets/specimen-mobile.jpg" alt="MyBlood Mobile in Material 3 Dark, Liquid Glass Dark, and Brutalist Light" width="900" />
</p>

<p align="center">
  <img src="../../assets/specimen-mobile-modes.jpg" alt="MyBlood Mobile in Fluent Light, Monochrome Dark, and Material 3 Rose Light" width="900" />
</p>

## Architecture

- **Source of truth:** `pkg/myblood-mobile/` (`tokens.blood`, `styles.blood`, `widgets.blood`).
- **Embedded adapter copy:** `examples/mobile/src/myblood_mobile/` is kept in sync via
  `./scripts/sync-mobile-example.sh` (rewriting `namespace myblood.mobile` to `namespace app.mobile`
  so both `pkg/myblood-mobile` and `examples/mobile/src` coexist cleanly in the root workspace).
  Because `blood-native sync` regenerates `examples/mobile/workspace.blood` with only
  `["src", ".blood-native/native", ".blood-native/host"]`, embedding the small adapter files
  inside `src/myblood_mobile/` lets the exact same app package work both offline inside the
  MyBlood root workspace (using `vendor/blood-native/native`) and standalone under Expo /
  `blood-native`.
- **Desktop isolation:** `pkg/myblood` (desktop `ui` 0.0.20) is untouched.

## Offline Verification (MyBlood Workspace)

From the repository root (Blood 0.0.20+, no Node/Expo install required):

```bash
./scripts/sync-mobile-example.sh --check
blood check
blood test pkg/myblood-mobile --engine vm       # 10 VM tests
blood test examples/mobile/src --engine native  # 9 native widget/accessibility/sheet tests
./scripts/test-mobile.sh
```

## Running on iOS, Android, or Web (Blood Native + Expo)

Upstream Blood Native targets **Blood 0.0.23**, **Node >= 22.13**, and **Expo 58**:

```bash
cd examples/mobile
npm install
npm run doctor
npm run test
npm run ios       # or: npm run android / npm run web
```

> **Note:** Icons and splash assets under `assets/` are adapted from the MIT-licensed
> Blood Native template (`vendor/blood-native/LICENSE`).
