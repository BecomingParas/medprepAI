# MedPrep AI - NPM Scripts Guide

Complete reference for all available npm/yarn scripts in the workspace.

---

## 🚀 Quick Start

```bash
# Start development servers (frontend + backend)
yarn dev

# Start individual apps
yarn dev:fe          # Frontend only (port 3000)
yarn dev:be          # Backend only (port 3333)
yarn dev:mob         # Mobile app

# Generate types from GraphQL
yarn codegen
```

---

## 📦 Development Scripts

### **Frontend Development**
```bash
yarn dev:frontend       # Start Next.js dev server
yarn dev:fe             # Alias: Start on port 3000
yarn build:frontend     # Production build
yarn build:fe           # Alias for build:frontend
yarn start:frontend     # Start production build
yarn test:frontend      # Run frontend tests
```

### **Backend Development**
```bash
yarn dev:backend        # Start Express + GraphQL server
yarn dev:be             # Alias: Start on port 3333
yarn build:backend      # Production build
yarn build:be           # Alias for build:backend
yarn start:backend      # Start production build
yarn test:backend       # Run backend tests
```

### **Mobile Development**
```bash
yarn dev:mobile         # Start Expo dev server
yarn dev:mobile:android # Start with Android emulator
yarn dev:mob            # Alias: Start Expo
yarn build:mob          # Build mobile app
yarn start:mobile       # Start Expo production
```

### **Full Stack Development**
```bash
yarn dev                # Start frontend + backend in parallel
yarn build              # Build all apps
yarn build:all          # Build all apps and libs
yarn build:apps         # Build only frontend + backend
yarn build:libs         # Build shared, contracts, database, auth
yarn build:prod         # Clean build (removes dist first)
```

---

## 🗄️ Database Scripts

### **Prisma Management**
```bash
# Generate Prisma Client
yarn db:generate
yarn prisma:generate    # Alias

# Run migrations
yarn db:migrate
yarn prisma:migrate     # Alias

# Push schema without migrations
yarn db:push
yarn prisma:push        # Alias

# Seed database
yarn db:seed
yarn prisma:seed        # Alias

# Reset database (WARNING: Deletes all data)
yarn db:reset
yarn prisma:reset       # Alias

# Open Prisma Studio (GUI)
yarn db:studio
yarn prisma:studio      # Alias

# Deploy migrations (production)
yarn db:migrate:deploy
```

### **Docker Database**
```bash
# Start PostgreSQL container
yarn db:up

# Stop PostgreSQL container
yarn db:down

# View database logs
yarn db:logs
```

### **Custom Seed Scripts**
```bash
# Seed courses (MBBS, BDS)
cd libs/database
yarn seed

# Or from root
yarn db:seed
```

---

## 🔄 GraphQL Codegen Scripts

### **Generate TypeScript Types**
```bash
# Generate all GraphQL types (requires backend running!)
yarn codegen

# Watch mode (auto-regenerate on file save)
yarn codegen:watch

# Generate specific targets
yarn codegen:frontend   # Frontend operations only
yarn codegen:backend    # Backend schema only
yarn codegen:all        # All targets
```

### **Codegen Workflow**
```bash
# Terminal 1: Start backend
yarn dev:be

# Terminal 2: Run codegen
yarn codegen

# Or use watch mode during development
yarn codegen:watch
```

**What gets generated:**
- `libs/contracts/src/generated/graphql-types.ts` - Base schema types
- `libs/contracts/src/generated/graphql-operations.ts` - Query/mutation types
- `libs/contracts/src/generated/react-query-hooks.ts` - TanStack Query hooks

---

## 🏗️ Build Scripts

### **Individual Builds**
```bash
yarn build:frontend     # Next.js production build
yarn build:backend      # Express + GraphQL build
yarn build:mobile       # Expo production build
yarn build:contracts    # Build contracts library
yarn build:database     # Build database library
yarn build:auth         # Build auth library
yarn build:shared       # Build shared utilities
```

### **Parallel Builds**
```bash
yarn build:apps         # Frontend + Backend in parallel
yarn build:libs         # All libraries in parallel
yarn build:prod         # Clean + libs + apps (production ready)
```

### **Shortcuts**
```bash
yarn build:fe           # = build:frontend
yarn build:be           # = build:backend
yarn build:mob          # = build:mobile
```

---

