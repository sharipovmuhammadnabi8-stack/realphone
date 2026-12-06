@echo off
chcp 65001 >nul
cd /d "%~dp0"
title RealPhone - Paroli navi admin
echo.
echo   Paroli navi admin. Parol hangomi navishtan bo * nishon doda meshavad.
echo.
node --env-file-if-exists=.env scripts\reset-admin.js
echo.
pause
