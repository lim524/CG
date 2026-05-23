@echo off
chcp 65001 >nul
echo === Node.js check ===
echo.
echo [1] Full path test:
if exist "C:\Program Files\nodejs\node.exe" (
  "C:\Program Files\nodejs\node.exe" -v
  "C:\Program Files\nodejs\npm.cmd" -v
  echo   OK - Node is installed
) else (
  echo   FAIL - Install Node.js from https://nodejs.org/
)
echo.
echo [2] PATH command test:
where node 2>nul
if errorlevel 1 echo   node: NOT in PATH
where npm 2>nul
if errorlevel 1 echo   npm: NOT in PATH
echo.
echo [3] Current PATH ^(node related^):
echo %PATH% | findstr /i node
if errorlevel 1 echo   ^(no nodejs in PATH^)
echo.
pause
