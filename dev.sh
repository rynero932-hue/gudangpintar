#!/bin/bash

# GudangPintar Development Helper
# Shortcut commands untuk development

case "$1" in
  start)
    echo "🚀 Starting development server..."
    npm run dev
    ;;
    
  build)
    echo "🔨 Building for production..."
    npm run build
    ;;
    
  preview)
    echo "👀 Previewing production build..."
    npm run preview
    ;;
    
  lint)
    echo "🔍 Checking TypeScript errors..."
    npm run lint
    ;;
    
  clean)
    echo "🧹 Cleaning build artifacts..."
    ./scripts/clean.sh
    ;;
    
  fresh)
    echo "🆕 Fresh install..."
    echo "  1. Cleaning..."
    rm -rf node_modules package-lock.json dist
    echo "  2. Installing..."
    npm install
    echo "  ✅ Fresh install complete!"
    ;;
    
  docker)
    echo "🐳 Building and running Docker..."
    docker-compose up --build
    ;;
    
  docker:down)
    echo "🛑 Stopping Docker containers..."
    docker-compose down
    ;;
    
  test)
    echo "🧪 Running tests..."
    echo "ℹ️  Tests not configured yet"
    echo "   Add tests with Jest or Vitest"
    ;;
    
  format)
    echo "💅 Formatting code..."
    if command -v prettier &> /dev/null; then
      prettier --write "src/**/*.{ts,tsx,css}"
    else
      echo "❌ Prettier not installed"
      echo "   Install: npm install -D prettier"
    fi
    ;;
    
  backup)
    echo "💾 Creating backup..."
    timestamp=$(date +%Y%m%d_%H%M%S)
    tar -czf "backup_$timestamp.tar.gz" src package.json tsconfig.json vite.config.ts
    echo "  ✅ Backup created: backup_$timestamp.tar.gz"
    ;;
    
  help|*)
    echo "🎯 GudangPintar Development Helper"
    echo ""
    echo "Usage: ./scripts/dev.sh [command]"
    echo ""
    echo "Commands:"
    echo "  start      - Start development server"
    echo "  build      - Build for production"
    echo "  preview    - Preview production build"
    echo "  lint       - Check TypeScript errors"
    echo "  clean      - Clean build artifacts"
    echo "  fresh      - Fresh install (remove node_modules & reinstall)"
    echo "  docker     - Build and run Docker"
    echo "  docker:down - Stop Docker containers"
    echo "  test       - Run tests (not configured yet)"
    echo "  format     - Format code with Prettier"
    echo "  backup     - Create backup of source files"
    echo "  help       - Show this help message"
    echo ""
    ;;
esac
