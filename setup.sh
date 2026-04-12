#!/bin/bash

# GudangPintar Setup Script
# Script ini akan membantu setup development environment

set -e

echo "🚀 GudangPintar Setup Script"
echo "=============================="
echo ""

# Check Node.js
echo "📦 Checking Node.js..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js tidak ditemukan!"
    echo "   Silakan install Node.js versi 18+ dari: https://nodejs.org"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "⚠️  Node.js versi terlalu lama (v$NODE_VERSION)"
    echo "   Minimal versi 18. Silakan update Node.js."
    exit 1
fi

echo "✅ Node.js $(node -v) detected"
echo ""

# Check npm
echo "📦 Checking npm..."
if ! command -v npm &> /dev/null; then
    echo "❌ npm tidak ditemukan!"
    exit 1
fi
echo "✅ npm $(npm -v) detected"
echo ""

# Install dependencies
echo "📥 Installing dependencies..."
npm install

echo ""
echo "✅ Dependencies installed successfully!"
echo ""

# Create .env.local if not exists
if [ ! -f .env.local ]; then
    echo "📝 Creating .env.local..."
    cp .env.example .env.local
    echo "✅ .env.local created!"
    echo "   You can customize it as needed."
else
    echo "ℹ️  .env.local already exists, skipping..."
fi

echo ""
echo "✨ Setup completed successfully!"
echo ""
echo "Next steps:"
echo "  1. Run 'npm run dev' to start development server"
echo "  2. Open http://localhost:3000 in your browser"
echo "  3. Start coding! 🎉"
echo ""
echo "Available commands:"
echo "  npm run dev       - Start development server"
echo "  npm run build     - Build for production"
echo "  npm run preview   - Preview production build"
echo "  npm run lint      - Check TypeScript errors"
echo ""