## 🧪 Testing Scripts

```bash
# Run affected tests
yarn test

# Run all tests
yarn test:all

# Run specific app tests
yarn test:frontend
yarn test:backend
```

---

## 🧹 Cleanup Scripts

```bash
# Clear Nx cache and dist folder
yarn clean

# Clear everything including node_modules
yarn clean:all

# Reset Nx cache only
nx reset
```

---

## 🔧 Utility Scripts

```bash
# Lint affected files
yarn lint

# Format all files with Prettier
yarn format
```

---

## 📋 Script Categories Reference

### **By Prefix**

| Prefix | Purpose | Examples |
|--------|---------|----------|
| `dev:` | Development servers | `dev:frontend`, `dev:backend` |
| `build:` | Production builds | `build:frontend`, `build:all` |
| `start:` | Start production builds | `start:frontend` |
| `db:` | Database operations | `db:migrate`, `db:seed` |
| `prisma:` | Prisma-specific | `prisma:generate`, `prisma:studio` |
| `codegen:` | GraphQL codegen | `codegen`, `codegen:watch` |
| `test:` | Testing | `test:frontend`, `test:all` |

### **By Target**

| Target | Scripts |
|--------|---------|
| **Frontend** | `dev:fe`, `build:fe`, `start:frontend`, `test:frontend` |
| **Backend** | `dev:be`, `build:be`, `start:backend`, `test:backend` |
| **Mobile** | `dev:mob`, `build:mob`, `start:mobile` |
| **Database** | `db:*`, `prisma:*` |
| **Codegen** | `codegen`, `codegen:watch` |
| **All Apps** | `dev`, `build`, `build:all` |

---

## 🎯 Common Workflows

### **1. First Time Setup**
```bash
# Install dependencies
yarn install

# Generate Prisma Client
yarn db:generate

# Start database
yarn db:up

# Run migrations
yarn db:migrate

# Seed sample data
yarn db:seed

# Generate GraphQL types (after backend starts)
yarn dev:be          # Terminal 1
yarn codegen         # Terminal 2
```

### **2. Daily Development**
```bash
# Start everything
yarn dev             # Frontend + Backend

# Or separately
yarn dev:fe          # Terminal 1 - Frontend
yarn dev:be          # Terminal 2 - Backend
yarn codegen:watch   # Terminal 3 - Auto-codegen
```

### **3. After Backend Schema Changes**
```bash
# 1. Update schema.prisma
# 2. Generate migration
yarn db:migrate

# 3. Regenerate Prisma Client
yarn db:generate

# 4. Regenerate GraphQL types (backend must be running)
yarn dev:be          # If not already running
yarn codegen

# 5. Update frontend code with new types
```

### **4. After GraphQL Operations Change**
```bash
# Just regenerate (backend must be running)
yarn codegen

# Or use watch mode
yarn codegen:watch
```

### **5. Production Build**
```bash
# Clean build everything
yarn build:prod

# Or step by step
yarn clean
yarn build:libs
yarn build:apps
```

### **6. Add New Course Data**
```bash
# Edit seed file
# libs/database/prisma/seeds/courses.seed.ts

# Run seed
cd libs/database
yarn seed

# Or from root
yarn db:seed
```

### **7. Database Reset & Reseed**
```bash
# WARNING: Deletes all data!
yarn db:reset

# Then seed again
yarn db:seed
```

### **8. View Database**
```bash
# Open Prisma Studio GUI
yarn db:studio

# Opens at http://localhost:5555
```

---

## 🚨 Important Notes

### **Backend Must Be Running for Codegen**
```bash
# ❌ This will fail
yarn codegen         # Backend not running

# ✅ Correct way
yarn dev:be          # Terminal 1
yarn codegen         # Terminal 2 (after backend is ready)
```

### **Database Must Be Up for Prisma**
```bash
# Start database first
yarn db:up

# Then run Prisma commands
yarn db:migrate
yarn db:seed
```

### **Build Order Matters**
```bash
# ❌ Wrong - apps need libraries built first
yarn build:frontend

# ✅ Correct - build libs first
yarn build:libs
yarn build:frontend

# ✅ Or use combined script
yarn build:prod
```

---

## 🆚 Script Aliases

Some scripts have multiple names for convenience:

