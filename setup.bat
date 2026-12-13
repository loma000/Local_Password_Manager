@echo off
cd frontend
pnpm install
pnpm build
cd ..
cd backend
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
