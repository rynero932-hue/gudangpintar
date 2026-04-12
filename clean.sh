#!/bin/bash

# GudangPintar Clean Script
# Membersihkan build artifacts dan cache

set -e

echo "🧹 Cleaning GudangPintar..."
echo ""

# Clean dist folder
if [ -d "dist" ]; then
    echo "📁 Removing dist folder..."
    rm -rf dist
    echo "   ✅ dist removed"
fi

# Clean node_modules (optional, uncomment if needed)
# if [ -d "node_modules" ]; then
#     echo "📁 Removing node_modules..."
#     rm -rf node_modules
#     echo "   ✅ node_modules removed"
# fi

# Clean cache
if [ -d ".cache" ]; then
    echo "📁 Removing .cache folder..."
    rm -rf .cache
    echo "   ✅ .cache removed"
fi

# Clean coverage (if exists)
if [ -d "coverage" ]; then
    echo "📁 Removing coverage folder..."
    rm -rf coverage
    echo "   ✅ coverage removed"
fi

# Clean log files
if ls *.log 1> /dev/null 2>&1; then
    echo "📁 Removing log files..."
    rm -f *.log
    echo "   ✅ log files removed"
fi

# Clean package-lock (optional, uncomment if you want fresh install)
# if [ -f "package-lock.json" ]; then
#     echo "📁 Removing package-lock.json..."
#     rm -f package-lock.json
#     echo "   ✅ package-lock.json removed"
# fi

echo ""
echo "✨ Clean completed!"
echo ""
echo "Next steps:"
echo "  npm install    - Reinstall dependencies (if you removed node_modules)"
echo "  npm run build  - Build fresh production bundle"
echo ""
