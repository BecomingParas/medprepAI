# How to Restart Your Servers

## The Issue

The backend server is failing to start because it needs to pick up the new `coursesTypeDefs` we just added.

## Quick Fix - Restart Your Servers Manually

### 1. Stop all running servers

In your terminal where servers are running, press `Ctrl+C` to stop them.

### 2. Clear the NX cache

```bash
cd /c/Users/paras/OneDrive/Desktop/project/medprepAI
npx nx reset
```

### 3. Start the backend

```bash
npm run dev:backend
```

Wait for it to fully start. You should see:
- "Debugger listening on ws://localhost:9229/..."
- "🚀 Server ready at http://localhost:3333/graphql"

### 4. In a NEW terminal, start the frontend

```bash
cd /c/Users/paras/OneDrive/Desktop/project/medprepAI
npm run dev:frontend
```

## What We Built

✅ Complete GraphQL schema for courses (`coursesTypeDefs`)
✅ All backend resolvers for CRUD operations
✅ Frontend library with TypeScript types
✅ Admin course management UI
✅ Integration with admin dashboard

## Test After Restart

1. Open http://localhost:4200
2. Login as admin
3. Go to `/admin`
4. Click "Learning Content"
5. Create your first course!

## If You Still See Errors

### Error: "coursesTypeDefs is not exported"
- Make sure you ran `npx nx reset`
- Restart both servers completely
- Check that `libs/contracts/src/index.ts` has the export

### Error: "Failed to fetch"
- Backend isn't running
- Check backend terminal for errors
- Make sure it's on port 3333

### Error: "Query.publishedCourses defined in resolvers, but not in schema"
- This means the schema didn't load
- Restart the backend
- Check `apps/backend/src/main.ts` has `coursesTypeDefs` in the typeDefs array

## Files We Created/Modified

1. `libs/contracts/src/lib/courses.graphql.ts` - GraphQL schema & queries
2. `libs/contracts/src/index.ts` - Export coursesTypeDefs
3. `apps/backend/src/features/courses/courses.resolvers.ts` - Backend logic
4. `apps/backend/src/main.ts` - Added coursesTypeDefs to Apollo Server
5. `apps/frontend/src/lib/courses.ts` - Frontend types & hooks
6. `apps/frontend/src/features/pages/admin-course-management.tsx` - Admin UI
7. `apps/frontend/src/app/(learning)/admin/content-courses/page.tsx` - Route
8. `apps/frontend/src/features/pages/admin.tsx` - Added "Learning Content" link

Everything is in place - you just need fresh server instances!
