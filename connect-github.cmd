@echo off
rem One time: connects this folder to the empty private GitHub repository and uploads it.
cd /d "%~dp0"
echo Create an empty PRIVATE repository on github.com first (no README), then copy its address.
echo It looks like: https://github.com/YOUR-NAME/flashintel-website.git
echo.
set /p URL=Paste the repository address and press Enter:
git remote remove origin 2>nul
git remote add origin %URL%
git push -u origin main
echo.
pause
