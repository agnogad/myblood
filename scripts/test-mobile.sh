#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

./scripts/sync-mobile-example.sh --check
blood check
blood test pkg/myblood-mobile --engine vm
blood test examples/mobile/src --engine native
