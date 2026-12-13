@echo off
cd /d "%~dp0frontend" || goto :error
call pnpm install || goto :error
call pnpm build || goto :error

cd /d "%~dp0backend" || goto :error
python -m venv .venv || goto :error
.venv\Scripts\python -m pip install -r requirements.txt || goto :error

echo.
echo Setup complete. Run run_win.bat to start.
pause
exit /b 0

:error
echo.
echo Setup failed. See the error above.
pause
exit /b 1