#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
echo "Serving Little Hero HTML5 on http://localhost:8104"
python3 -m http.server 8104
