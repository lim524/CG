@echo off
set "GIT=C:\Program Files\Git\cmd\git.exe"
if not exist "%GIT%" (
  echo Git not found. Install from https://git-scm.com/download/win
  pause
  exit /b 1
)
cd /d "%~dp0"
"%GIT%" %*
