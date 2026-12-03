@echo off
rem Builds the public version for flashintel.net, checks it, and opens the dist folder to upload.
cd /d "%~dp0"
set "NODE=%~dp0..\.runtime\toolchain\node-v24.21.0-win-x64\node.exe"
if not exist "%NODE%" set "NODE=node"
"%NODE%" build.mjs --prod
if errorlevel 1 goto :failed
"%NODE%" check.mjs --prod
if errorlevel 1 goto :failed
echo.
echo Ready. Upload everything inside the dist folder to the host for flashintel.net.
explorer "%~dp0dist"
goto :done
:failed
echo.
echo Stopped. Fix the problems listed above, then run this file again.
:done
pause
