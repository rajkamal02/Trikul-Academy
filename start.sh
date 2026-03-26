#!/bin/bash

# TRIKOL ACADEMY - Quick Start Script
# Run this after setup.sh to quickly start the app

# Colors
GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
GRAY='\033[0;37m'
NC='\033[0m'

echo ""
echo -e "${CYAN}🚀 Starting TRIKOL ACADEMY...${NC}"
echo ""

# Check if .env exists
if [ ! -f ".env" ]; then
    echo -e "${RED}❌ .env file not found!${NC}"
    echo -e "${YELLOW}Please run setup.sh first.${NC}"
    exit 1
fi

# Start development server in background
echo -e "${YELLOW}📦 Starting development server...${NC}"
npm run dev &
SERVER_PID=$!

# Wait for server to start
echo -e "${YELLOW}⏳ Waiting for server to start...${NC}"
sleep 5

# Find Chrome
CHROME_FOUND=false
CHROME_CMD=""

if command -v google-chrome >/dev/null 2>&1; then
    CHROME_CMD="google-chrome"
    CHROME_FOUND=true
elif command -v chromium-browser >/dev/null 2>&1; then
    CHROME_CMD="chromium-browser"
    CHROME_FOUND=true
elif command -v chromium >/dev/null 2>&1; then
    CHROME_CMD="chromium"
    CHROME_FOUND=true
elif [[ "$OSTYPE" == "darwin"* ]]; then
    if [ -d "/Applications/Google Chrome.app" ]; then
        CHROME_CMD="open -a 'Google Chrome'"
        CHROME_FOUND=true
    fi
fi

# Open in Chrome
echo -e "${YELLOW}🌐 Opening in browser...${NC}"

if [ "$CHROME_FOUND" = true ]; then
    $CHROME_CMD "http://localhost:5173" &
    echo -e "${GREEN}✅ Opened in Google Chrome${NC}"
else
    if [[ "$OSTYPE" == "darwin"* ]]; then
        open "http://localhost:5173"
    else
        xdg-open "http://localhost:5173" 2>/dev/null
    fi
    echo -e "${GREEN}✅ Opened in default browser${NC}"
fi

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}   ✅ TRIKOL ACADEMY IS RUNNING!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "${CYAN}📍 URL: http://localhost:5173${NC}"
echo ""
echo -e "${YELLOW}To stop the server:${NC}"
echo -e "${GRAY}  - Press Ctrl+C${NC}"
echo ""

# Wait for server process
wait $SERVER_PID
