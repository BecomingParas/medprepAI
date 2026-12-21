# Course Content System - Quick Start Guide

## What We Built

A complete **Course Content Management System** for MedPrep AI Nepal that enables you to create GeeksforGeeks-style learning content for MBBS entrance preparation.

## Current Status: ✅ Phase 1 Complete

### What's Working Right Now:

1. **Admin Course Management** - Create, edit, delete, and publish courses
2. **GraphQL API** - Full backend support for courses, modules, and lessons
3. **TypeScript Integration** - Complete type safety across the stack
4. **Authorization** - Proper admin-only protection

## How to Test It

### 1. Start Your Servers

```bash
# Terminal 1 - Backend
npm run dev:backend

# Terminal 2 - Frontend  
npm run dev:frontend
```

### 2. Access Admin Interface

1. Open your browser to `http://localhost:4200` (or your frontend port)
2. Login as an admin user
3. Navigate to `/admin`
4. You'll see a new "Learning Content" card

### 3. Create Your First Course

1. Click "Learning Content" card
2. Click "Create course" button
3. Fill in the form:
   - **Title:** MBBS Entrance Preparation 2027
   - **Slug:** mbbs-entrance-2027 (auto-generated)
   - **Description:** Comprehensive preparation for MECEE-BL covering Physics, Chemistry, and Biology
   - **Level:** Intermediate
   - **Price:** 0 (or set a price)
   - Click the "Featured course" checkbox if you want
4. Click "Create course"

