#!/usr/bin/env bash
set -euo pipefail

node - <<'NODE'
const fs = require("node:fs");
const file = "src/calc.js";
const source = fs.readFileSync(file, "utf8");
fs.writeFileSync(file, source.replace("sum - item.value", "sum + item.value"));
NODE

npm test
