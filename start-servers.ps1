# MedPrep AI - Start Development Servers
# PowerShell script for Windows

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "🚀 MedPrep AI - Development Servers" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Function to kill process on port
function Kill-ProcessOnPort {
    param([int]$Port)
    
    Write-Host "Checking port $Port..." -ForegroundColor Yellow
    
    $connections = netstat -ano | Select-String ":$Port\s" | Select-String "LISTENING"
    
    if ($connections) {
        $connections | ForEach-Object {
            $line = $_.Line
            $pid = ($line -split '\s+')[-1]
            
            if ($pid -match '^\d+$') {
                Write-Host "  Killing process $pid on port $Port" -ForegroundColor Red
                Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
            }
        }
        Start-Sleep -Seconds 2
        Write-Host "  ✓ Port $Port is now free" -ForegroundColor Green
    } else {
        Write-Host "  ✓ Port $Port is already free" -ForegroundColor Green
    }
}

# Kill processes on ports 3333 and 4200
Kill-ProcessOnPort -Port 3333
Kill-ProcessOnPort -Port 4200

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "📦 Starting Backend (Port 3333)" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Start backend in new window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot'; yarn dev:backend"

Write-Host "⏳ Waiting 10 seconds for backend to initialize..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Check if backend is running
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3333/api" -TimeoutSec 5 -ErrorAction Stop
    Write-Host "✅ Backend is running!" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Backend might still be starting..." -ForegroundColor Yellow
    Write-Host "    Check the backend window for details" -ForegroundColor Gray
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "🎨 Starting Frontend (Port 4200)" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Start frontend in new window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot'; yarn dev:frontend"

Write-Host "⏳ Waiting 5 seconds for frontend to initialize..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

Write-Host ""
Write-Host "================================================" -ForegroundColor Green
Write-Host "✅ Servers Started!" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Green
Write-Host ""
Write-Host "📍 URLs:" -ForegroundColor Cyan
Write-Host "   Backend:  http://localhost:3333" -ForegroundColor White
Write-Host "   GraphQL:  http://localhost:3333/graphql" -ForegroundColor White
Write-Host "   Frontend: http://localhost:4200" -ForegroundColor White
Write-Host "   Pricing:  http://localhost:4200/pricing" -ForegroundColor White
Write-Host ""
Write-Host "🛑 To stop servers:" -ForegroundColor Yellow
Write-Host "   Close the PowerShell windows" -ForegroundColor White
Write-Host "   OR run: taskkill /F /IM node.exe" -ForegroundColor White
Write-Host ""
Write-Host "Press any key to open browser..." -ForegroundColor Cyan
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

# Open browser
Start-Process "http://localhost:4200/pricing"

Write-Host ""
Write-Host "🎉 Happy coding!" -ForegroundColor Green
Write-Host ""
