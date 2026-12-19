# ⚡ MedPrep AI - Quick Start Guide

## 🎯 Fastest Way to Run (Windows)

### **Option 1: Using Batch Scripts** (Recommended)

**Terminal 1 - Backend:**
```bash
start-backend.bat
```

**Terminal 2 - Frontend:**
```bash
start-frontend.bat
```

**Done!** ✅
- Backend: http://localhost:3333/graphql
- Frontend: http://localhost:3000

---

### **Option 2: Using Command Line**

**Terminal 1 - Backend:**
```bash
npx nx build backend && node dist/apps/backend/main.js
```

**Terminal 2 - Frontend:**
```bash
cd apps/frontend
npx next dev
```

---

## 🚀 Backend is Currently Running

✅ Backend is already started at: **http://localhost:3333/graphql**

You can test it:
```bash
curl http://localhost:3333/graphql -H "Content-Type: application/json" -d "{\"query\":\"{__typename}\"}"
```

---

## 📋 Now Start Frontend

### **Method 1: Direct Next.js** (Recommended)

```bash
cd apps/frontend
npx next dev
```

### **Method 2: Using Yarn Script**

```bash
yarn dev:fe
```

This will:
1. Build required libraries
2. Start Next.js on port 3000

---

## 🌐 Access Your Application

| Service | URL | Status |
|---------|-----|--------|
| **Backend** | http://localhost:3333/graphql | ✅ Running |
| **Frontend** | http://localhost:3000 | ⏳ Start now |
| **Prisma Studio** | Run `yarn db:studio` | 🔧 On demand |

---

## 🧪 Test Backend is Working

### Quick Test:
```bash
curl http://localhost:3333/graphql -H "Content-Type: application/json" -d "{\"query\":\"{catalogPrograms{id name}}\"}"
```

Should return JSON with 15 programs (MBBS, BDS, Nursing, etc.)

---

## 🐛 If You Get Nx Cache Errors

If you see errors like `ENOENT` or `workspace-data`, use these commands instead:

### **Backend (avoid Nx):**
```bash
npx nx build backend
node dist/apps/backend/main.js
```

### **Frontend (avoid Nx):**
```bash
cd apps/frontend
npx next dev
```

---

## 📚 Development Workflow

### **Daily Routine:**

1. **Start Backend** (once):
   ```bash
   ./start-backend.bat
   ```
   Or manually:
   ```bash
   npx nx build backend && node dist/apps/backend/main.js
   ```

2. **Start Frontend** (once):
   ```bash
   ./start-frontend.bat
   ```
   Or manually:
   ```bash
   cd apps/frontend && npx next dev
   ```

3. **Generate Types** (when schema changes):
   ```bash
   yarn codegen
   ```

4. **Code & Save** - Hot reload works automatically!

---

## ✅ Success Checklist

Your environment is ready when:

- ✅ Terminal 1 shows: `GraphQL API ready at http://localhost:3333/graphql`
- ✅ Terminal 2 shows: `✓ Ready in X.Xs` (Next.js)
- ✅ Browser loads: http://localhost:3000
- ✅ No red errors in either terminal

---

## 🔧 Useful Commands

```bash
# Stop everything
Ctrl + C (in each terminal)

# Kill specific port
npx kill-port 3333  # Backend
npx kill-port 3000  # Frontend

# Rebuild backend
npx nx build backend

# Rebuild libraries
yarn build:libs

# Reset database
yarn db:reset
yarn db:seed

# Open database GUI
yarn db:studio

# Generate types
yarn codegen
```

---

## 🎊 You're Ready!

Backend is running ✅  
Now just start the frontend and you're good to go!

```bash
cd apps/frontend
npx next dev
```

Then visit: http://localhost:3000
