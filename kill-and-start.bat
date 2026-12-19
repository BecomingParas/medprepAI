@echo off
echo ================================================
echo Stopping existing Node.js processes
echo ================================================

REM Kill all node processes (use with caution!)
taskkill /F /IM node.exe /T 2>nul

echo.
echo Waiting 3 seconds...
timeout /t 3 /nobreak >nul

echo.
echo ================================================
echo Starting Backend Server
echo ================================================
echo.

cd /d "%~dp0"
start "MedPrep Backend" cmd /k "yarn dev:backend"

echo.
echo Backend is starting in a new window...
echo Check the new window for status.
echo.
echo ================================================
echo Done!
echo ================================================
echo.
echo To start frontend, run: yarn dev:frontend
echo.
pause
