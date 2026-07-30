#!/usr/bin/env bash
set -euo pipefail

cp config/template.json config/app.json
npm run build
