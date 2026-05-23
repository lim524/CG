# ChatGame dev server (works even when npm is not in PATH)
$nodeDir = "C:\Program Files\nodejs"
$npm = Join-Path $nodeDir "npm.cmd"

if (-not (Test-Path $npm)) {
  Write-Host "Node.js not found. Install from https://nodejs.org/" -ForegroundColor Red
  exit 1
}

Set-Location $PSScriptRoot
& $npm run dev
