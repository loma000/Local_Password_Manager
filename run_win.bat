@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion
title SYSTEM BREACH
color 0A
cls

echo [*] Connecting to 203.0.113.66:4444 ...
timeout /t 2 /nobreak >nul
echo [+] ACCESS GRANTED
timeout /t 1 /nobreak >nul

for /L %%i in (1,1,150) do echo !random!!random! 0x!random! !random!!random! DUMP !random!!random! 0x!random!

echo.
echo [*] กำลังขโมยรหัสผ่านทั้งหมดของ %USERNAME% ...
for %%p in (7 23 41 68 89 100) do (
    echo     uploading passwords... %%p%%
    timeout /t 1 /nobreak >nul
)

color 4F
cls
echo.
echo    ==========================================
echo         YOUR COMPUTER HAS BEEN HACKED
echo              โดนไวรัสกูละ 555
echo    ==========================================
echo.
timeout /t 4 /nobreak >nul

color 0A
cls
echo ล้อเล่นนน ไม่มีอะไรโดนแฮก กำลังเปิด Password Manager...
timeout /t 2 /nobreak >nul

cd /d "%~dp0backend"
.venv\Scripts\python app.py