The form will save and attempt to redirect to the course builder (which we'll build next in Phase 2).

## File Structure

```
medprepAI/
├── libs/
│   ├── contracts/
│   │   └── src/lib/
│   │       └── courses.graphql.ts         # GraphQL queries/mutations
│   └── database/
│       └── prisma/
│           └── schema.prisma              # Course/Module/Lesson models exist
│
├── apps/
│   ├── backend/
│   │   └── src/features/courses/
│   │       └── courses.resolvers.ts       # GraphQL resolvers (CRUD logic)
│   │
│   └── frontend/
│       └── src/
│           ├── lib/
│           │   └── courses.ts             # TypeScript types & query hooks
│           │
│           ├── features/pages/
│           │   ├── admin.tsx              # Main admin dashboard (updated)
│           │   └── admin-course-management.tsx  # Course list & CRUD UI
│           │
│           └── app/(learning)/admin/
│               └── content-courses/
│                   └── page.tsx           # Route: /admin/content-courses
│
└── COURSE_CONTENT_PROGRESS.md            # Detailed progress document
```

## Key Features Implemented

### Backend (GraphQL Resolvers)
- ✅ Course CRUD with auto-slug generation
- ✅ Module management with position tracking
- ✅ Lesson management with position tracking
- ✅ Reordering support (drag-and-drop ready)
- ✅ Publish/unpublish workflows
- ✅ Authorization checks (admin-only, enrollment checks)
- ✅ Related questions integration
- ✅ Prev/Next lesson navigation
- ✅ Progress tracking

### Frontend (Admin UI)
- ✅ Course list with status badges
- ✅ Create/Edit course modal
- ✅ Delete confirmation dialog
- ✅ Quick publish button
- ✅ Responsive design with Tailwind + shadcn/ui
- ✅ Toast notifications
- ✅ Loading and error states
- ✅ Navigation to course builder

### TypeScript Types
- ✅ Full type safety for Course, Module, Lesson
- ✅ Enums for CourseLevel, CourseStatus, LessonType
- ✅ Input types for all mutations
- ✅ TanStack Query integration with queryOptions

## What's Next: Phase 2 - Course Builder

The next step is to build:

### 1. Course Builder UI (`/admin/courses/[courseId]/builder`)
A hierarchical interface where you:
- See all modules (Physics, Chemistry, Biology) in the left sidebar
- See lessons for the selected module in the main area
- Drag-and-drop to reorder modules and lessons
- Click "+ Module" to add subjects
- Click "+ Add Lesson" to create theory notes
- Click on a lesson to edit its content

### 2. Rich Text Lesson Editor (`/admin/lessons/[lessonId]/edit`)
A Tiptap-based editor where you:
- Write theory content with rich formatting
- Add headings, paragraphs, lists, tables
- Insert images, diagrams, equations (KaTeX)
- Add callout blocks (info, warning, tip)
- Attach related MCQs
- Preview before publishing
- Autosave every 30 seconds

## Content Structure Example

Here's how your content will be organized:

```
Course: MBBS Entrance Preparation 2027
│
├── Module: Physics (Subject)
│   ├── Lesson: Introduction to Mechanics
│   ├── Lesson: Newton's Laws
│   ├── Lesson: Work, Energy & Power
│   └── Lesson: Rotational Motion
│
├── Module: Chemistry (Subject)
│   ├── Lesson: Atomic Structure
│   ├── Lesson: Chemical Bonding
│   └── Lesson: Thermodynamics
│
└── Module: Biology (Subject)
    ├── Lesson: Cell Biology
    ├── Lesson: Photosynthesis
    ├── Lesson: Human Physiology - Circulatory System
    └── Lesson: Genetics Fundamentals
```

Each lesson will contain:
- Rich theory content (like a GeeksforGeeks article)
- Images and diagrams
- Important concept callouts
- Mathematical equations
- Related practice MCQs
- Reading time estimate
- Completion tracking

## Testing Checklist

After implementing Phase 2, you'll be able to:

- [ ] Create a course
- [ ] Add modules (Physics, Chemistry, Biology)
- [ ] Add lessons to each module
- [ ] Write rich theory content in Tiptap editor
- [ ] Reorder modules with drag-and-drop
- [ ] Reorder lessons with drag-and-drop
- [ ] Publish individual lessons
- [ ] Publish the entire course
- [ ] Preview lesson content

Then in Phase 3 (Student Experience):

- [ ] Browse courses as a student
- [ ] Enroll in a course
- [ ] Read lessons with GeeksforGeeks-style layout
- [ ] Mark lessons as complete
- [ ] Track reading progress
- [ ] Navigate prev/next lessons
- [ ] Practice related MCQs

## Commands Reference

```bash
# Install dependencies (when adding Tiptap in Phase 2)
npm install @tiptap/react @tiptap/starter-kit @tiptap/extension-image
npm install katex react-katex
npm install @dnd-kit/core @dnd-kit/sortable

# Generate Prisma client (if schema changes)
npx prisma generate --config=libs/database/prisma.config.ts

# Run database migrations (if needed)
npx prisma migrate dev --config=libs/database/prisma.config.ts

# Start development servers
npm run dev              # Both frontend and backend
npm run dev:frontend     # Frontend only
npm run dev:backend      # Backend only
```

## Troubleshooting

### "Course not found" error
- Make sure the backend is running
- Check that you're logged in as an admin
- Verify the course was actually created (check admin courses list)

### "Permission denied" error
- Make sure your user has `PERMISSIONS.manageContent`
- Check the user's role in the database (should be 'admin' or similar)

### GraphQL errors
- Check the browser console for detailed error messages
- Verify the backend GraphQL endpoint is running (usually `localhost:3333/graphql`)
- Test GraphQL queries directly using the GraphQL Playground

### Type errors
- Run `npm run build` to check for TypeScript errors
- Make sure `@sass-project/contracts` is properly built
- Restart your TypeScript server in VS Code

## Support

If you run into issues:
1. Check `COURSE_CONTENT_PROGRESS.md` for detailed implementation notes
2. Review `COURSE_CONTENT_IMPLEMENTATION_PLAN.md` for the full architecture
3. Look at the existing code in `apps/backend/src/features/courses/`
4. Check GraphQL resolvers for authorization and business logic

## Next Steps

Ready to continue? Say:
- **"Build the course builder"** - I'll create the module/lesson hierarchy UI
- **"Add the rich text editor"** - I'll integrate Tiptap for lesson content
- **"Build student experience"** - I'll create the GeeksforGeeks-style reading interface

Let's build an amazing learning platform! 🚀
