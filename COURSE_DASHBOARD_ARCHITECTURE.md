# Course Dashboard Architecture

## 🏗️ System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                      MedPrep AI Platform                        │
└─────────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┼───────────────┐
              │               │               │
              ▼               ▼               ▼
    ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
    │   /courses   │  │  /dashboard  │  │    /admin    │
    │   (Public)   │  │  /courses    │  │   /content   │
    │              │  │  (Student)   │  │   -courses   │
    └──────────────┘  └──────────────┘  └──────────────┘
         │                   │                   │
         │                   │                   │
    All Users         Logged-in Students    Admin Only
```

## 📱 Three Main Dashboards

### 1️⃣ Public Course Catalog (`/courses`)

```
┌─────────────────────────────────────────────┐
│          🌐 Course Catalog                  │
│                                             │
│  [Medical] [Paramedical] [Applied Science] │
│                                             │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐  │
│  │  MBBS    │ │  BDS     │ │ Physics  │  │
│  │  Biology │ │  Dental  │ │ Entrance │  │
│  │  ⭐ Featured│ │          │ │ ⭐ Featured│  │
│  └──────────┘ └──────────┘ └──────────┘  │
│                                             │
│  [Search courses...]                       │
└─────────────────────────────────────────────┘
```

**Features:**
- Browse all published courses
- Filter by category
- Search courses
- View course details
- Enroll button (if supported)

### 2️⃣ Student Dashboard (`/dashboard/courses`)

```
┌─────────────────────────────────────────────┐
│       📚 My Learning Dashboard              │
│                                             │
│  Your Enrolled Courses:                     │
│                                             │
│  ┌────────────────────────────────────┐   │
│  │ MBBS Biology 2025        [65% ●●●○]│   │
│  │ Continue: Cell Division             │   │
│  │ [Resume Learning →]                 │   │
│  └────────────────────────────────────┘   │
│                                             │
│  ┌────────────────────────────────────┐   │
│  │ Physics Entrance         [30% ●○○○]│   │
│  │ Continue: Newton's Laws             │   │
│  │ [Resume Learning →]                 │   │
│  └────────────────────────────────────┘   │
└─────────────────────────────────────────────┘
```

**Features:**
- Shows only enrolled courses
- Progress tracking
- Quick resume
- Completion badges

### 3️⃣ Admin Management (`/admin/content-courses`)

```
┌─────────────────────────────────────────────┐
│      ⚙️ Course Management (Admin)          │
│                           [+ Create Course] │
│                                             │
│  All Courses:                               │
│                                             │
│  ┌────────────────────────────────────────┐│
│  │ MBBS Biology 2025  [PUBLISHED] ⭐      ││
│  │ 3 modules • 10 lessons • 5 students    ││
│  │ [Build] [Edit] [Delete]                ││
│  └────────────────────────────────────────┘│
│                                             │
│  ┌────────────────────────────────────────┐│
│  │ Physics Entrance   [DRAFT]             ││
│  │ 2 modules • 3 lessons • 0 students     ││
│  │ [Build] [Edit] [Publish] [Delete]      ││
│  └────────────────────────────────────────┘│
└─────────────────────────────────────────────┘
```

**Features:**
- Create/edit courses
- Build curriculum
- Rich text content editor
- Publish/unpublish
- View analytics

## 🗂️ Database Schema

```
┌──────────────┐
│    User      │
│  (id, role)  │
└──────┬───────┘
       │
       │ instructorId
       ▼
┌──────────────┐
│    Course    │◄─────── enrollments ────────┐
│ title, slug  │                              │
│ status, etc  │                              │
└──────┬───────┘                              │
       │                                      │
       │ courseId                             │
       ▼                                      │
┌──────────────┐                              │
│CourseModule  │                              │
│title, position│                             │
└──────┬───────┘                              │
       │                                      │
       │ moduleId                             │
       ▼                                      │
┌──────────────┐                              │
│    Lesson    │◄─── progress tracking ───────┤
│title, content│                              │
│type, duration│                              │
└──────┬───────┘                              │
       │                                      │
       │                             ┌────────┴────────┐
       └─────────────────────────────│  LessonProgress │
                                     │   Enrollment    │
                                     └─────────────────┘
```

## 🔄 Data Flow

### Course Creation Flow

```
1. Admin opens /admin/content-courses
         │
         ▼
2. Click "Create Course"
         │
         ▼
3. Fill course details form
   • Title, slug, description
   • Level, price, thumbnail
   • Featured checkbox
         │
         ▼
4. Click "Create"
         │
         ▼
5. GraphQL Mutation → Backend
         │
         ▼
6. Prisma saves to PostgreSQL
         │
         ▼
7. Redirect to Course Builder
         │
         ▼
8. Add Modules → Add Lessons → Write Content
         │
         ▼
9. Publish Course
         │
         ▼
10. Visible on /courses (public catalog)
```

### Student Learning Flow

```
1. Student visits /courses
         │
         ▼
2. Browse/search courses
         │
         ▼
3. Click course card
         │
         ▼
4. View course details
         │
         ▼
5. Enroll (if supported)
         │
         ▼
6. Access from /dashboard/courses
         │
         ▼
7. Click "Resume Learning"
         │
         ▼
8. View lesson content
         │
         ▼
