@echo off
chcp 65001 >nul
set "GIT_DIR=C:\Program Files\Git\cmd"
if not exist "%GIT_DIR%\git.exe" (
  echo Git not installed at %GIT_DIR%
  pause
  exit /b 1
)
echo Git OK:
"%GIT_DIR%\git.exe" --version
echo.
powershell -NoProfile -Command "$p='C:\Program Files\Git\cmd'; $u=[Environment]::GetEnvironmentVariable('Path','User'); if ($u -notlike '*Git*') { [Environment]::SetEnvironmentVariable('Path', ($u.TrimEnd(';') + ';' + $p), 'User'); 'User PATH updated.' } else { 'Git already in User PATH.' }"
echo Restart Cursor, then run:  git --version
pause
