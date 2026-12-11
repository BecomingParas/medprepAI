# Course Dashboard & Seed Data Guide

## 🎯 Overview

Your MedPrep AI platform now has **three course-related sections**:

1. **`/courses`** - Public course catalog (marketing page for all users)
2. **`/dashboard/courses`** - Student dashboard (enrolled courses)
3. **`/admin/content-courses`** - Admin course management (create/edit courses)

## 📍 Course Locations

### 1. Public Course Catalog (`/courses`)
**URL:** `http://localhost:3000/courses`

**Purpose:** Marketing and discovery page
- Shows all available courses
- Filterable by category (Medical, Paramedical, Applied Science)
- Beautiful card-based layout
- Links to course detail pages
- Accessible to all visitors

**What You See:**
- Featured courses
- Course thumbnails
- Course descriptions
- Subject courses (Physics, Chemistry, Biology)
- Entrance exam preparation info

### 2. Student Dashboard (`/dashboard/courses`)
**URL:** `http://localhost:3000/dashboard/courses`

**Purpose:** Personal learning workspace
- Shows courses the student is enrolled in
- Track learning progress
- Access course materials
- Resume where you left off
- Requires student login

### 3. Admin Course Management (`/admin/content-courses`)
**URL:** `http://localhost:3000/admin/content-courses`

**Purpose:** Content creation and management
- Create new courses
- Edit course details
- Build course curriculum (modules & lessons)
- Write lesson content with rich text editor
- Publish/unpublish courses
- Requires admin permissions

## 🌱 Seeding Course Data

### What Gets Seeded

The seed script now creates **5 comprehensive courses**:

1. **Complete MBBS Biology Preparation 2025** ⭐ Featured
   - 3 modules: Cell Biology, Genetics, Human Anatomy
   - 10+ detailed lessons
   - Full content with markdown formatting
   
2. **Physics for MBBS Entrance** ⭐ Featured
   - 2 modules: Mechanics, Electricity & Magnetism
   - Comprehensive physics concepts
   
3. **Chemistry Fundamentals for Medical Entrance**
   - Atomic structure and chemical concepts
   
4. **BDS Dental Anatomy**
   - Dental terminology and tooth structure
   
5. **MBBS Syllabus** (from existing seed)
   - Full MBBS entrance syllabus

### How to Seed

#### Step 1: Set Environment Variable
Make sure you have an admin user email in your `.env`:

```bash
BOOTSTRAP_SUPERADMIN_EMAIL=your-admin@example.com
```

This account must:
- Already exist in the database
- Have a verified email

#### Step 2: Run the Seed Command

```bash
# From project root
npx nx run database:seed
```

Or if using yarn:

```bash
yarn nx run database:seed
```

#### Step 3: Verify

After seeding, you should see output like:

```
🌱 Seeding courses...
  ✓ Course: Complete MBBS Biology Preparation 2025
    ↳ Module: Cell Biology
      • Lesson: Cell Structure and Organization
      • Lesson: Cell Membrane and Transport
      • Lesson: Cell Division: Mitosis and Meiosis
    ↳ Module: Genetics and Heredity
      • Lesson: DNA Structure and Function
      • Lesson: Gene Expression and Protein Synthesis
      • Lesson: Mendelian Genetics
  ✓ Course: Physics for MBBS Entrance
  ...
✅ Course seeding complete!
```

## 🎓 Using the Admin Dashboard

### Access Admin Panel

1. **Login as admin** (using the email from BOOTSTRAP_SUPERADMIN_EMAIL)
2. Navigate to: `http://localhost:3000/admin/content-courses`
3. You'll see all courses listed

### View Seeded Courses

After seeding, you'll see:
- **5+ courses** in the list
- Status badges (DRAFT, PUBLISHED)
- Featured badges
- Module and enrollment counts

### Create a New Course

Click **"Create Course"** button:

**Required Fields:**
- **Title:** Course name (e.g., "BSc Nursing 2025")
- **Slug:** URL-friendly identifier (auto-generated)
- **Level:** Beginner, Intermediate, or Advanced
- **Description:** Course overview
- **Price:** 0 for free, or amount in currency
- **Currency:** NPR, USD, etc.
- **Featured:** Checkbox to feature on homepage

**Example:**
```
Title: BSc Nursing Fundamentals
Slug: bsc-nursing-fundamentals
Description: Essential nursing concepts for entrance preparation
Level: Beginner
Price: 0
Currency: NPR
Featured: ✓
```

Click **"Create"** → Automatically redirects to Course Builder

### Build Course Content

After creating/clicking "Build" on a course:

#### Step 1: Add Modules (Subjects/Topics)
1. Click **"+ New Module"**
2. Fill in:
   - **Title:** e.g., "Anatomy Basics"
   - **Description:** Module overview
   - **Published:** Check to make visible
3. Click **"Create Module"**

#### Step 2: Add Lessons
1. Select a module from left sidebar
2. Click **"+ Add Lesson"**
3. Fill in:
   - **Title:** Lesson name
   - **Slug:** Auto-generated
   - **Type:** Article, Video, PDF, Quiz, or Live
   - **Description:** Lesson overview
   - **Duration:** Minutes
   - **Free Preview:** Allow non-enrolled users to see
4. Click **"Create Lesson"**

