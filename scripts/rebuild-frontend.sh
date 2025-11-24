#!/bin/bash

echo "🔨 Rebuilding frontend container..."
docker-compose up -d --build frontend

echo ""
echo "✅ Frontend rebuild complete!"
echo ""
echo "📝 Instructions:"
echo "1. Open browser and clear cache (Cmd+Shift+R on Mac, Ctrl+Shift+R on Windows)"
echo "2. Login to the app"
echo "3. Open browser console (F12)"
echo "4. Refresh the page and check console output"
echo ""
echo "Expected console messages:"
echo "  🔍 Checking for stored token: Found"
echo "  🔑 Token exists, attempting auto-login..."
echo "  ✅ getProfile response: {...}"
echo "  ✅ Auto-login successful: <username>"
