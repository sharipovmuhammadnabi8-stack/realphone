@echo off
chcp 65001 >nul
cd /d "%~dp0"
title RealPhone - Pajvand baroi internet

rem Agar server kor namekunad, onro dar ravzanai alohida og'oz mekunem
powershell -NoProfile -Command "if (-not (Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue)) { exit 1 }"
if errorlevel 1 (
  echo Server og'oz meshavad...
  start "RealPhone server" cmd /k "npm start"
  timeout /t 3 >nul
)

echo.
echo ============================================================
echo   Chand soniya sabr kuned. Dar poyon pajvande monandi
echo   https://....trycloudflare.com  paydo meshavad.
echo   HAMONRO ba odamon firisted.
echo.
echo   Ravzanaro NAPUSHED - pas az pushidan pajvand kor namekunad.
echo ============================================================
echo.
npx -y cloudflared tunnel --url http://localhost:3000 --no-autoupdate
pause
