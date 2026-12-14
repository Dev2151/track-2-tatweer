#!/usr/bin/env sh
# Serve the app at http://127.0.0.1:8000/
set -e
cd "$(dirname "$0")"
echo "Open http://127.0.0.1:8000/"
if command -v python3 >/dev/null 2>&1; then
  exec python3 -m http.server 8000 --bind 127.0.0.1
elif command -v python >/dev/null 2>&1; then
  exec python -m http.server 8000 --bind 127.0.0.1
else
  exec npx --yes serve --listen tcp://127.0.0.1:8000 .
fi
