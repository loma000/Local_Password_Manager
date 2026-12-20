#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

# --- frontend ---
cd frontend
[ -d node_modules ] || npm install
npm run build
cd ..

# --- backend ---
cd backend
if [ ! -d .venv ]; then
  python3 -m venv .venv
  source .venv/bin/activate
  pip install -r requirements.txt
  # Linux เท่านั้น: ติดตั้งตัวแสดงผลให้ pywebview
  if [ "$(uname)" = "Linux" ]; then pip install "pywebview[qt]"; fi
else
  source .venv/bin/activate
fi

python3 app.py