#!/usr/bin/env bash
# Build the UI (first run installs packages), set up the Python venv, then start the app.
# macOS: pywebview uses the built-in Cocoa WebKit.
# Linux: pywebview uses GTK + WebKit2 from the system (the Qt backend crashes on newer PyQt6).
set -euo pipefail
cd "$(dirname "$0")"

IS_LINUX=0
[ "$(uname)" = "Linux" ] && IS_LINUX=1

if [ "$IS_LINUX" = 1 ]; then
  if ! python3 -c "import gi; gi.require_version('Gtk', '3.0'); gi.require_version('WebKit2', '4.1')" 2>/dev/null; then
    echo "Missing GTK/WebKit2 for the desktop window. Install them first:"
    echo
    echo "  sudo apt install python3-gi python3-gi-cairo gir1.2-gtk-3.0 gir1.2-webkit2-4.1"
    echo
    exit 1
  fi
  export PYWEBVIEW_GUI=gtk
fi

echo "[1/3] Building frontend..."
cd frontend
[ -d node_modules ] || npm install
npm run build
cd ..

echo "[2/3] Preparing backend..."
cd backend
# On Linux the venv must see the system's python3-gi, so it is created with --system-site-packages.
# An older venv made without it (e.g. the Qt setup) is rebuilt.
if [ "$IS_LINUX" = 1 ] && [ -d .venv ] && ! grep -q "include-system-site-packages = true" .venv/pyvenv.cfg; then
  echo "Rebuilding .venv for GTK..."
  rm -rf .venv
fi
if [ ! -d .venv ]; then
  if [ "$IS_LINUX" = 1 ]; then
    python3 -m venv --system-site-packages .venv
  else
    python3 -m venv .venv
  fi
  . .venv/bin/activate
  pip install -r requirements.txt
else
  . .venv/bin/activate
fi

echo "[3/3] Starting Loma Vault..."
python app.py
