@echo off
title History Vault AI Server
cd /d "%~dp0"

echo Checking if History Vault AI is already running on http://localhost:5000 ...
powershell -NoProfile -Command "try { $r = Invoke-WebRequest -Uri 'http://localhost:5000/api/health' -UseBasicParsing -TimeoutSec 2; if ($r.StatusCode -eq 200) { exit 0 } else { exit 1 } } catch { exit 1 }"
if %errorlevel%==0 (
    echo Server is already running. Opening browser...
    start "" "http://localhost:5000"
    exit /b 0
)

if not exist "dist-server\server\index.js" (
    echo Building History Vault AI for first launch...
    call npm run build
)

echo Starting History Vault AI server at http://localhost:5000 ...
start "" cmd /c "timeout /t 2 /nobreak >nul && start "" http://localhost:5000"
node dist-server/server/index.js
pause
