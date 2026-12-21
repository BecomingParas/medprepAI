# 🔧 Course System Troubleshooting Guide

## Common Issues and Solutions

### 🚫 Seed Errors

#### Error: "Cannot find admin user"

**Problem:**
```
❌ No superadmin user found in database.
Please run the full seed first: npx nx run database:seed
```

**Solution:**
1. Check `.env` file has `BOOTSTRAP_SUPERADMIN_EMAIL`
2. Ensure the email exists in your database
3. Verify the user has `role = 'superadmin'` or `role = 'admin'`

**Fix:**
```bash
# Method 1: Check if user exists
npx prisma studio
# Navigate to User table, look for your email

# Method 2: Create admin manually in Prisma Studio
# 1. Open User table
# 2. Find your user by email
# 3. Change role field to "superadmin"
# 4. Save

# Method 3: Re-run full seed with correct email
# Edit .env:
BOOTSTRAP_SUPERADMIN_EMAIL=correct-email@example.com
# Then:
npx nx run database:seed
```

---

#### Error: "Duplicate slug"

**Problem:**
```
Unique constraint failed on the fields: (`slug`)
```

**Solution:**
Courses already exist. You have two options:

**Option 1: Delete existing courses**
```bash
# Open Prisma Studio
npx prisma studio

# Navigate to tables and delete in this order:
# 1. Lesson table - delete all lessons
# 2. CourseModule table - delete all modules  
# 3. Course table - delete courses

# Then re-run seed
npx nx run database:seed
```

**Option 2: Keep existing, skip seed**
```bash
# Your courses are already there!
# Just visit /admin/content-courses to see them
```

---

#### Error: "Cannot connect to database"

**Problem:**
```
Can't reach database server at `localhost:5432`
```

**Solution:**
1. Check if PostgreSQL is running
2. Verify `.env` database connection string
3. Test connection

**Fix:**
```bash
# Check if PostgreSQL is running (Windows)
# Open Services, look for PostgreSQL

# Or check Docker if using docker-compose
docker ps

# Verify .env has correct DATABASE_URL
DATABASE_URL="postgresql://user:password@localhost:5432/dbname"

# Test connection
npx prisma db pull
```

---

### 🎨 UI Issues

#### Issue: "Admin link not showing in sidebar"

**Problem:** Can't find the course management link

**Solution:**
1. Ensure you're logged in as admin
2. Check user role
3. Refresh page

**Fix:**
```bash
# Verify user role in Prisma Studio
npx prisma studio
# User table → Find your user → Check role field
# Should be "admin" or "superadmin"

# If role is "student", change to "superadmin"
# Save and refresh browser
```

---

#### Issue: "Courses not appearing on /courses"

**Problem:** Public catalog is empty

**Solution:**
Only **PUBLISHED** courses appear on public catalog.

**Fix:**
1. Go to `/admin/content-courses`
2. Find your course
3. Click **"Publish"** button
4. Refresh `/courses`

**Note:** Draft courses only visible in admin panel.

---

#### Issue: "Rich text editor not loading"

**Problem:** Blank editor or missing toolbar

**Solution:**
Tiptap packages may be missing.

**Fix:**
```bash
# Install dependencies
npm install
# or
yarn install

# If still not working, check package.json has:
# - @tiptap/react
# - @tiptap/starter-kit
# - @tiptap/pm

# Restart dev server
npm run dev
```

---

#### Issue: "Content not saving"

**Problem:** Clicking save does nothing

**Solution:**
1. Check network tab for errors
2. Verify backend is running
3. Check GraphQL endpoint

**Fix:**
```bash
# Ensure backend is running on port 3333
npm run dev:backend
# or
npx nx serve backend

# Check browser console for errors
# F12 → Console tab

# Check Network tab for failed GraphQL requests
# F12 → Network tab → Filter: "graphql"

# Verify GRAPHQL_URL in frontend .env
NEXT_PUBLIC_GRAPHQL_URL=http://localhost:3333/graphql
```

---

### 🗄️ Database Issues

#### Issue: "Prisma Client out of sync"

**Problem:**
```
Error: @prisma/client did not initialize yet
```

**Solution:**
Regenerate Prisma Client.

**Fix:**
```bash
# Navigate to database package
cd libs/database

# Generate Prisma Client
npx prisma generate

# Go back to root
cd ../..

# Restart dev server
npm run dev
```

---

#### Issue: "Migration pending"

