# 🚀 START HERE - MedPrep AI Quick Launch

## ✅ Current Status

**Backend:** ✅ **RUNNING** on http://localhost:3333/graphql  
**Frontend:** ⏳ **Ready to start**

---

## 🎯 ONE COMMAND TO START FRONTEND

Open your terminal and run:

```bash
cd apps/frontend
npx next dev
```

**That's it!** Your app will be ready at http://localhost:3000

---

## 📋 What Just Happened?

### ✅ Already Fixed:
1. GraphQL Code Generator configured ✅
2. Backend path corrected (`apps/backend/dist/main.js`) ✅
3. Backend running and serving GraphQL ✅
4. Database seeded with 15 programs + 2 courses ✅
5. npm scripts updated with correct paths ✅

### ✅ Working Now:
- Backend GraphQL API at port 3333
- Database with MBBS (10 lessons), BDS (1 lesson), and 15 catalog programs
- Generated TypeScript types in `libs/contracts/src/generated/`

---

## 🌐 Your URLs

| Service | URL | Command |
|---------|-----|---------|
| Frontend | http://localhost:3000 | `cd apps/frontend && npx next dev` |
| Backend | http://localhost:3333/graphql | ✅ Already running |
| Prisma Studio | http://localhost:5555 | `yarn db:studio` |

---

## 📝 Commands You'll Use

### Start Frontend (do this now):
```bash
cd apps/frontend
npx next dev
```

### Restart Backend (if needed):
```bash
# Kill existing
npx kill-port 3333

# Start fresh
yarn dev:be
```

### Generate GraphQL Types (when schema changes):
```bash
# Backend must be running first!
yarn codegen
```

### Open Database GUI:
```bash
yarn db:studio
```

---

## 🎬 Typical Development Session

**Terminal 1 - Backend (already running ✅)**
```bash
yarn dev:be
```

**Terminal 2 - Frontend (start this now)**
```bash
cd apps/frontend
npx next dev
```

**Terminal 3 - Optional: Auto-generate types**
```bash
yarn codegen:watch
```

---

## 🐛 Quick Fixes

### Frontend won't start?
```bash
# Build libraries first
yarn build:libs

# Then start frontend
cd apps/frontend && npx next dev
```

### Backend won't start?
```bash
# Kill port and restart
npx kill-port 3333
yarn dev:be
```

### Codegen fails?
```bash
# Make sure backend is running first
curl http://localhost:3333/graphql

# Then run codegen
yarn codegen
```

---

## 📚 Documentation Files

- **RUN_PROJECT.md** ← Full guide with all details
- **QUICK_START.md** ← Windows batch file instructions
- **HOW_TO_RUN.md** ← Troubleshooting guide
- **CODEGEN_SUCCESS.md** ← GraphQL type generation explained

---

## ✨ What's Built So Far

### Backend (Running ✅)
- Apollo GraphQL Server on port 3333
- PostgreSQL database connection
- Authentication with Better Auth
- Payment integration (eSewa)
- Course management API
- Catalog programs API

### Database (Seeded ✅)
- **15 Catalog Programs:**
  - Medical: MBBS, BDS, BSc Nursing
  - Paramedical: Pharmacy, Optometry, BMLT, BMIT, BPH, BPT, BASLP
  - Applied Science: Agriculture, Veterinary, Forestry, Technology, Food Tech

- **2 Courses with Lessons:**
  - MBBS Entrance Preparation (10 lessons in 3 modules: Physics, Chemistry, Biology)
  - BDS Entrance Preparation (1 lesson)

### TypeScript Types (Generated ✅)
- `libs/contracts/src/generated/graphql-types.ts`
- `libs/contracts/src/generated/graphql-operations.ts`

---

## 🎉 You're Ready!

The backend is running and working perfectly.

**Just start the frontend now:**

```bash
cd apps/frontend
npx next dev
```

Then open: **http://localhost:3000**

Happy coding! 🚀
