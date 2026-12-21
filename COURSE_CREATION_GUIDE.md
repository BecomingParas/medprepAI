# 🎓 Course Creation Guide - MedPrep AI

## ✅ **You Already Have a Create Course Form!**

Your admin dashboard has a **complete course management system** with a form to create new courses.

---

## 🌐 **How to Access the Create Course Form**

### **Step 1: Go to Admin Courses Page**

```
URL: http://localhost:3000/admin/courses
```

### **Step 2: Click "Create Course" Button**

Look for the button in the top-right corner:
```
[+ Create course]
```

This opens a dialog with the course creation form.

---

## 📋 **What the Form Includes**

Your create course form has all these fields:

### **1. Course Title** (Required)
- Example: "MBBS Entrance Preparation 2027"
- Max 200 characters

### **2. URL Slug** (Required, Auto-generated)
- Example: "mbbs-entrance-2027"
- Auto-generates from title
- Pattern: letters, numbers, hyphens only

### **3. Level** (Required)
- Options: Beginner, Intermediate, Advanced
- Default: Beginner

### **4. Description** (Optional)
- Multi-line text area
- Example: "Comprehensive MBBS entrance exam preparation covering Physics, Chemistry and Biology..."

### **5. Thumbnail URL** (Optional)
- Example: "https://example.com/course-image.jpg"
- Must be valid URL

### **6. Price** (Optional)
- Number field
- Default: 0
- Example: 2999.00

### **7. Currency** (Optional)
- Text field, 3 characters
- Default: "NPR"
- Example: "NPR", "USD"

### **8. Featured Course** (Checkbox)
- Check to mark course as featured
- Featured courses appear prominently on homepage

---

## 🎯 **How to Create a Course (Step-by-Step)**

### **Example: Creating "BDS Entrance Preparation" Course**

1. **Open the form:**
   - Go to http://localhost:3000/admin/courses
   - Click "Create course" button

2. **Fill in details:**
   ```
   Title: BDS Entrance Preparation
   Slug: bds-entrance-preparation (auto-filled)
   Level: Beginner
   Description: Complete preparation course for BDS entrance exam covering all topics required by MECEE-BL.
   Thumbnail: https://example.com/bds-course.jpg
   Price: 1999
   Currency: NPR
   Featured: ✓ (checked)
   ```

3. **Click "Create course"**

4. **Result:**
   - Course is created with status: DRAFT
   - You're redirected to Course Builder
   - URL: `/admin/courses/{courseId}/builder`

---

## 🏗️ **What Happens After Creation**

### **1. Course is Created in Database**
- Stored in `Course` table
- Status: DRAFT (not published yet)
- Instructor: Current logged-in user

### **2. Automatic Redirect**
You're taken to the **Course Builder** where you can:
- Add modules (chapters/subjects)
- Add lessons to each module
- Reorder content
- Publish individual lessons

### **3. Backend GraphQL Mutation**
The form calls this mutation:
```graphql
mutation CreateCourse($input: CourseInput!) {
  createCourse(input: $input) {
    id
    title
    slug
  }
}
```

---

## 📂 **Course Management Features**

Your admin page has these features:

### **1. List All Courses**
- Shows all courses (draft, published, archived)
- Displays: title, status, level, featured badge
- Shows module count and student enrollment

### **2. Edit Course**
- Click pencil icon
- Opens same form with existing data
- Updates course details

### **3. Delete Course**
- Click trash icon
- Confirmation dialog appears
- Permanently deletes course + modules + lessons

### **4. Publish Course**
- For DRAFT courses, click "Publish" button
- Changes status from DRAFT → PUBLISHED
- Makes course visible to students

### **5. Build Course**
- Click "Build" button
- Opens Course Builder
- Add/edit modules and lessons

---

## 🎨 **Form Features**

### **Smart Features:**

1. **Auto-slug Generation**
   ```
   Title: "MBBS Entrance 2027"
   Slug: "mbbs-entrance-2027" ← Auto-generated
   ```

2. **Validation**
   - Title required
   - Slug required (URL-friendly pattern)
   - Price must be positive number

3. **Real-time Updates**
   - Form updates as you type
   - Slug syncs with title automatically

