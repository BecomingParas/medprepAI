# How to Create a Course - Step by Step Guide

## ✅ Sidebar Link Added!

I've added **"Learning Content"** link to your sidebar under the **Administration** section.

---

## 📍 Where to Find It

1. Log in as an **admin user**
2. Look at the **left sidebar**
3. Scroll to **"Administration"** section
4. Click **"Learning Content"** (new link!)

---

## 🎯 Step-by-Step: Create Your First Course

### Step 1: Navigate to Learning Content
```
Sidebar → Administration → Learning Content
```
Or go directly to: `http://localhost:3000/admin/content-courses`

### Step 2: Click "Create Course" Button
- You'll see a blue button at the top right
- Click it to open the course creation form

### Step 3: Fill in the Form

The dialog will have these fields:

#### **Title*** (Required)
```
Example: MBBS Biology 2025
```

#### **Slug** (Optional - auto-generated)
```
Example: mbbs-biology-2025
(Leave empty to auto-generate from title)
```

#### **Description** (Optional)
```
Example: Comprehensive biology course covering cell biology, genetics, and human anatomy for MBBS entrance preparation.
```

#### **Thumbnail** (Optional)
```
Example: https://images.unsplash.com/photo-1576091160399-112ba8d25d1d
(URL to course image)
```

#### **Level** (Dropdown)
Options:
- Beginner
- Intermediate  
- Advanced

#### **Price** (Number)
```
Example: 0 (for free)
Example: 2500 (for NPR 2,500)
```

#### **Currency** (Text)
```
Example: NPR
Example: USD
```

#### **Featured** (Checkbox)
- Check this to show course in "Featured" section
- Leave unchecked for regular courses

### Step 4: Click "Create"
- Course will be created with status: DRAFT
- You'll see it in the course list

---

## 🏗️ Step 5: Build Course Content

After creating the course:

### A. Click "Build" Button
- Find your course in the list
- Click the **"Build"** button (eye icon)
- Opens Course Builder page

### B. Add Modules (Subjects/Topics)
1. Click **"+ New Module"** button
2. Fill in:
   - **Title**: e.g., "Cell Biology"
   - **Description**: "Introduction to cell structure and function"
   - **Published**: Check to make visible
3. Click **Create Module**
4. Repeat for more modules:
   - "Genetics"
   - "Human Anatomy"
   - etc.

### C. Add Lessons to Modules
1. Click on a module in the left panel
2. Click **"+ Add Lesson"** button
3. Fill in:
   - **Title**: e.g., "Cell Structure and Function"
   - **Slug**: auto-generated (or manual)
   - **Description**: Brief description
   - **Type**: Select from:
     - Article (for text content)
     - Video (for video lessons)
     - PDF (for documents)
     - Quiz (for assessments)
     - Live (for live sessions)
   - **Duration**: Minutes (e.g., 30)
   - **Free Preview**: Check if free
4. Click **Create Lesson**

---

## ✍️ Step 6: Write Lesson Content

### Click Pencil Icon on Any Lesson
- Opens the **Rich Text Editor** (Tiptap)
- Full WYSIWYG editing

### Use the Toolbar:
```
[B] [I] [U] [S] [</>] | [H1] [H2] [H3] | [•] [1.] [❝] | [🔗] [🖼️] | [↶] [↷]
```

**What You Can Do:**
- **Bold, Italic, Underline** text
- Create **Headings** (H1, H2, H3)
- Make **Lists** (bullets, numbers)
- Add **Code blocks** (syntax highlighted!)
- Insert **Images** (paste URL)
- Add **Links** (hyperlinks)
- Format **Blockquotes**
- **Undo/Redo** changes

### Example Content:
```
# Cell Structure and Function

## Introduction
Cells are the **basic unit of life**. All living organisms are composed of cells.

## Types of Cells
- Prokaryotic cells
- Eukaryotic cells

### Prokaryotic Cells
Prokaryotic cells do not have a *nucleus*. They are simpler in structure.

Example code:
```python
def cell_volume(radius):
    return (4/3) * 3.14 * radius**3
