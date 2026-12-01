#!/usr/bin/env bash
set -euo pipefail
ROOT="${1:-.}"
exec node "$ROOT/ship/scripts/ci.mjs" validate "$ROOT" "${@:2}"