| Long Form | Short Alias | Purpose |
|-----------|-------------|---------|
| `dev:frontend` | `dev:fe` | Start frontend |
| `dev:backend` | `dev:be` | Start backend |
| `dev:mobile` | `dev:mob` | Start mobile |
| `build:frontend` | `build:fe` | Build frontend |
| `build:backend` | `build:be` | Build backend |
| `build:mobile` | `build:mob` | Build mobile |
| `db:generate` | `prisma:generate` | Generate Prisma Client |
| `db:migrate` | `prisma:migrate` | Run migrations |
| `db:push` | `prisma:push` | Push schema |
| `db:seed` | `prisma:seed` | Seed database |
| `db:reset` | `prisma:reset` | Reset database |
| `db:studio` | `prisma:studio` | Open Prisma Studio |

---

## 📊 Ports Reference

| Service | Port | Script |
|---------|------|--------|
| **Frontend** | 3000 | `yarn dev:fe` |
| **Backend GraphQL** | 3333 | `yarn dev:be` |
| **Mobile Expo** | 8081 | `yarn dev:mob` |
| **PostgreSQL** | 5433 | `yarn db:up` |
| **Prisma Studio** | 5555 | `yarn db:studio` |

---

## 🔗 Related Commands

### **Nx Commands**
```bash
# Run any Nx target
nx serve backend
nx build frontend
nx test shared

# Run multiple targets
nx run-many --target=build --all
nx run-many --target=build --projects=frontend,backend
```

### **Prisma Commands**
```bash
# Direct Prisma CLI
prisma generate --config libs/database/prisma.config.ts
prisma migrate dev --config libs/database/prisma.config.ts
prisma studio --config libs/database/prisma.config.ts
```

### **GraphQL Codegen Commands**
```bash
# Direct codegen CLI
cd libs/contracts
graphql-codegen --config codegen.ts
graphql-codegen --config codegen.ts --watch
```

---

## 💡 Tips & Tricks

### **Parallel Development**
```bash
# Run multiple commands in one terminal (Linux/Mac)
yarn dev:be & yarn codegen:watch

# Or use tmux/screen for multiple sessions
```

### **Quick Database Reset**
```bash
# One-liner to reset and reseed
yarn db:reset && yarn db:seed
```

### **Check What's Running**
```bash
# Windows
netstat -ano | findstr ":3000 :3333"

# Linux/Mac
lsof -i :3000 -i :3333
```

### **Kill Processes**
```bash
# Windows
taskkill /F /PID <pid>

# Linux/Mac
kill -9 <pid>
```

---

## 🎓 Learning Resources

- **Nx Documentation**: https://nx.dev
- **Prisma Docs**: https://www.prisma.io/docs
- **GraphQL Codegen**: https://the-guild.dev/graphql/codegen
- **TanStack Query**: https://tanstack.com/query
- **Next.js**: https://nextjs.org/docs

---

## ❓ Troubleshooting

### **Port Already in Use**
```bash
# Find process
netstat -ano | findstr ":3333"

# Kill it
taskkill /F /PID <pid>

# Or use helper script
./kill-and-start.bat
```

### **Codegen Fails**
```bash
# Make sure backend is running
yarn dev:be

# Check GraphQL endpoint
curl http://localhost:3333/graphql
```

### **Database Connection Error**
```bash
# Start database
yarn db:up

# Check it's running
docker ps

# Check logs
yarn db:logs
```

### **Build Fails**
```bash
# Clean everything
yarn clean

# Rebuild
yarn build:prod
```

---

## 📝 Adding New Scripts

When adding scripts, follow this pattern:

```json
{
  "scripts": {
    "namespace:target": "command",
    "namespace:target:variant": "command"
  }
}
```

**Examples:**
- `dev:frontend` - Development namespace, frontend target
- `build:frontend:production` - Build namespace, frontend target, production variant
- `db:migrate:deploy` - Database namespace, migrate target, deploy variant

---

## 🎉 Summary

**Most Used Scripts:**
```bash
yarn dev              # Start development
yarn codegen          # Generate GraphQL types
yarn db:seed          # Populate database
yarn build:prod       # Production build
yarn clean            # Clear cache
```

**Daily Workflow:**
```bash
yarn dev:be           # Terminal 1
yarn dev:fe           # Terminal 2
yarn codegen:watch    # Terminal 3
```

That's it! You now have a complete script reference for MedPrep AI! 🚀
