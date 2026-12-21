# 🚀 How to Run MedPrep AI

## ✅ Prerequisites Checklist

Before running the project, make sure:

- ✅ Node.js and Yarn installed
- ✅ PostgreSQL running on port 5433
- ✅ `.env` file configured with DATABASE_URL
- ✅ Dependencies installed: `yarn install`
- ✅ Database seeded: `yarn db:seed`

---

## 🎯 Quick Start (3 Commands)

### **Step 1: Start Backend** (Terminal 1)

```bash
yarn dev:be
```

**Wait for this message:**
```
GraphQL API ready at http://localhost:3333/graphql
```

✅ Backend running on http://localhost:3333

---

### **Step 2: Start Frontend** (Terminal 2)

```bash
yarn dev:fe
```

**Wait for this message:**
```
▲ Next.js 16.x.x
- Local: http://localhost:3000
✓ Ready in X.Xs
```

✅ Frontend running on http://localhost:3000

---

### **Step 3: Generate Types** (Optional - Terminal 3)

```bash
yarn codegen:watch
```

This watches for GraphQL schema changes and auto-regenerates TypeScript types.

**Note**: Backend MUST be running first for this to work.

---

## 🌐 Access Your Application

| Service | URL | Description |
|---------|-----|-------------|
| **Frontend** | http://localhost:3000 | Main web application |
| **Backend GraphQL** | http://localhost:3333/graphql | GraphQL API endpoint |
| **Prisma Studio** | Run `yarn db:studio` | Database GUI (port 5555) |

---

## 🔧 Alternative Commands

### **Run Everything Together**
```bash
yarn dev
```
Starts both frontend and backend in parallel.

### **Run Only What You Need**
```bash
# Backend only
yarn dev:be

# Frontend only
yarn dev:fe

# Mobile only
yarn dev:mob
```

---

## 🐛 Common Errors & Fixes

### ❌ Error: "WebSockets request was expected"

**Cause**: Backend is not running  
**Fix**: 
```bash
yarn dev:be
```

### ❌ Error: "Cannot find configuration for task @sass-project/frontend:serve"

**Cause**: Wrong command (Next.js uses `dev` not `serve`)  
**Fix**: Use `yarn dev:fe` instead

### ❌ Error: "Port 3333 already in use"

**Fix**:
```bash
npx kill-port 3333
yarn dev:be
```

### ❌ Error: "Port 3000 already in use"

**Fix**:
```bash
npx kill-port 3000
yarn dev:fe
```

### ❌ Error: "Database connection failed"

**Fix**:
```bash
# Check if PostgreSQL is running
# Check .env file
cat .env | grep DATABASE_URL

# Push schema
yarn db:push
```

### ❌ Error: "Module '@sass-project/contracts' not found"

**Fix**:
```bash
# Build libraries first
yarn build:libs

# Or build everything
yarn build
```

### ❌ Error: Codegen fails

**Fix**:
```bash
# Make sure backend is running FIRST
yarn dev:be

# Then in another terminal
yarn codegen
```

---

## 📂 Project Structure

```
medprepAI/
├── apps/
│   ├── frontend/          # Next.js application (port 3000)
│   ├── backend/           # Apollo GraphQL server (port 3333)
│   └── mobile/            # React Native Expo app
├── libs/
│   ├── contracts/         # GraphQL schemas & types
│   ├── database/          # Prisma schema & seed data
│   ├── auth/              # Better Auth configuration
│   └── shared/            # Shared utilities
└── package.json           # Root scripts
```

---

## 🎬 Full Development Workflow

### **Morning Setup**

```bash
# Terminal 1 - Backend
yarn dev:be

# Terminal 2 - Frontend  
yarn dev:fe

# Terminal 3 - Type Generation (optional)
yarn codegen:watch
```

### **During Development**

1. **Edit GraphQL Schema** (backend)
   - Types auto-regenerate if `codegen:watch` is running
   - Or run `yarn codegen` manually

2. **Edit Frontend Components**
   - Hot reload works automatically
   - Import types from `@sass-project/contracts/generated/graphql-types`

3. **Database Changes**
   ```bash
   # Modify schema in libs/database/prisma/schema.prisma
   yarn db:push
   yarn prisma:generate
   ```

### **End of Day**

```bash
# Stop all running servers
Ctrl + C (in each terminal)

# Optionally commit changes
git add .
git commit -m "Your changes"
```

---

## 📊 Verify Everything Works

### **1. Test Backend**
```bash
curl http://localhost:3333/graphql
```

Should return GraphQL response

### **2. Test Frontend**
Open browser: http://localhost:3000

Should load Next.js app

### **3. Test GraphQL Query**
Visit http://localhost:3333/graphql and run:

```graphql
query {
  catalogPrograms {
    id
    name
    category
    slug
  }
}
```

Should return 15 programs (MBBS, BDS, Nursing, etc.)

### **4. Test Database**
```bash
yarn db:studio
```

Opens Prisma Studio at http://localhost:5555

---

## 🎯 Ready to Develop?

Your development environment is ready when you see:

✅ Terminal 1: `GraphQL API ready at http://localhost:3333/graphql`  
✅ Terminal 2: `✓ Ready in X.Xs` (Next.js)  
✅ Terminal 3: `[SUCCESS] Generate outputs` (codegen watch)  
✅ Browser: http://localhost:3000 loads successfully

---

## 🆘 Still Having Issues?

1. **Clean install**:
   ```bash
   yarn clean:all
   yarn install
   yarn build:libs
   ```

2. **Reset database**:
   ```bash
   yarn db:reset
   yarn db:push
   yarn db:seed
   ```

3. **Check logs**:
   ```bash
   # Backend logs should show no errors
   # Frontend terminal should show no red text
   ```

---

## 📚 Next Steps

Once everything is running:

1. ✅ Access frontend: http://localhost:3000
2. ✅ Check course catalog: http://localhost:3000/courses
3. ✅ View admin dashboard: http://localhost:3000/admin
4. ✅ Test GraphQL queries at: http://localhost:3333/graphql
5. ✅ Build new features using generated types

Happy coding! 🎉
