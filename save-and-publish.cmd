@echo off
rem Saves your changes in Git and pushes them. The host then rebuilds and publishes the site by itself.
cd /d "%~dp0"
git status --short
echo.
set /p MSG=In a few words, what did you change?
git add -A
git commit -m "%MSG%"
git push
echo.
pause
