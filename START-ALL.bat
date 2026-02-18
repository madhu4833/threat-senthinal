@echo off
echo Starting Threat Sentinel System...

echo Starting Backend Server (Port 8081)...
start "Threat Sentinel Server" cmd /k "cd server && npm run dev"

timeout /t 5

echo Starting Dashboard (Port 5173)...
start "Threat Sentinel Dashboard" cmd /k "npm run dev"

echo.
echo ===================================================
echo Threat Sentinel is running!
echo Dashboard: http://localhost:5173
echo API Server: http://localhost:8081
echo.
echo To install the extension:
echo 1. Open Chrome/Edge and go to chrome://extensions
echo 2. Enable "Developer mode" (top right)
echo 3. Click "Load unpacked"
echo 4. Select the "browser-extension" folder in this project
echo ===================================================
pause