#### Step 3: Write Content
1. Click **pencil icon** next to any lesson
2. Opens **Rich Text Editor** (Tiptap)
3. Use toolbar for formatting:
   - **Bold, Italic, Underline**
   - **Headings** (H1, H2, H3)
   - **Lists** (bullets, numbers)
   - **Code blocks**
   - **Images** (paste URL)
   - **Links**
   - **Blockquotes**
4. Content **auto-saves every 30 seconds**
5. Or click **"Save Now"** manually

#### Step 4: Publish
- Toggle **publish switch** for each lesson (green = published)
- Click **"Publish Course"** button to make entire course live
- Students can now see and enroll

## 📊 Viewing Courses

### As a Student

**Visit:** `http://localhost:3000/courses`

You'll see:
- All published courses
- Filter by category
- Search courses
- Click to view details
- Enroll in courses (if system supports enrollment)

**Visit:** `http://localhost:3000/dashboard/courses`
- Your enrolled courses
- Progress tracking
- Continue learning

### As an Admin

**Visit:** `http://localhost:3000/admin/content-courses`

You can:
- See all courses (including drafts)
- Edit course details
- Build curriculum
- Manage content
- Publish/unpublish
- Delete courses (with confirmation)

## 🗄️ Database Structure

### Course Tables:
- **Course:** Main course information
- **CourseModule:** Sections/chapters within course
- **Lesson:** Individual lessons within modules
- **LessonResource:** Attachments, downloads
- **LessonProgress:** Student progress tracking
- **Enrollment:** Student-course relationships

### Relationships:
```
Course (1) → (many) CourseModule
  CourseModule (1) → (many) Lesson
    Lesson (1) → (many) LessonResource
    Lesson (1) → (many) LessonProgress
```

## 🎨 Course Content Examples

### Sample Lesson Content (from seed):

The seeded courses include **fully written lessons** with:
- Markdown formatting
- Headings and subheadings
- Bullet points and numbered lists
- Code blocks
- Tables
- Blockquotes
- Rich scientific content

**Example:** "Cell Structure and Organization" includes:
- Introduction to cells
- Types of cells (Prokaryotic vs Eukaryotic)
- Cell organelles with descriptions
- Cell theory
- Practice questions

**Example:** "Newton's Laws of Motion" includes:
- All three laws explained
- Mathematical formulas
- Real-world examples
- Applications

## 🚀 Quick Start Checklist

- [ ] Set `BOOTSTRAP_SUPERADMIN_EMAIL` in `.env`
- [ ] Run seed command: `npx nx run database:seed`
- [ ] Login as admin
- [ ] Visit `/admin/content-courses`
- [ ] Explore seeded courses
- [ ] Try creating a new course
- [ ] Add modules and lessons
- [ ] Write content in rich editor
- [ ] Publish course
- [ ] View on public catalog (`/courses`)
- [ ] Check student dashboard (`/dashboard/courses`)

## 📝 Tips & Best Practices

### Course Creation:
1. **Use descriptive titles** - Include year, program, or focus
2. **SEO-friendly slugs** - lowercase, hyphens, no spaces
3. **Rich descriptions** - Help students understand value
4. **Quality thumbnails** - Use professional images from Unsplash
5. **Accurate pricing** - Set 0 for free courses

### Module Organization:
1. **Logical progression** - Basic to advanced
2. **Clear titles** - Subject or topic names
3. **Module descriptions** - Brief overview of contents

### Lesson Content:
1. **Structured headings** - Use H1, H2, H3 hierarchy
2. **Visual formatting** - Lists, tables, blockquotes
3. **Practical examples** - Real-world applications
4. **Practice questions** - Add at the end
5. **Consistent style** - Follow course theme

### Publishing Strategy:
1. **Review content** - Check for errors
2. **Publish lessons first** - Then modules, then course
3. **Feature wisely** - Only your best courses
4. **Monitor engagement** - Track enrollments and progress

## 🐛 Troubleshooting

### "Cannot find admin user"
- Ensure `BOOTSTRAP_SUPERADMIN_EMAIL` is set
- Verify email exists in database
- Check email is verified

### "Seed fails with duplicate error"
- Courses already exist
- Delete existing courses or modify slugs
- Run: `npx prisma studio` to view/delete

### "Admin link not showing in sidebar"
- Login as admin user
- Refresh page
- Check user role is 'superadmin' or 'admin'

### "Rich text editor not loading"
- Check Tiptap packages installed
- Run: `yarn install` or `npm install`
- Restart dev server

### "Changes not saving"
- Check network tab for GraphQL errors
- Verify backend is running (port 3333)
- Try manual "Save Now" button

## 📚 Related Documentation

- **Full System Guide:** `PHASE_3_COMPLETE_SUMMARY.md`
- **Editor Setup:** `PHASE_3_TIPTAP_INSTALLATION.md`
- **Course Creation:** `HOW_TO_CREATE_COURSE.md`
- **Route Structure:** `ROUTE_CONFLICT_FIXED.md`

## 🎉 You're Ready!

Your course dashboard is now fully functional with:
✅ Public course catalog
✅ Student learning dashboard  
✅ Admin content management
✅ Rich text editor for content
✅ Sample courses with full content
✅ Database seeding system

**Start creating amazing learning content for your students!** 🚀📚

---

## Example Commands Summary

```bash
# Seed the database with courses
npx nx run database:seed

# View database in browser
npx prisma studio

# Start dev server
npm run dev
# or
yarn dev

# Access URLs:
# Public: http://localhost:3000/courses
# Student: http://localhost:3000/dashboard/courses  
# Admin: http://localhost:3000/admin/content-courses
```
