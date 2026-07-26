@echo off
setlocal
cd /d "%~dp0"
title OrbitLabs 6.0 - Jovian Frontier Phase 7.2 Stabilized Flight Control
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-local.ps1"
if errorlevel 1 (
  echo.
  echo The launcher encountered an error.
  pause
)
endlocal
