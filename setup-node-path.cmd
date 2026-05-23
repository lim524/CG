@echo off
chcp 65001 >nul
set "NODE_DIR=C:\Program Files\nodejs"

echo ========================================
echo  ChatGame - Node.js PATH setup
echo ========================================
echo.

if not exist "%NODE_DIR%\node.exe" (
  echo [ERROR] Node.js not found at %NODE_DIR%
  echo Install: https://nodejs.org/  or  winget install OpenJS.NodeJS.LTS
  pause
  exit /b 1
)

echo [OK] Node works via full path:
"%NODE_DIR%\node.exe" -v
"%NODE_DIR%\npm.cmd" -v
echo.

powershell -NoProfile -Command "$p='C:\Program Files\nodejs'; $u=[Environment]::GetEnvironmentVariable('Path','User'); if ($u -notlike '*nodejs*') { [Environment]::SetEnvironmentVariable('Path', ($u.TrimEnd(';') + ';' + $p), 'User'); Write-Host '[OK] User PATH updated. Restart Cursor.' } else { Write-Host '[OK] nodejs already in User PATH. Restart Cursor if npm still fails.' }"

echo.
echo Open a NEW terminal in Cursor, then run:  node -v
echo Or double-click dev.cmd to start the app without fixing PATH.
echo.
pause