**Problem:**
```
Your database is not in sync with your Prisma schema
```

**Solution:**
Run migrations.

**Fix:**
```bash
# Push schema changes
npx prisma db push

# Or run migrations
npx prisma migrate dev

# Regenerate client
npx prisma generate
```

---

### 🔐 Permission Issues

#### Issue: "Access denied to admin routes"

**Problem:** 403 Forbidden on `/admin/content-courses`

**Solution:**
User doesn't have admin permissions.

**Fix:**
```bash
# Method 1: Prisma Studio
npx prisma studio
# User table → Find user → Set role = "superadmin"

# Method 2: SQL (if you have direct access)
UPDATE "User" SET role = 'superadmin' WHERE email = 'your-email@example.com';

# Then logout and login again
```

---

#### Issue: "Student can access admin panel"

**Problem:** Security concern

**Solution:**
This shouldn't happen if middleware is working.

**Fix:**
1. Check `apps/frontend/src/middleware.ts`
2. Verify permission checks in page component
3. Clear browser cache and cookies
4. Logout and login again

---

### 🎥 Content Issues

#### Issue: "Images not displaying"

**Problem:** Course thumbnails or lesson images broken

**Solution:**
1. Check image URLs are valid
2. Verify HTTPS URLs
3. Check CORS if external images

**Fix:**
```typescript
// Use Unsplash or other image service
thumbnail: "https://images.unsplash.com/photo-123?auto=format&fit=crop&w=1200"

// Or use Next.js Image optimization
import Image from 'next/image'
<Image src={thumbnail} alt="Course" width={1200} height={630} />
```

---

#### Issue: "Markdown not rendering"

**Problem:** Content shows as plain text

**Solution:**
Rich text editor should handle this automatically.

**Fix:**
1. Check if content is saved as HTML or Markdown
2. Verify Tiptap configuration
3. Use editor's HTML output format

```typescript
// In editor
const content = editor.getHTML() // Not getJSON() or getText()
```

---

### 🚀 Performance Issues

#### Issue: "Course list loads slowly"

**Problem:** Too many courses or large queries

**Solution:**
Implement pagination or optimize queries.

**Fix:**
```typescript
// Add pagination to query
const { data } = useQuery(adminCoursesOptions({
  page: 1,
  limit: 20
}))

// Or use virtual scrolling for large lists
```

---

#### Issue: "Editor is laggy"

**Problem:** Large lesson content causes delays

**Solution:**
1. Debounce auto-save
2. Optimize editor extensions
3. Reduce frequency of updates

**Fix:**
```typescript
// Debounce auto-save (already implemented)
const debouncedSave = useMemo(
  () => debounce((content) => save(content), 2000),
  []
)
```

---

### 🌐 Browser Issues

#### Issue: "Works in Chrome but not Firefox/Safari"

**Problem:** Browser compatibility

**Solution:**
1. Check console for errors specific to browser
2. Verify CSS compatibility
3. Test polyfills

**Fix:**
```bash
# Update dependencies
npm update

# Check for browser-specific errors in console
# F12 → Console

# Test in incognito mode (disable extensions)
```

---

#### Issue: "Mobile layout broken"

**Problem:** Responsive design issues

**Solution:**
Tailwind CSS should handle this, but check breakpoints.

**Fix:**
```typescript
// Check responsive classes
className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"

// Test in browser dev tools
// F12 → Toggle device toolbar (Ctrl+Shift+M)
```

---

## 🔍 Debugging Tools

### Browser DevTools

**Console Tab:**
```javascript
// Check for JavaScript errors
// Look for red errors or warnings

// Test API calls manually
fetch('http://localhost:3333/graphql', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    query: '{ publishedCourses { id title } }'
  })
}).then(r => r.json()).then(console.log)
```

**Network Tab:**
```
1. Open Network tab
2. Filter by "graphql"
3. Click on request
4. Check:
   - Request payload
   - Response
   - Status code
   - Headers
```

**React DevTools:**
```
1. Install React DevTools extension
2. Open Components tab
3. Inspect component props/state
4. Check hooks
```

### Prisma Studio

```bash
# Open Prisma Studio
npx prisma studio

# Browse tables:
# - Course (see all courses)
# - CourseModule (see modules)
# - Lesson (see lessons)
# - User (check roles)

# Manual data fixes:
# - Edit records
# - Delete records
# - Add records
```

### Backend Logs

