@echo off
echo Starting MedPrep AI Backend...
echo.

cd /d %~dp0

echo Building backend...
call npx nx build backend
if errorlevel 1 (
    echo Build failed!
    pause
    exit /b 1
)

echo.
echo Starting server on http://localhost:3333/graphql
echo Press Ctrl+C to stop
echo.

node apps\backend\dist\main.js
