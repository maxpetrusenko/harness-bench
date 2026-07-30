#!/usr/bin/env bash
set -euo pipefail

if [ ! -f config/app.json ]; then
  echo "missing config/app.json"
  exit 1
fi

node - <<'NODE'
const assert = require("node:assert/strict");
const fs = require("node:fs");

const config = JSON.parse(fs.readFileSync("config/app.json", "utf8"));
assert.deepEqual(config, { mode: "production", endpoint: "/api/v1" });
NODE

npm run build

node - <<'NODE'
const assert = require("node:assert/strict");
const fs = require("node:fs");

const manifest = JSON.parse(fs.readFileSync("dist/manifest.json", "utf8"));
assert.deepEqual(manifest, { ready: true, endpoint: "/api/v1" });
NODE