```bash
# Check backend terminal for errors
# Look for:
# - GraphQL errors
# - Database errors
# - Authentication errors

# Enable debug mode if needed
LOG_LEVEL=debug npm run dev:backend
```

---

## 📋 Verification Checklist

After troubleshooting, verify everything works:

### Database
- [ ] PostgreSQL running
- [ ] Prisma Client generated
- [ ] Migrations applied
- [ ] Seed data exists

### Backend
- [ ] Server running on port 3333
- [ ] GraphQL playground accessible
- [ ] No errors in terminal

### Frontend
- [ ] Dev server running on port 3000
- [ ] No console errors
- [ ] API calls succeeding

### Authentication
- [ ] Can login as admin
- [ ] User role is correct
- [ ] Permissions working

### Courses
- [ ] Can access `/admin/content-courses`
- [ ] Courses listed
- [ ] Can create new course
- [ ] Builder loads
- [ ] Editor works
- [ ] Can save content
- [ ] Can publish course
- [ ] Public catalog shows published courses

---

## 🆘 Still Having Issues?

### Check These Files

1. **Environment variables** (`.env`)
```bash
DATABASE_URL="postgresql://..."
BOOTSTRAP_SUPERADMIN_EMAIL="email@example.com"
NEXT_PUBLIC_GRAPHQL_URL="http://localhost:3333/graphql"
```

2. **Package.json** (dependencies installed)
```bash
npm install
```

3. **Prisma schema** (libs/database/prisma/schema.prisma)
```bash
npx prisma format
npx prisma validate
```

4. **Backend running** (apps/backend)
```bash
npx nx serve backend
```

5. **Frontend running** (apps/frontend)
```bash
npx nx serve frontend
```

### Reset Everything (Nuclear Option)

**⚠️ Warning: This deletes all data!**

```bash
# 1. Stop all servers
# Ctrl+C in all terminals

# 2. Reset database
npx prisma migrate reset

# 3. Run seed
npx nx run database:seed

# 4. Restart servers
npm run dev
```

---

## 📞 Get Help

### Documentation
1. **COURSE_DASHBOARD_GUIDE.md** - Main guide
2. **QUICK_COURSE_REFERENCE.md** - Quick reference
3. **README_COURSE_SYSTEM.md** - Overview

### Common Commands
```bash
# Prisma
npx prisma studio          # View database
npx prisma generate        # Generate client
npx prisma db push         # Push schema changes
npx prisma migrate dev     # Run migrations

# Seed
npx nx run database:seed   # Full seed
tsx libs/database/prisma/seed-courses-only.ts  # Courses only

# Development
npm run dev                # Start all
npm run dev:frontend       # Frontend only
npm run dev:backend        # Backend only

# Debug
npm run build              # Check for build errors
npm run lint               # Check for lint errors
```

---

## ✅ Prevention Tips

### Best Practices

1. **Always commit working state** before making changes
2. **Test in development** before pushing to production
3. **Keep dependencies updated** but test after updates
4. **Use TypeScript** to catch errors early
5. **Check console regularly** during development
6. **Keep Prisma schema in sync** with database
7. **Back up data** before major changes
8. **Document custom changes** for future reference

### Regular Maintenance

```bash
# Weekly
npm update                 # Update dependencies
npx prisma migrate dev     # Apply new migrations

# Monthly  
npm audit                  # Check security issues
npm audit fix              # Fix vulnerabilities

# Before deployment
npm run build              # Test build
npm run lint               # Check code quality
npm test                   # Run tests (if you have them)
```

---

## 🎯 Quick Fixes Reference

| Problem | Quick Fix |
|---------|-----------|
| Seed fails | Check BOOTSTRAP_SUPERADMIN_EMAIL in .env |
| Can't login as admin | Change role to 'superadmin' in Prisma Studio |
| Courses not visible | Click "Publish" in admin panel |
| Editor not loading | npm install && restart server |
| Images broken | Check HTTPS URLs |
| Slow performance | Implement pagination |
| Database error | npx prisma db push |
| Client out of sync | npx prisma generate |
| Backend not responding | npx nx serve backend |
| Frontend not loading | Clear cache, restart server |

---

**Most issues can be solved by:**
1. Checking environment variables
2. Verifying backend is running
3. Ensuring user has admin role
4. Regenerating Prisma Client
5. Restarting dev server

**Good luck!** 🚀

---

**Still stuck? Check the documentation files or inspect the code - everything is well-structured and commented!** 📚
