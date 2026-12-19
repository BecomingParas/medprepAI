#!/bin/bash

# MedPrep AI - Development Server Startup Script

echo "================================================"
echo "🚀 Starting MedPrep AI Development Servers"
echo "================================================"
echo ""

# Check if port 3333 is in use
if netstat -ano 2>/dev/null | grep -q ":3333"; then
    echo "⚠️  Port 3333 is already in use!"
    echo "   Finding and stopping existing process..."
    
    # On Windows, find and kill the process
    PID=$(netstat -ano | grep ":3333" | awk '{print $5}' | head -1)
    if [ ! -z "$PID" ]; then
        echo "   Stopping process $PID..."
        taskkill //PID $PID //F 2>/dev/null
        sleep 2
    fi
fi

# Check if port 4200 is in use
if netstat -ano 2>/dev/null | grep -q ":4200"; then
    echo "⚠️  Port 4200 is already in use!"
    echo "   Finding and stopping existing process..."
    
    PID=$(netstat -ano | grep ":4200" | awk '{print $5}' | head -1)
    if [ ! -z "$PID" ]; then
        echo "   Stopping process $PID..."
        taskkill //PID $PID //F 2>/dev/null
        sleep 2
    fi
fi

echo ""
echo "📦 Starting Backend (Port 3333)..."
cd "$(dirname "$0")"
nohup yarn dev:backend > backend.log 2>&1 &
BACKEND_PID=$!
echo "   Backend PID: $BACKEND_PID"

echo ""
echo "⏳ Waiting for backend to initialize..."
sleep 10

# Check if backend started successfully
if grep -q "GraphQL API ready" backend.log 2>/dev/null; then
    echo "   ✅ Backend is ready!"
else
    echo "   ⚠️  Backend may still be starting..."
    echo "   Check backend.log for details"
fi

echo ""
echo "🎨 Starting Frontend (Port 4200)..."
nohup yarn dev:frontend > frontend.log 2>&1 &
FRONTEND_PID=$!
echo "   Frontend PID: $FRONTEND_PID"

echo ""
echo "⏳ Waiting for frontend to initialize..."
sleep 5

echo ""
echo "================================================"
echo "✅ Development Servers Started!"
echo "================================================"
echo ""
echo "📍 Backend:  http://localhost:3333"
echo "   GraphQL:  http://localhost:3333/graphql"
echo "   API:      http://localhost:3333/api"
echo ""
echo "📍 Frontend: http://localhost:4200"
echo "   Pricing:  http://localhost:4200/pricing"
echo "   Payment:  http://localhost:4200/payment"
echo "   Subs:     http://localhost:4200/subscriptions"
echo ""
echo "📄 Logs:"
echo "   Backend:  tail -f backend.log"
echo "   Frontend: tail -f frontend.log"
echo ""
echo "🛑 To stop servers:"
echo "   pkill -f \"yarn dev:backend\""
echo "   pkill -f \"yarn dev:frontend\""
echo ""
echo "Press Ctrl+C to stop watching (servers will continue running)"
echo ""

# Show logs in real-time
tail -f backend.log
