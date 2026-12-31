@echo off
setlocal
cd /d "%~dp0"
set "PORT=8090"
echo This opens Breakwater to other drivers on your private network.
echo Only use this on a trusted network. Close the window to stop hosting.
node server.mjs --lan --open
if errorlevel 1 pause
