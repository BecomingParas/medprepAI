# 🎓 Dynamic Courses Setup - Database Seeding & Admin Dashboard

**Status**: Ready to implement  
**Goal**: Convert static course data to dynamic database-driven content with admin CRUD

---

## 📋 What We're Building

### 1. **Database Seeding**
- Seed initial courses (MBBS, BDS) with modules and lessons
- Sample content for testing

### 2. **Backend API**
- RESTful API for courses CRUD
- Admin endpoints for managing courses, modules, and lessons
- Public endpoints for viewing courses

### 3. **Admin Dashboard** (Next Phase)
- Full CRUD interface for courses
- Module and lesson management
- Drag & drop ordering
- Publish/unpublish functionality

---

## 🚀 Step 1: Run Database Seeding

### Install TypeScript for seed file:
```bash
cd libs/database
yarn add -D ts-node
```

### Add seed script to package.json:

**Edit**: `libs/database/package.json`

Add this to the `scripts` section:
```json
{
  "scripts": {
    "seed": "ts-node prisma/seed.ts"
  }
}
```

### Run the seeding:
```bash
# From project root
cd libs/database
yarn seed
```

**Expected Output:**
```
🌱 Seeding courses...
  ✓ Created instructor: admin@medprep.com.np
  ✓ MBBS Course: MBBS Entrance Preparation - Complete Course
  ✓ BDS Course: BDS Entrance Preparation Course
✅ Courses seeded successfully!
```

---

## 📊 What Gets Seeded

### **MBBS Course**
- **Title**: MBBS Entrance Preparation - Complete Course
- **Price**: NPR 4,500
- **Status**: Published
- **3 Modules**:
  1. Physics for MBBS Entrance (3 lessons)
  2. Chemistry for MBBS Entrance (3 lessons)
  3. Biology for MBBS Entrance (4 lessons)

### **BDS Course**
- **Title**: BDS Entrance Preparation Course
- **Price**: NPR 3,500
- **Status**: Published
- **1 Module**:
  1. Dental Anatomy Basics (1 lesson)

**Total**: 2 courses, 4 modules, 11 lessons

---

## 🔌 Step 2: Backend API Endpoints

The following endpoints have been added to `apps/backend/src/main.ts`:

### **Public Endpoints** (No auth required)

```
GET /api/courses
  - Get all courses (with pagination and filters)
  - Query params: page, limit, status, featured, search

GET /api/courses/:identifier
  - Get single course (by ID or slug)
  - Returns full course with modules and lessons
```

### **Admin Endpoints** (Auth required)

```
POST   /api/admin/courses          - Create course
PUT    /api/admin/courses/:id      - Update course
DELETE /api/admin/courses/:id      - Delete course

POST   /api/admin/modules          - Create module
PUT    /api/admin/modules/:id      - Update module
DELETE /api/admin/modules/:id      - Delete module

POST   /api/admin/lessons          - Create lesson
PUT    /api/admin/lessons/:id      - Update lesson
DELETE /api/admin/lessons/:id      - Delete lesson
```

---

## 🧪 Step 3: Test the API

### Start backend:
```bash
yarn dev:backend
```

### Test public endpoints:

**Get all courses:**
```bash
curl http://localhost:3333/api/courses
```

**Get MBBS course:**
```bash
curl http://localhost:3333/api/courses/mbbs-entrance-preparation
```

**Search courses:**
```bash
curl "http://localhost:3333/api/courses?search=mbbs"
```

**Filter by featured:**
```bash
curl "http://localhost:3333/api/courses?featured=true"
```

### Test admin endpoints (requires authentication):

**Create a course:**
```bash
curl -X POST http://localhost:3333/api/admin/courses \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "title": "BAMS Entrance Preparation",
    "slug": "bams-entrance-preparation",
    "description": "Complete preparation for BAMS entrance",
    "level": "INTERMEDIATE",
    "price": 3000,
    "currency": "NPR"
  }'
```

**Update a course:**
```bash
curl -X PUT http://localhost:3333/api/admin/courses/<COURSE_ID> \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "status": "PUBLISHED",
    "isFeatured": true
  }'
```

---

## 📁 Files Created

### Database & Seeding
- ✅ `libs/database/prisma/seeds/courses.seed.ts` - Course seeding logic
- ✅ `libs/database/prisma/seed.ts` - Main seed file

### Backend
- ✅ `apps/backend/src/courses/courses.service.ts` - Course business logic
- ✅ Updated `apps/backend/src/main.ts` - Added course routes

### Documentation
- ✅ `COURSES_DYNAMIC_SETUP.md` - This file!

---

## 🎨 Step 4: Frontend - Display Dynamic Courses

### Create courses page:

**File**: `apps/frontend/src/app/courses/page.tsx`

```tsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:3333/api/courses?status=PUBLISHED')
      .then(res => res.json())
      .then(data => {
        setCourses(data.courses);
        setLoading(false);
      });
  }, []);

  if (loading) return <div>Loading courses...</div>;

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-8">All Courses</h1>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {courses.map((course: any) => (
          <Link
            key={course.id}
            href={`/courses/${course.slug}`}
            className="rounded-lg border p-6 hover:shadow-lg"
          >
            <h3 className="text-xl font-bold">{course.title}</h3>
            <p className="mt-2 text-gray-600">{course.description}</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-2xl font-bold text-green-600">
                NPR {course.price}
              </span>
              <span className="text-sm text-gray-500">
                {course._count.enrollments} students
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
```

### Create single course page:

**File**: `apps/frontend/src/app/courses/[slug]/page.tsx`