```

> "The cell is the fundamental unit of life" - Cell Theory
```

### Auto-Save
- **Saves automatically every 30 seconds**
- Or click **"Save Now"** button anytime
- Shows "Unsaved Changes" badge when editing

---

## 🚀 Step 7: Publish

### Publish Lessons
- Toggle the **publish switch** next to each lesson
- Green = Published (students can see)
- Gray = Draft (hidden)

### Publish Course
- Go back to Course Builder
- Click **"Publish Course"** button
- Changes status from DRAFT → PUBLISHED
- Now visible to students!

---

## 👨‍🎓 Step 8: Students Can Now Learn

Once published, students can:
1. Visit `/learn` page
2. Browse your course
3. Click to see curriculum
4. Read lessons
5. Track their progress

---

## 🎨 Complete Example

### Create: "MBBS Biology 2025"
```
Title: MBBS Biology 2025
Slug: (auto)
Description: Complete biology preparation course
Level: Intermediate
Price: 0
Currency: NPR
Featured: ✓
```

### Module 1: Cell Biology
```
Lessons:
1. Cell Structure and Function (Article, 30min)
2. Cell Membrane Transport (Article, 25min)
3. Cell Division Process (Video, 40min)
```

### Module 2: Genetics
```
Lessons:
1. DNA Structure (Article, 35min)
2. Gene Expression (Article, 30min)
3. Genetic Disorders (Video, 45min)
```

### Module 3: Human Anatomy
```
Lessons:
1. Cardiovascular System (Article, 50min)
2. Respiratory System (Article, 40min)
3. Digestive System (Article, 60min)
```

**Result**: 3 modules, 9 lessons, ~6 hours of content! 🎓

---

## 📊 Course Management Dashboard

After creating courses, you can:

### View Course List
- See all courses at `/admin/content-courses`
- Shows: Title, Status, Level, Featured badge
- Counts: Modules, Enrollments

### Actions Per Course:
- **Build** - Manage modules/lessons
- **Edit** - Update course details
- **Publish/Unpublish** - Toggle visibility
- **Delete** - Remove course (with confirmation)

---

## 🎯 Quick Actions

| Action | Location | Button/Icon |
|--------|----------|-------------|
| Create Course | Content Courses page | "Create Course" button |
| Edit Course | Course list | Pencil icon |
| Build Curriculum | Course list | "Build" / Eye icon |
| Add Module | Course Builder | "+ New Module" |
| Add Lesson | Course Builder (select module) | "+ Add Lesson" |
| Edit Content | Course Builder | Pencil icon on lesson |
| Publish Lesson | Course Builder | Toggle switch |
| Publish Course | Course Builder | "Publish Course" button |

---

## ✅ Checklist

### Before Publishing:
- [ ] Course has descriptive title
- [ ] At least 1 module created
- [ ] Lessons added to modules
- [ ] Content written for each lesson
- [ ] All lessons published
- [ ] Course information complete
- [ ] Ready for students!

---

## 🐛 Troubleshooting

### "Sidebar link not showing"
- Make sure you're logged in as **admin**
- Refresh the page
- Check you're in the dashboard area

### "Can't create course"
- Make sure backend is running (port 3333)
- Check browser console for errors
- Verify you have admin permissions

### "Editor not loading"
- Install Tiptap packages (see PHASE_3_TIPTAP_INSTALLATION.md)
- Clear browser cache
- Restart dev server

### "Changes not saving"
- Check network tab for GraphQL errors
- Verify backend connection
- Try manual save button

---

## 📚 More Help

- Full system documentation: `PHASE_3_COMPLETE_SUMMARY.md`
- Editor guide: `PHASE_3_TIPTAP_INSTALLATION.md`
- Route structure: `ROUTE_CONFLICT_FIXED.md`

---

**You're all set! Start creating amazing learning content for your students!** 🎓✨
