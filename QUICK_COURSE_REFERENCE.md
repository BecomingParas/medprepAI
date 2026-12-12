# Quick Course Dashboard Reference

## 🔗 URLs

| Section | URL | Access |
|---------|-----|--------|
| Public Catalog | `/courses` | Everyone |
| Student Dashboard | `/dashboard/courses` | Logged-in students |
| Admin Management | `/admin/content-courses` | Admin only |

## ⚡ Quick Actions

### Seed Courses
```bash
npx nx run database:seed
```

### View Database
```bash
npx prisma studio
```

### Create Course (Admin UI)
1. Go to `/admin/content-courses`
2. Click "Create Course"
3. Fill form → Auto-redirects to builder
4. Add modules → Add lessons → Write content → Publish

## 📊 Seeded Courses (5 Total)

1. **MBBS Biology 2025** (Featured, Published)
   - Cell Biology → 3 lessons
   - Genetics → 3 lessons  
   - Human Anatomy → 1 lesson

2. **Physics MBBS** (Featured, Published)
   - Mechanics → 2 lessons
   - Electricity → 1 lesson

3. **Chemistry Medical** (Draft)
   - Atomic Structure → 1 lesson

4. **BDS Dental Anatomy** (Draft)
   - Intro to Dental → 1 lesson

5. **MBBS Syllabus** (Published)
   - Full entrance syllabus

## 🎯 Course Status Flow

```
DRAFT → (admin publishes) → PUBLISHED → (visible to students)
```

## 📝 Content Structure

```
Course
  ├── Module 1
  │   ├── Lesson 1 (Article/Video/PDF/Quiz/Live)
  │   ├── Lesson 2
  │   └── Lesson 3
  ├── Module 2
  │   └── Lessons...
  └── Module 3
```

## 🛠️ Common Tasks

### Add New Course
Admin → Create Course → Fill details → Build

### Add Module to Course
Builder → Select course → "New Module" → Fill → Create

### Add Lesson to Module
Builder → Select module → "Add Lesson" → Fill → Create

### Write Lesson Content
Builder → Click pencil icon → Rich editor → Type → Auto-saves

### Publish Lesson
Builder → Toggle switch → Green = published

### Publish Course
Builder → "Publish Course" button → Visible to students

## 🎨 Rich Text Editor Toolbar

```
[B] [I] [U] [S] [</>] | [H1] [H2] [H3] | [•] [1.] [❝] | [🔗] [🖼️] | [↶] [↷]
```

- **B/I/U/S** - Bold, Italic, Underline, Strikethrough
- **H1/H2/H3** - Headings
- **•/1.** - Lists
- **❝** - Blockquote
- **</>** - Code block
- **🔗** - Link
- **🖼️** - Image
- **↶/↷** - Undo/Redo

## ⚙️ Environment Setup

Required in `.env`:
```bash
BOOTSTRAP_SUPERADMIN_EMAIL=your-admin@example.com
```

## 🔍 Verification Checklist

After seeding:
- [ ] Run seed: `npx nx run database:seed`
- [ ] Check output: "✅ Course seeding complete!"
- [ ] Login as admin
- [ ] Visit `/admin/content-courses`
- [ ] See 5+ courses listed
- [ ] Click "Build" on any course
- [ ] See modules and lessons
- [ ] Click pencil on lesson → content loads
- [ ] Visit `/courses` → see published courses
- [ ] All working? ✅

## 📞 Need Help?

See full guide: **`COURSE_DASHBOARD_GUIDE.md`**
