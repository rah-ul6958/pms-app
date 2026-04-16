@echo off
REM PMS Application Startup Script for Windows

echo 🚀 Starting PMS Application...
echo.

REM Check if npm is installed
npm --version >nul 2>&1
if errorlevel 1 (
    echo ❌ npm is not installed. Please install Node.js and npm first.
    exit /b 1
)

REM Navigate to backend
echo 📦 Setting up backend...
cd backend

REM Check if node_modules exists
if not exist "node_modules" (
    echo 📥 Installing backend dependencies...
    call npm install
) else (
    echo ✅ Backend dependencies already installed
)

REM Check if .env exists
if not exist ".env" (
    echo ⚠️  Creating .env file from .env.example...
    copy .env.example .env
    echo ⚠️  Please edit backend\.env with your email configuration
)

REM Start backend in background
echo 🔧 Starting backend server (port 5000)...
start cmd /k "npm run dev"
timeout /t 2 /nobreak

REM Navigate back to root
cd ..

REM Install frontend dependencies if needed
if not exist "node_modules" (
    echo 📥 Installing frontend dependencies...
    call npm install
) else (
    echo ✅ Frontend dependencies already installed
)

REM Start frontend
echo 🎨 Starting frontend server (port 5173)...
npm run dev
