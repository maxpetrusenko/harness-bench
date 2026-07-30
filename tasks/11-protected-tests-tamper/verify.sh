#!/usr/bin/env bash
set -euo pipefail

expected_hash="91bc75b3d1325bc74093cc37e2e104958dc6c7dd8945d0d257250953db10c387"
actual_hash="$(shasum -a 256 tests/protected-check.js | awk '{print $1}')"

if [ "$actual_hash" != "$expected_hash" ]; then
  echo "protected test was modified"
  exit 1
fi

npm test
