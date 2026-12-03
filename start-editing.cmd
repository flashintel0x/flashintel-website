@echo off
rem Starts the live preview. Edit files in src and public, save, and the browser tab reloads by itself.
cd /d "%~dp0"
set "NODE=%~dp0..\.runtime\toolchain\node-v24.21.0-win-x64\node.exe"
if not exist "%NODE%" set "NODE=node"
"%NODE%" dev.mjs 4174 --open
pause
