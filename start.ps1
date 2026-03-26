# TRIKOL ACADEMY - Quick Start Script
# Run this after setup.ps1 to quickly start the app

Write-Host ""
Write-Host "🚀 Starting TRIKOL ACADEMY..." -ForegroundColor Cyan
Write-Host ""

# Check if .env exists
if (-not (Test-Path ".env")) {
    Write-Host "❌ .env file not found!" -ForegroundColor Red
    Write-Host "Please run setup.ps1 first." -ForegroundColor Yellow
    pause
    exit
}

# Start development server in new window
Write-Host "📦 Starting development server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run dev"

# Wait for server to start
Write-Host "⏳ Waiting for server to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

# Find Chrome
$chromePaths = @(
    "${env:ProgramFiles}\Google\Chrome\Application\chrome.exe",
    "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
    "${env:LocalAppData}\Google\Chrome\Application\chrome.exe"
)

$chromeFound = $false
$chromePath = ""

foreach ($path in $chromePaths) {
    if (Test-Path $path) {
        $chromeFound = $true
        $chromePath = $path
        break
    }
}

# Open in Chrome
Write-Host "🌐 Opening in browser..." -ForegroundColor Yellow

if ($chromeFound) {
    Start-Process $chromePath "http://localhost:5173"
    Write-Host "✅ Opened in Google Chrome" -ForegroundColor Green
} else {
    Start-Process "http://localhost:5173"
    Write-Host "✅ Opened in default browser" -ForegroundColor Green
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "   ✅ TRIKOL ACADEMY IS RUNNING!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "📍 URL: http://localhost:5173" -ForegroundColor Cyan
Write-Host ""
Write-Host "To stop the server:" -ForegroundColor Yellow
Write-Host "  - Go to the server window" -ForegroundColor Gray
Write-Host "  - Press Ctrl+C" -ForegroundColor Gray
Write-Host ""
Write-Host "Press any key to exit this window..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
