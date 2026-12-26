@echo off
setlocal
cd /d "%~dp0"
set "mode=start"
if /i "%~1"=="clear" set "mode=clear"
if /i "%~1"=="once" set "mode=once"
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0Connect-Suvadu.ps1" -Mode %mode%
set "result=%errorlevel%"
if "%~1"=="" pause
exit /b %result%
