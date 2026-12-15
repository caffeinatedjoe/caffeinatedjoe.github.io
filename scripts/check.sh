#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

python3 -m py_compile scripts/prebuild.py
python3 scripts/prebuild.py
bundle exec jekyll build

if grep -q '&lt;/section&gt;' _site/index.html 2>/dev/null; then
  echo "check failed: home page has escaped markup (kramdown/HTML issue)" >&2
  exit 1
fi

echo "check passed: prebuild + jekyll build"