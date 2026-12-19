@echo off
echo ========================================
echo GraphQL Codegen - MedPrep AI
echo ========================================
echo.

echo [1/3] Checking if backend is running...
netstat -ano | findstr ":3333" | findstr "LISTENING" >nul
if %errorlevel% neq 0 (
    echo ERROR: Backend is not running on port 3333!
    echo.
    echo Please start backend first:
    echo    npx nx serve backend
    echo.
    pause
    exit /b 1
)

echo [OK] Backend is running
echo.

echo [2/3] Testing GraphQL endpoint...
curl -s -X POST http://localhost:3333/graphql -H "Content-Type: application/json" -d "{\"query\":\"{ __typename }\"}" >nul
if %errorlevel% neq 0 (
    echo ERROR: Backend is not responding!
    echo.
    pause
    exit /b 1
)

echo [OK] GraphQL endpoint responding
echo.

echo [3/3] Running code generation...
cd libs\contracts
call yarn codegen

echo.
echo ========================================
if %errorlevel% equ 0 (
    echo SUCCESS! Types generated in libs/contracts/src/generated/
) else (
    echo FAILED! Check errors above
)
echo ========================================
echo.
pause
