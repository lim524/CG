@echo off
set "NODE_DIR=C:\Program Files\nodejs"
if not exist "%NODE_DIR%\npm.cmd" (
  echo Node.js not found at "%NODE_DIR%"
  echo Install from https://nodejs.org/ and run again.
  pause
  exit /b 1
)
cd /d "%~dp0"
"%NODE_DIR%\npm.cmd" install
echo.
echo Done. Double-click dev.cmd or run: npm run dev
pause
