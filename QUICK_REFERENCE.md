# MedPrep AI - Quick Reference Cheat Sheet

## 🚀 Daily Commands

```bash
# Start development
yarn dev                 # Frontend + Backend
yarn dev:fe              # Frontend only
yarn dev:be              # Backend only

# Generate types
yarn codegen             # One-time generation
yarn codegen:watch       # Auto-generate on save

# Database
yarn db:seed             # Add sample data
yarn db:studio           # Open GUI
```

---

## 📦 All Available Scripts

### **Development**
| Command | Action |
|---------|--------|
| `yarn dev` | Start frontend + backend |
| `yarn dev:fe` | Start frontend (port 3000) |
| `yarn dev:be` | Start backend (port 3333) |
| `yarn dev:mob` | Start mobile app |

### **Build**
| Command | Action |
|---------|--------|
| `yarn build` | Build everything |
| `yarn build:prod` | Clean build (production) |
| `yarn build:fe` | Build frontend only |
| `yarn build:be` | Build backend only |
| `yarn build:libs` | Build all libraries |

### **Database**
| Command | Action |
|---------|--------|
| `yarn db:up` | Start PostgreSQL |
| `yarn db:down` | Stop PostgreSQL |
| `yarn db:generate` | Generate Prisma Client |
| `yarn db:migrate` | Run migrations |
| `yarn db:push` | Push schema (no migration) |
| `yarn db:seed` | Seed database |
| `yarn db:reset` | ⚠️ Delete all data |
| `yarn db:studio` | Open Prisma Studio GUI |

### **GraphQL Codegen**
| Command | Action |
|---------|--------|
| `yarn codegen` | Generate types (backend must run) |
| `yarn codegen:watch` | Auto-generate on save |
| `yarn codegen:all` | Generate all targets |

### **Testing**
| Command | Action |
|---------|--------|
| `yarn test` | Run affected tests |
| `yarn test:all` | Run all tests |
| `yarn test:frontend` | Frontend tests only |
| `yarn test:backend` | Backend tests only |

### **Utilities**
| Command | Action |
|---------|--------|
| `yarn clean` | Clear cache & dist |
| `yarn lint` | Lint code |
| `yarn format` | Format with Prettier |

---

## 🔥 Common Workflows

### **First Time Setup**
```bash
yarn install
yarn db:up
yarn db:migrate
yarn db:generate
yarn db:seed
```

### **Start Development**
```bash
# Terminal 1
yarn dev:be

# Terminal 2
yarn dev:fe

# Terminal 3 (optional)
yarn codegen:watch
```

### **After Schema Change**
```bash
yarn db:migrate
yarn db:generate
yarn codegen          # Backend must be running
```

### **Production Build**
```bash
yarn build:prod
```

---

## 📌 Key Ports

| Service | Port |
|---------|------|
| Frontend | 3000 |
| Backend GraphQL | 3333 |
| PostgreSQL | 5433 |
| Prisma Studio | 5555 |
| Mobile Expo | 8081 |

---

## 🆘 Quick Fixes

### **Port in use**
```bash
# Windows
netstat -ano | findstr ":3333"
taskkill /F /PID <pid>

# Linux/Mac
lsof -i :3333
kill -9 <pid>
```

### **Codegen fails**
```bash
# Backend must be running!
yarn dev:be          # Then run codegen
```

### **Database error**
```bash
yarn db:up           # Start database first
```

### **Build fails**
```bash
yarn clean           # Then rebuild
yarn build:prod
```

---

## 📂 Project Structure

```
medprepAI/
├── apps/
│   ├── backend/          # Express + GraphQL
│   ├── frontend/         # Next.js
│   └── mobile/           # React Native + Expo
├── libs/
│   ├── contracts/        # GraphQL schemas + operations
│   ├── database/         # Prisma schema + migrations
│   ├── auth/            # Better Auth config
│   └── shared/          # Shared utilities
└── package.json         # All scripts here
```

---

## 🎯 Script Shortcuts

| Long | Short |
|------|-------|
| `dev:frontend` | `dev:fe` |
| `dev:backend` | `dev:be` |
| `dev:mobile` | `dev:mob` |
| `build:frontend` | `build:fe` |
| `build:backend` | `build:be` |
| `db:generate` | `prisma:generate` |
| `db:migrate` | `prisma:migrate` |

---

## 💡 Pro Tips

✅ **Use watch mode during dev:** `yarn codegen:watch`  
✅ **Keep backend running for codegen**  
✅ **Seed database after reset:** `yarn db:reset && yarn db:seed`  
✅ **Check Prisma Studio for data:** `yarn db:studio`  
✅ **Build libs before apps:** `yarn build:libs`  

---

## 📚 Documentation Files

- `SCRIPTS_GUIDE.md` - Complete script reference
- `CODEGEN_SETUP_GUIDE.md` - GraphQL Codegen setup
- `GRAPHQL_CODEGEN_AUDIT.md` - Architecture analysis
- `PAGINATION_CODE.md` - Pagination implementation
- `CATALOG_FIXED.md` - Catalog programs setup
- `GRAPHQL_COURSES_READY.md` - GraphQL API reference

---

**Need more details?** Read `SCRIPTS_GUIDE.md` for complete documentation! 🚀
