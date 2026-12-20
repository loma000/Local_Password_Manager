@echo off
setlocal
cd /d "%~dp0"

rem --- frontend: ติดตั้งและ build ---
pushd frontend
if not exist node_modules (
  echo Installing frontend packages...
  call npm install || goto :error
)
echo Building frontend...
call npm run build || goto :error
popd

rem --- backend: venv + packages ---
pushd backend
if not exist .venv (
  echo Creating virtual environment...
  python -m venv .venv || goto :error
  call .venv\Scripts\activate
  pip install -r requirements.txt || goto :error
) else (
  call .venv\Scripts\activate
)

echo Starting password manager...
python app.py
popd
exit /b 0

:error
echo.
echo Setup failed. See the message above.
pause
exit /b 1