9. Complete lesson
         │
         ▼
10. Progress tracked in LessonProgress table
```

## 🎨 Component Architecture

### Frontend Structure

```
apps/frontend/src/
│
├── app/
│   ├── courses/
│   │   ├── page.tsx           → Public catalog
│   │   └── [slug]/
│   │       └── page.tsx       → Course detail
│   │
│   ├── (learning)/dashboard/courses/
│   │   └── page.tsx           → Student dashboard
│   │
│   └── (learning)/admin/content-courses/
│       └── page.tsx           → Admin management
│
├── features/pages/
│   ├── course-catalog.tsx           → Public catalog UI
│   ├── dashboard-course-catalog.tsx → Student dashboard UI
│   └── admin-course-management.tsx  → Admin UI
│
└── lib/
    └── courses.ts             → GraphQL queries/mutations
```

### Backend Structure

```
apps/backend/src/
│
├── courses/
│   ├── courses.resolver.ts    → GraphQL resolvers
│   ├── courses.service.ts     → Business logic
│   └── dto/                   → Data transfer objects
│
└── ...
```

## 🔐 Access Control

```
┌──────────────────────────────────────────────┐
│              Access Matrix                   │
├─────────────┬──────────┬──────────┬─────────┤
│   Route     │ Public   │ Student  │ Admin   │
├─────────────┼──────────┼──────────┼─────────┤
│ /courses    │    ✅    │    ✅    │   ✅   │
│ /dashboard  │    ❌    │    ✅    │   ✅   │
│ /courses    │          │          │         │
│ /admin      │    ❌    │    ❌    │   ✅   │
│ /content-   │          │          │         │
│ courses     │          │          │         │
└─────────────┴──────────┴──────────┴─────────┘
```

## 📊 Course Status States

```
┌─────────┐
│  DRAFT  │  → Being created, not visible to students
└────┬────┘
     │
     ▼
┌─────────┐
│ REVIEW  │  → Optional review stage (future)
└────┬────┘
     │
     ▼
┌──────────┐
│PUBLISHED │  → Visible to students, can enroll
└────┬─────┘
     │
     ▼
┌──────────┐
│ ARCHIVED │  → Hidden but preserved for history
└──────────┘
```

## 🌱 Seed Data Structure

```
Seed Script
│
├── Course 1: MBBS Biology 2025 ⭐
│   ├── Module: Cell Biology
│   │   ├── Lesson: Cell Structure (FREE)
│   │   ├── Lesson: Cell Transport
│   │   └── Lesson: Cell Division
│   ├── Module: Genetics
│   │   ├── Lesson: DNA Structure
│   │   ├── Lesson: Gene Expression
│   │   └── Lesson: Mendelian Genetics (DRAFT)
│   └── Module: Human Anatomy
│       └── Lesson: Cardiovascular System
│
├── Course 2: Physics MBBS ⭐
│   ├── Module: Mechanics
│   │   ├── Lesson: Kinematics (FREE)
│   │   └── Lesson: Newton's Laws
│   └── Module: Electricity
│       └── Lesson: Coulomb's Law
│
├── Course 3: Chemistry Medical
├── Course 4: BDS Dental
└── Course 5: MBBS Syllabus (existing)
```

## 🚀 Usage Patterns

### For Instructors (Admin)

```
Login → Admin Dashboard → Content Courses
  │
  ├─→ Create New Course
  │     └─→ Build → Add Modules → Add Lessons → Write
  │
  ├─→ Edit Existing Course
  │     └─→ Update details, thumbnail, pricing
  │
  ├─→ Build Curriculum
  │     └─→ Reorder, add, delete modules/lessons
  │
  └─→ Publish/Manage
        └─→ Change status, feature, delete
```

### For Students

```
Visit /courses → Browse → Select Course
  │
  ├─→ View Details (curriculum, instructor, etc)
  │
  ├─→ Enroll
  │
  └─→ Learn
        └─→ /dashboard/courses → Resume → Complete lessons
```

## 💾 Key Technologies

```
┌─────────────────────────────────────┐
│         Tech Stack                  │
├─────────────────────────────────────┤
│ Frontend:                           │
│  • Next.js 15 (App Router)         │
│  • React 19                         │
│  • TanStack Query (data fetching)  │
│  • Tiptap (rich text editor)       │
│  • Tailwind CSS (styling)          │
│                                     │
│ Backend:                            │
│  • NestJS (Node.js framework)      │
│  • GraphQL (API)                   │
│  • Prisma (ORM)                    │
│  • PostgreSQL (database)           │
│                                     │
│ Deployment:                         │
│  • Vercel (frontend)               │
│  • Railway/Heroku (backend)        │
└─────────────────────────────────────┘
```

## 📈 Performance Considerations

- **Lazy loading:** Modules load on demand
- **Caching:** TanStack Query caches course data
- **Image optimization:** Next.js Image component
- **Code splitting:** Route-based splitting
- **Database indexing:** Optimized queries

## 🔮 Future Enhancements

- [ ] Course enrollment system
- [ ] Payment integration
- [ ] Quiz system integration
- [ ] Video hosting
- [ ] Progress certificates
- [ ] Discussion forums
- [ ] Live classes
- [ ] Mobile app

---

**This architecture provides a scalable, maintainable course management system ready for production use!** 🎓✨
