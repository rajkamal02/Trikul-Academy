# TRIKOL ACADEMY - Automated Setup Script
# Works on Windows PowerShell

Write-Host "🚀 Starting TRIKOL ACADEMY setup..." -ForegroundColor Cyan

# Check for Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Node.js is not installed. Please install Node.js v18 or higher." -ForegroundColor Red
    exit
}

# Install dependencies
Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
npm install --no-fund --no-audit

# Setup Environment Variables
if (-not (Test-Path .env)) {
    Write-Host "📄 Creating .env file..." -ForegroundColor Yellow
    if (Test-Path .env.example) {
        Copy-Item .env.example .env
    } else {
        "VITE_SUPABASE_URL=https://pobhwuatcntvlizmfjji.supabase.co" | Out-File -FilePath .env -Encoding utf8
    }
}

# Detect Google Chrome Path
$chromePath = ""
if (Test-Path "C:\Program Files\Google\Chrome\Application\chrome.exe") {
    $chromePath = "C:\Program Files\Google\Chrome\Application\chrome.exe"
} elseif (Test-Path "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe") {
    $chromePath = "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
}

if ($chromePath -ne "") {
    $Env:BROWSER = $chromePath
    Write-Host "🌐 Found Chrome at $chromePath" -ForegroundColor Green
} else {
    $Env:BROWSER = "chrome"
    Write-Host "⚠️ Chrome not found in standard paths, trying system default." -ForegroundColor Yellow
}

# Final check and start
Write-Host "✅ Setup complete! Launching project..." -ForegroundColor Cyan
npm run dev
