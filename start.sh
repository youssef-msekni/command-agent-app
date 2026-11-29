#!/usr/bin/env bash
# One-command launcher for macOS / Linux
set -e
cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js >= 18.18 is required: https://nodejs.org"; exit 1
fi

[ -f .env ] || { cp .env.example .env; echo "Created .env -> open it and put your GOOGLE_GENERATIVE_AI_API_KEY, then re-run."; exit 0; }
[ -d node_modules ] || npm install

npm start
