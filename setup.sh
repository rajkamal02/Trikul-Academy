#!/bin/bash

# TRIKOL ACADEMY - Automated Setup Script
# Works on Linux and macOS

echo "🚀 Starting TRIKOL ACADEMY setup..."

# Check for Node.js
if ! command -v node &> /dev/null
then
    echo "❌ Node.js is not installed. Please install Node.js v18 or higher."
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install --no-fund --no-audit

# Setup Environment Variables
if [ ! -f .env ]; then
    echo "📄 Creating .env file from template..."
    cp .env.example .env 2>/dev/null || echo "VITE_SUPABASE_URL=https://pobhwuatcntvlizmfjji.supabase.co" > .env
fi

# Detect OS and set Chrome as default browser for the session
echo "🌐 Setting up Google Chrome as the default browser..."
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    export BROWSER="google-chrome"
elif [[ "$OSTYPE" == "darwin"* ]]; then
    export BROWSER="google chrome"
elif [[ "$OSTYPE" == "msys" || "$OSTYPE" == "cygwin" ]]; then
    export BROWSER="chrome"
fi

# Final check and start
echo "✅ Setup complete! Launching project..."
npm run dev
