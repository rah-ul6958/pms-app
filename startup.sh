#!/bin/bash
# PMS Application Startup Script

echo "🚀 Starting PMS Application..."
echo ""

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install Node.js and npm first."
    exit 1
fi

# Navigate to backend
echo "📦 Setting up backend..."
cd backend

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📥 Installing backend dependencies..."
    npm install
else
    echo "✅ Backend dependencies already installed"
fi

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "⚠️  Creating .env file from .env.example..."
    cp .env.example .env
    echo "⚠️  Please edit backend/.env with your email configuration"
fi

# Start backend in background
echo "🔧 Starting backend server..."
npm run dev &
BACKEND_PID=$!
echo "✅ Backend started (PID: $BACKEND_PID)"
sleep 2

# Navigate back to root
cd ..

# Install frontend dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📥 Installing frontend dependencies..."
    npm install
else
    echo "✅ Frontend dependencies already installed"
fi

# Start frontend
echo "🎨 Starting frontend server..."
npm run dev

# Clean up
kill $BACKEND_PID 2>/dev/null