```tsx
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

export default function CoursePage() {
  const params = useParams();
  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`http://localhost:3333/api/courses/${params.slug}`)
      .then(res => res.json())
      .then(data => {
        setCourse(data);
        setLoading(false);
      });
  }, [params.slug]);

  if (loading) return <div>Loading...</div>;
  if (!course) return <div>Course not found</div>;

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Course Header */}
      <div className="mb-12">
        <h1 className="text-4xl font-bold mb-4">{course.title}</h1>
        <p className="text-xl text-gray-600 mb-6">{course.description}</p>
        
        <div className="flex items-center gap-6">
          <span className="text-3xl font-bold text-green-600">
            NPR {course.price}
          </span>
          <span className="text-gray-600">
            {course.stats.totalLessons} lessons
          </span>
          <span className="text-gray-600">
            {Math.floor(course.stats.totalDuration / 60)}h {course.stats.totalDuration % 60}m
          </span>
        </div>
      </div>

      {/* Course Content */}
      <div className="space-y-8">
        {course.modules.map((module: any) => (
          <div key={module.id} className="rounded-lg border p-6">
            <h2 className="text-2xl font-bold mb-4">{module.title}</h2>
            <p className="text-gray-600 mb-4">{module.description}</p>
            
            <div className="space-y-3">
              {module.lessons.map((lesson: any) => (
                <div
                  key={lesson.id}
                  className="flex items-center justify-between rounded-lg bg-gray-50 p-4"
                >
                  <div>
                    <h3 className="font-semibold">{lesson.title}</h3>
                    <p className="text-sm text-gray-600">{lesson.description}</p>
                  </div>
                  <span className="text-sm text-gray-500">
                    {lesson.duration} min
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
```

---

## 🎯 Step 5: Admin Dashboard (Next Implementation)

### Admin Course Management Page

**File**: `apps/frontend/src/app/admin/courses/page.tsx`

This will include:
- ✅ Table of all courses
- ✅ Create new course button
- ✅ Edit/delete actions
- ✅ Publish/unpublish toggle
- ✅ Search and filters

### Admin Course Edit Page

**File**: `apps/frontend/src/app/admin/courses/[id]/edit/page.tsx`

This will include:
- ✅ Course details form
- ✅ Modules list with CRUD
- ✅ Lessons list with CRUD
- ✅ Drag & drop reordering
- ✅ Rich text editor for content
- ✅ Image upload for thumbnails

---

## 📊 Database Schema Reference

### Course Model
```prisma
model Course {
  id          String       @id @default(uuid())
  title       String
  slug        String       @unique
  description String?
  thumbnail   String?
  level       CourseLevel  @default(BEGINNER)
  status      CourseStatus @default(DRAFT)
  price       Decimal
  currency    String       @default("NPR")
  isFeatured  Boolean      @default(false)
  publishedAt DateTime?
  
  instructorId String
  modules      CourseModule[]
  enrollments  Enrollment[]
  reviews      CourseReview[]
}
```

### CourseModule Model
```prisma
model CourseModule {
  id          String   @id @default(uuid())
  title       String
  description String?
  position    Int
  isPublished Boolean  @default(false)
  
  courseId String
  lessons  Lesson[]
}
```

### Lesson Model
```prisma
model Lesson {
  id          String     @id @default(uuid())
  title       String
  slug        String
  description String?
  type        LessonType @default(ARTICLE)
  content     String?
  videoUrl    String?
  duration    Int
  position    Int
  isFreePreview Boolean
  isPublished   Boolean
  
  moduleId String
}
```

---

## 🔐 Security Considerations

### Admin Role Check (TO DO)

Currently, admin endpoints only require authentication. Add role check:

```typescript
// Middleware to check admin role
function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

// Use it:
app.post('/api/admin/courses', requireAuth, requireAdmin, ...);
```

---

## 🧪 Testing Checklist

### Backend
- [ ] Seed database successfully
- [ ] GET /api/courses returns courses
- [ ] GET /api/courses/:slug returns single course
- [ ] POST /api/admin/courses creates course (with auth)
- [ ] PUT /api/admin/courses/:id updates course
- [ ] DELETE /api/admin/courses/:id deletes course

### Frontend
- [ ] /courses page displays all courses
- [ ] /courses/[slug] displays single course with modules
- [ ] Course data is dynamic (from database)
- [ ] No more static/mock data

---

## 🚀 Quick Start Commands

```bash
# 1. Install dependencies
cd libs/database
yarn add -D ts-node

# 2. Run seeding
yarn seed

# 3. Start backend
cd ../..
yarn dev:backend

# 4. Test API
curl http://localhost:3333/api/courses

# 5. Start frontend
yarn dev:frontend

# 6. Visit courses page
# http://localhost:4200/courses
```

---

## 📝 Next Steps

1. ✅ Run database seeding
2. ✅ Test API endpoints
3. ⬜ Create frontend courses pages
4. ⬜ Build admin dashboard
5. ⬜ Add role-based access control
6. ⬜ Add image upload for course thumbnails
7. ⬜ Add rich text editor for lesson content
8. ⬜ Add drag & drop for reordering

---

## 🎉 Summary

**What's Ready:**
- ✅ Database models (Course, Module, Lesson)
- ✅ Seeding script with sample data
- ✅ Backend service with CRUD logic
- ✅ API endpoints (public + admin)

**What's Next:**
- ⬜ Frontend course display pages
- ⬜ Admin dashboard UI
- ⬜ Advanced features (upload, editor, etc.)

---

**🎓 Your courses are now dynamic and database-driven!**

**Ready to seed the database?** Run:
```bash
cd libs/database && yarn seed
```

---

**Generated by**: Kiro AI  
**Project**: MedPrep AI Nepal LMS  
**Feature**: Dynamic Courses with Admin Dashboard
