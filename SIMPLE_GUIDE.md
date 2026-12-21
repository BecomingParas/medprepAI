# 🚀 Simple Guide - Run Your Project

## ✅ **Two Commands - That's It!**

### **Terminal 1 - Backend**
```bash
yarn dev:backend
```

### **Terminal 2 - Frontend**
```bash
yarn dev:frontend
```

**Done!** Your app runs at http://localhost:3000

---

## 🤔 **What is `yarn codegen`? Do I Need It?**

### **Short Answer: Only when you change GraphQL schema**

`yarn codegen` generates TypeScript types from your GraphQL schema. Think of it like this:

**WITHOUT codegen:**
```typescript
// You have to manually type everything ❌
interface Course {
  id: string;
  title: string;
  description: string;
  // ... 20 more fields you have to type manually
}
```

**WITH codegen:**
```typescript
// Types are auto-generated ✅
import { Course } from '@sass-project/contracts/generated/graphql-types';
// All fields, all types, automatically correct!
```

---

## 📋 **When Do You Run `yarn codegen`?**

### ✅ **Run it when:**
1. You add a new GraphQL query in backend
2. You add a new field to a GraphQL type
3. You create a new mutation
4. You change any `.graphql.ts` file

### ❌ **Don't need to run when:**
1. You're just changing frontend UI
2. You're just changing CSS/styling
3. You're adding React components
4. Backend schema hasn't changed

---

## 🎯 **Example Workflow**

### **Normal Day - Just Coding UI:**
```bash
# Start your servers
yarn dev:backend    # Terminal 1
yarn dev:frontend   # Terminal 2

# That's it! Code all day, no codegen needed
```

### **Day You Add New Backend Feature:**
```bash
# 1. Start servers
yarn dev:backend    # Terminal 1
yarn dev:frontend   # Terminal 2

# 2. Add new GraphQL type in backend
# Example: Add a new "Review" type

# 3. Generate types so frontend knows about it
yarn codegen       # Terminal 3

# 4. Now use the new types in frontend
import { Review } from '@sass-project/contracts/generated/graphql-types';
```

---

## 🔥 **Real-World Example**

**Scenario:** You want to add a "rating" field to Course

### **Step 1: Edit Backend Schema**
```typescript
// apps/backend/src/courses/courses.schema.graphql.ts
type Course {
  id: ID!
  title: String!
  rating: Float!  // ← NEW FIELD
}
```

### **Step 2: Run Codegen**
```bash
yarn codegen
```

### **Step 3: Use in Frontend**
```typescript
// Now TypeScript knows about the new field!
import { Course } from '@sass-project/contracts/generated/graphql-types';

function CourseCard({ course }: { course: Course }) {
  return <div>{course.rating}</div>  // ✅ TypeScript knows this exists!
}
```

---

## 💡 **Benefits of Codegen**

### Without Codegen ❌
```typescript
// Manual types - can get out of sync
const course = {
  id: data.id,
  title: data.title,
  rating: data.rating  // ❌ Typo! Backend has "averageRating"
}
// App crashes at runtime 💥
```

### With Codegen ✅
```typescript
// Auto-generated types - always in sync
const course: Course = data;
// ✅ TypeScript error: Property 'rating' does not exist
// ✅ You fix it before running the app!
```

---

## 🎓 **Think of it Like This**

**GraphQL Schema** = Contract between backend and frontend

**Codegen** = Translator that converts that contract into TypeScript types

**You run codegen** = "Hey translator, the contract changed, update the types!"

---

## 🚦 **Your Daily Workflow**

### **Morning (Start your day):**
```bash
# Terminal 1
yarn dev:backend

# Terminal 2  
yarn dev:frontend

# Browse to http://localhost:3000
```

### **During Development:**
Just code! Both have hot-reload.

### **If You Changed Backend Schema:**
```bash
# Terminal 3
yarn codegen
```

That's it!

---

## ⚡ **Quick Commands Summary**

```bash
# Start backend
yarn dev:backend

# Start frontend
yarn dev:frontend

# Generate types (only when backend schema changes)
yarn codegen

# View database
yarn db:studio

# Seed database (if empty)
yarn db:seed
```

---

## 🎯 **Bottom Line**

### **Daily:** 
Just run `yarn dev:backend` and `yarn dev:frontend`

### **Occasionally:**
Run `yarn codegen` when you change GraphQL schema

### **Rarely:**
Run `yarn db:seed` to reset database

---

## 🎊 **You're Ready!**

Most of the time, you only need:
```bash
yarn dev:backend    # Terminal 1
yarn dev:frontend   # Terminal 2
```

Codegen is just a helper tool that makes your life easier by auto-generating types. You don't have to use it if you prefer manual typing, but it saves a LOT of time!

**Happy coding! 🚀**
