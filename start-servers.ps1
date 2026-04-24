# B-LOOP Server Startup Script
# Starts both API server and Web Portal

Write-Host "Starting B-LOOP System..." -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Yellow

# Start API Server in background
Write-Host "Starting API Server (Port 3000)..." -ForegroundColor Cyan
$apiJob = Start-Job -ScriptBlock {
    Set-Location "$PSScriptRoot\api"
    & node server.js
}

# Wait a moment for API server to initialize
Start-Sleep -Seconds 2

# Start Web Portal in background
Write-Host "Starting Web Portal (Port 3001)..." -ForegroundColor Cyan
$webJob = Start-Job -ScriptBlock {
    Set-Location "$PSScriptRoot\web-portal"
    & node server.js
}

# Wait for servers to start
Start-Sleep -Seconds 3

# Check if servers are running
Write-Host "`nChecking server status..." -ForegroundColor Yellow

try {
    $apiHealth = Invoke-WebRequest -Uri "http://localhost:3000/health" -Method GET -TimeoutSec 5
    Write-Host "SUCCESS: API Server running on port 3000" -ForegroundColor Green
} catch {
    Write-Host "ERROR: API Server failed to start" -ForegroundColor Red
}

try {
    $webHealth = Invoke-WebRequest -Uri "http://localhost:3001/health" -Method GET -TimeoutSec 5
    Write-Host "SUCCESS: Web Portal running on port 3001" -ForegroundColor Green
} catch {
    Write-Host "ERROR: Web Portal failed to start" -ForegroundColor Red
}

Write-Host "`nB-LOOP System Started Successfully!" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Yellow
Write-Host "OEM Dashboard: http://localhost:3001/oem-dashboard" -ForegroundColor White
Write-Host "API Health: http://localhost:3000/health" -ForegroundColor White
Write-Host "Press Ctrl+C to stop all servers" -ForegroundColor Gray

# Keep the script running to maintain background jobs
Write-Host "`nBackground jobs running:" -ForegroundColor Cyan
Get-Job | Format-Table -Property Id, Name, State

# Wait for user to stop
Write-Host "`nPress any key to stop servers..." -ForegroundColor Yellow
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

# Clean up jobs
Write-Host "`nStopping servers..." -ForegroundColor Yellow
Get-Job | Stop-Job
Get-Job | Remove-Job

Write-Host "All servers stopped. Goodbye!" -ForegroundColor Green
