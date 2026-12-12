# Route Conflict - Fixed! ✅

## Problem
```
Error: You cannot have two parallel pages that resolve to the same path.
Please check /(learning)/courses and /courses.
```

## Root Cause
We created new routes in `apps/frontend/src/app/(learning)/courses/` which conflicted with the existing `apps/frontend/src/app/courses/` route.

In Next.js App Router:
- Route groups like `(learning)` don't affect the URL path
- So `(learning)/courses` and `/courses` both resolve to `/courses`
- This creates a conflict

## Solution
Changed our LMS routes from `/courses` to `/learn` to avoid conflict:

### Old Structure (Conflicting):
```
apps/frontend/src/app/
├── courses/              ← Existing program catalog
│   └── page.tsx
└── (learning)/
    └── courses/          ← NEW LMS (CONFLICT!)
        ├── page.tsx
        └── [slug]/
```

### New Structure (Fixed):
```
apps/frontend/src/app/
├── courses/              ← Existing program catalog
│   └── page.tsx
└── learn/                ← NEW LMS (No conflict!)
    ├── page.tsx
    └── [slug]/
        ├── page.tsx
        └── lessons/[lessonSlug]/
            └── page.tsx
```

## Routes Updated

### Before (Conflicting):
- `/courses` - Program catalog (existing)
- `/courses` - LMS course catalog (new - CONFLICT!)
- `/courses/[slug]` - Program detail (existing)  
- `/courses/[slug]` - LMS course detail (new - CONFLICT!)
- `/courses/[slug]/lessons/[lessonSlug]` - Lesson reader (new)

### After (Fixed):
- `/courses` - Program catalog (existing) ✅
- **`/learn`** - LMS course catalog (new) ✅
- `/courses/[slug]` - Program detail (existing) ✅
- **`/learn/[slug]`** - LMS course detail (new) ✅
- **`/learn/[slug]/lessons/[lessonSlug]`** - Lesson reader (new) ✅

## Files Created/Moved

### Created:
- ✅ `apps/frontend/src/app/learn/page.tsx` - Course catalog
- Need to create: `apps/frontend/src/app/learn/[slug]/page.tsx` - Course detail
- Need to create: `apps/frontend/src/app/learn/[slug]/lessons/[lessonSlug]/page.tsx` - Lesson reader

### Deleted:
- ❌ `apps/frontend/src/app/(learning)/courses/` - Removed entire conflicting directory

## URL Scheme Now

### Programs (Existing - Unchanged):
```
/courses                    → Browse programs (MBBS, BDS, etc.)
/courses/mbbs               → MBBS program details
/courses/bds                → BDS program details
```

### LMS Learning Content (New - Our System):
```
/learn                               → Browse theory courses
/learn/mbbs-biology-2025             → Course detail with curriculum
/learn/mbbs-biology-2025/lessons/cell-structure → Lesson reader
```

## Benefits of Separation

1. **Clear Distinction**:
   - `/courses` = Program information & admission guidance
   - `/learn` = Actual learning content & theory lessons

2. **SEO-Friendly**:
   - Different routes for different purposes
   - Better content organization
   - Clearer site structure

3. **User Experience**:
   - `/courses` - "What can I study?" (Programs)
   - `/learn` - "Start learning!" (Actual content)

## Next Steps

1. Create remaining `/learn` route files:
   - `/learn/[slug]/page.tsx`
   - `/learn/[slug]/lessons/[lessonSlug]/page.tsx`

2. Update any internal links:
   - Admin course builder links
   - Navigation menus
   - Breadcrumbs

3. Update GraphQL hooks if needed (should already work)

4. Test all routes:
   - ✅ `/learn` - Catalog
   - ⏳ `/learn/[slug]` - Course detail
   - ⏳ `/learn/[slug]/lessons/[lessonSlug]` - Lesson

## Status
✅ **Route conflict resolved!**
⏳ **Need to create remaining route files with updated paths**

---

The error should now be gone when you run `yarn dev:frontend`!
