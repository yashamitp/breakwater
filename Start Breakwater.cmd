@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Multiplayer needs Node.js. Opening offline play instead.
  start "" "%~dp0Breakwater.html"
  exit /b
)
set "PORT=8089"
set "HOST=127.0.0.1"
node -e "fetch('http://127.0.0.1:8089/').then(r=>r.text()).then(t=>process.exit(t.includes('Breakwater')?0:1)).catch(()=>process.exit(1))"
if not errorlevel 1 (
  start "" "http://127.0.0.1:8089/"
  exit /b
)
echo Keep this window open while playing. Press Ctrl+C to shut down the local server.
node server.mjs --open
if errorlevel 1 pause
