# ✅ MedPrep AI - Running Guide

## 🎯 Backend is Already Running!

✅ **Backend Status:** RUNNING on http://localhost:3333/graphql  
✅ **Process ID:** Check with `netstat -ano | grep :3333`

You can test it right now:
```bash
curl http://localhost:3333/graphql -H "Content-Type: application/json" -d "{\"query\":\"{catalogPrograms{id name}}\"}"
```

---

## 🚀 Now Start the Frontend

### **Option 1: Direct Command (Recommended)**

```bash
cd apps/frontend
npx next dev
```

### **Option 2: Using Yarn**

```bash
yarn dev:fe
```

### **Option 3: Using Batch File**

Double-click: **`start-frontend.bat`**

---

## 📋 Complete Startup Commands

If you need to restart everything from scratch:

### **Terminal 1 - Backend**
```bash
# Kill existing process first
npx kill-port 3333

# Then start
yarn dev:be
```

**Correct command now uses:**
```bash
nx build backend && node apps/backend/dist/main.js
```

### **Terminal 2 - Frontend**
```bash
cd apps/frontend
npx next dev
```

---

## 🌐 URLs

| Service | URL | Status |
|---------|-----|--------|
| **Frontend** | http://localhost:3000 | ⏳ Start now |
| **Backend** | http://localhost:3333/graphql | ✅ Running |
| **Prisma Studio** | Run `yarn db:studio` then http://localhost:5555 | 🔧 On demand |

---

## ✅ Success Indicators

### Backend is working when:
```bash
curl http://localhost:3333/graphql
# Returns: GraphQL response (not "Cannot GET")
```

### Frontend is working when:
```
▲ Next.js 16.1.6
- Local:   http://localhost:3000
✓ Ready in X.Xs
```

---

## 🐛 Common Issues

### ❌ "Cannot find module main.js"

**Problem:** Old script used wrong path  
**Fix:** Updated! Now uses `apps/backend/dist/main.js`

```bash
# Correct:
node apps/backend/dist/main.js

# Wrong (old):
node dist/apps/backend/main.js  ❌
```

### ❌ "ECONNREFUSED ::1:3333" (Codegen Error)

**Problem:** Backend not running  
**Fix:**
```bash
# Check if backend is running
netstat -ano | grep :3333

# If not running, start it
yarn dev:be
```

### ❌ "Port 3333 already in use"

**Fix:**
```bash
# Kill the process
npx kill-port 3333

# Then restart
yarn dev:be
```

---

## 📂 Project Structure

```
medprepAI/
├── apps/
│   ├── backend/
│   │   ├── src/              # Source code
│   │   └── dist/             # ✅ Build output here
│   │       └── main.js       # ✅ Run this file
│   │
│   └── frontend/
│       ├── src/
│       └── package.json
│
├── libs/                     # Shared libraries
├── package.json              # ✅ Fixed scripts
├── start-backend.bat         # ✅ Windows launcher
└── start-frontend.bat        # ✅ Windows launcher
```

---

## 🎬 Daily Workflow

### **Morning Setup**

```bash
# Terminal 1 - Backend
yarn dev:be
# Wait for: "GraphQL API ready at http://localhost:3333/graphql"

# Terminal 2 - Frontend
cd apps/frontend
npx next dev
# Wait for: "✓ Ready in X.Xs"

# Terminal 3 - Codegen (optional)
yarn codegen:watch
```

### **During Development**

Just code and save - both have hot reload!

### **End of Day**

Press `Ctrl + C` in each terminal to stop.

---

## 🔧 Useful Commands

```bash
# Backend
yarn dev:be              # Build & run backend
npx nx build backend     # Build only
npx kill-port 3333       # Stop backend

# Frontend  
cd apps/frontend && npx next dev   # Run frontend
npx kill-port 3000                 # Stop frontend

# Database
yarn db:studio           # Open Prisma Studio GUI
yarn db:seed             # Seed database
yarn db:push             # Push schema changes

# Code Generation
yarn codegen             # Generate types once
yarn codegen:watch       # Auto-generate on changes

# Clean & Rebuild
yarn build:libs          # Rebuild shared libraries
npx nx reset             # Clear Nx cache
```

---

## 🎊 Ready to Code!

1. ✅ Backend running on port 3333
2. ⏳ Start frontend: `cd apps/frontend && npx next dev`
3. ✅ Open browser: http://localhost:3000
4. 🎉 Start building!

---

## 📚 Additional Resources

- **QUICK_START.md** - Fast reference
- **HOW_TO_RUN.md** - Detailed instructions
- **CODEGEN_SUCCESS.md** - GraphQL type generation guide
- **start-backend.bat** - One-click backend
- **start-frontend.bat** - One-click frontend
