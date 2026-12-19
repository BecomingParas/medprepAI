@echo off
echo Starting MedPrep AI Frontend...
echo.

cd /d %~dp0

echo Building libraries first...
call npx nx run-many --target=build --projects=shared,contracts,database,auth --parallel
if errorlevel 1 (
    echo Library build failed!
    pause
    exit /b 1
)

echo.
echo Starting Next.js on http://localhost:3000
echo Press Ctrl+C to stop
echo.

cd apps\frontend
call npx next dev