4. **Loading States**
   - Button shows "Saving..." during submission
   - Prevents double-submission

5. **Error Handling**
   - Toast notifications for success/error
   - Form stays open on error

---

## 🔧 **Technical Details**

### **Frontend Component**
```
File: apps/frontend/src/features/pages/admin-course-management.tsx
```

### **API Functions**
```
File: apps/frontend/src/lib/courses.ts
Function: createCourse(input: CourseInput)
```

### **GraphQL Mutation**
```
File: libs/contracts/src/lib/courses.graphql.ts
Mutation: CREATE_COURSE_MUTATION
```

### **Backend Resolver**
```
File: apps/backend/src/features/courses/courses.resolvers.ts
Resolver: Mutation.createCourse
```

---

## 🎯 **Example Workflow**

### **Creating a Complete Course:**

**Step 1: Create Course**
```
Navigate: /admin/courses
Click: "Create course"
Fill: Title, description, etc.
Submit: Creates course
```

**Step 2: Add Modules**
```
Navigate: /admin/courses/{courseId}/builder
Click: "Add module"
Fill: Module title (e.g., "Physics")
Submit: Creates module
```

**Step 3: Add Lessons**
```
Click: "Add lesson" under module
Fill: Lesson title, content, type
Submit: Creates lesson
```

**Step 4: Publish**
```
Return: /admin/courses
Click: "Publish" button
Result: Course visible to students
```

---

## 📸 **What You Should See**

### **Course List (Empty State)**
```
┌─────────────────────────────────────────────┐
│  No courses yet. Create your first MBBS     │
│  entrance preparation course.               │
│                                             │
│           [+ Create course]                 │
└─────────────────────────────────────────────┘
```

### **Course List (With Courses)**
```
┌─────────────────────────────────────────────┐
│ MBBS Entrance Preparation       [DRAFT]     │
│ [Beginner] [Featured]                       │
│ Comprehensive preparation...                │
│ /mbbs-entrance · 3 modules · 45 students   │
│                                             │
│        [Build] [Edit] [Publish] [Delete]    │
└─────────────────────────────────────────────┘
```

### **Create Course Dialog**
```
┌────────────────────────────────────────┐
│  Create course                    [X]  │
│                                        │
│  Course title *                        │
│  [MBBS Entrance Preparation 2027]      │
│                                        │
│  URL slug *         Level *            │
│  [mbbs-entrance..] [Beginner ▼]       │
│                                        │
│  Description                           │
│  [Comprehensive MBBS...]               │
│                                        │
│  Thumbnail URL                         │
│  [https://...]                         │
│                                        │
│  Price      Currency   □ Featured      │
│  [2999]     [NPR]        course        │
│                                        │
│          [Cancel]  [Create course]     │
└────────────────────────────────────────┘
```

---

## ✅ **Checklist for Creating a Course**

- [ ] Navigate to http://localhost:3000/admin/courses
- [ ] Click "Create course" button
- [ ] Enter course title (required)
- [ ] Review auto-generated slug (or customize)
- [ ] Select level (Beginner/Intermediate/Advanced)
- [ ] Add description (optional but recommended)
- [ ] Add thumbnail URL (optional)
- [ ] Set price and currency
- [ ] Check "Featured" if needed
- [ ] Click "Create course"
- [ ] ✅ Course created! Redirected to builder

---

## 🎊 **Your Form is Ready!**

You don't need to create a new form - you already have a **complete, production-ready course creation system**!

Just:
1. Go to http://localhost:3000/admin/courses
2. Click "Create course"
3. Fill in the details
4. Submit!

---

## 🔐 **Permission Required**

To access the admin course page, you need:
- **Permission:** `PERMISSIONS.manageContent`
- If not logged in: Redirects to login page
- If no permission: Redirects to dashboard

---

## 📚 **Next Steps**

After creating a course:
1. ✅ Add modules (chapters/subjects)
2. ✅ Add lessons to modules
3. ✅ Add content (video, text, quiz)
4. ✅ Publish lessons
5. ✅ Publish course
6. ✅ Course visible to students!

Happy course creating! 🚀
