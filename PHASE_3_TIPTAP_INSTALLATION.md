# Phase 3.1: Tiptap Rich Text Editor - Installation Guide

## 🎯 What Was Built

Created a complete rich text editor for lesson content using Tiptap, including:

1. **TiptapEditor Component** (`apps/frontend/src/components/tiptap-editor.tsx`)
   - Full-featured WYSIWYG editor
   - Rich formatting toolbar
   - Syntax-highlighted code blocks
   - Image embedding
   - Link management
   - Text alignment
   - Undo/Redo functionality

2. **Lesson Editor Page** (`apps/frontend/src/app/(learning)/admin/courses/[courseId]/lessons/[lessonId]/edit/page.tsx`)
   - Complete lesson content management
   - Auto-save every 30 seconds
   - Unsaved changes warning
   - Lesson metadata (title, slug, description, type, duration)
   - Video URL support
   - Free preview toggle

3. **Updated Course Builder** (`course-builder.tsx`)
   - Added edit button for each lesson
   - Links to lesson editor page

## 📦 Required Dependencies

The following packages need to be installed (yarn commands kept timing out, so please run these manually):

```bash
yarn add @tiptap/react @tiptap/starter-kit @tiptap/extension-link @tiptap/extension-image @tiptap/extension-code-block-lowlight @tiptap/extension-placeholder @tiptap/extension-underline @tiptap/extension-text-align lowlight -W
```

### Individual Package Purposes:
- `@tiptap/react` - Core Tiptap React integration
- `@tiptap/starter-kit` - Basic formatting (bold, italic, lists, headings, etc.)
- `@tiptap/extension-link` - Hyperlink support
- `@tiptap/extension-image` - Image embedding
- `@tiptap/extension-code-block-lowlight` - Syntax-highlighted code blocks
- `@tiptap/extension-placeholder` - Placeholder text in empty editor
- `@tiptap/extension-underline` - Underline text formatting
- `@tiptap/extension-text-align` - Text alignment (left, center, right)
- `lowlight` - Syntax highlighting library for code blocks

## ⚠️ Installation Issue Resolution

During the build, we encountered corrupt yarn.lock entries. These were fixed in:

1. **libs/contracts/package.json**:
   - Changed `@graphql-codegen/typescript` from `^4.2.2` to `^4.1.2`
   - Changed `@graphql-codegen/typescript-react-query` from `^6.3.3` to `^8.0.0`

2. **libs/shared/package.json**:
   - Changed `pino-pretty` from `^14.1.0` to `^13.0.0`

If you regenerated yarn.lock, these fixes are already applied.

## 🚀 Installation Steps

### Step 1: Install Tiptap Dependencies

Run this command from the project root:

```bash
yarn add @tiptap/react @tiptap/starter-kit @tiptap/extension-link @tiptap/extension-image @tiptap/extension-code-block-lowlight @tiptap/extension-placeholder @tiptap/extension-underline @tiptap/extension-text-align lowlight -W
```

**Note**: The `-W` flag adds to workspace root. If this fails, try:

```bash
cd apps/frontend
yarn add @tiptap/react @tiptap/starter-kit @tiptap/extension-link @tiptap/extension-image @tiptap/extension-code-block-lowlight @tiptap/extension-placeholder @tiptap/extension-underline @tiptap/extension-text-align lowlight
```

### Step 2: Verify Popover Component

The TiptapEditor uses `Popover` from shadcn/ui. Verify it exists:

```bash
ls apps/frontend/src/components/ui/popover.tsx
```

If it doesn't exist, install it:

```bash
cd apps/frontend
npx shadcn-ui@latest add popover
```

### Step 3: Restart Development Server

```bash
# Stop current frontend server (Ctrl+C)
npm run dev:frontend
```

## 🎨 Editor Features

### Formatting Toolbar
- **Text Formatting**: Bold, Italic, Underline, Strikethrough, Inline Code
- **Headings**: H1, H2, H3
- **Lists**: Bullet lists, Numbered lists, Blockquotes
- **Alignment**: Left, Center, Right
- **Media**: Links, Images
- **History**: Undo, Redo

### Content Types Supported
- Rich text with inline formatting
- Headings (3 levels)
- Bulleted and numbered lists
- Block quotes
- Code blocks with syntax highlighting
- Inline code
- Images (via URL)
- Hyperlinks

### Auto-save Features
- Saves every 30 seconds automatically
- Shows "Unsaved Changes" badge
- Warns before leaving page with unsaved changes
- Manual save button available

## 📁 Files Created

```
apps/frontend/src/
├── components/
│   └── tiptap-editor.tsx ✅ NEW - Main editor component
└── app/(learning)/admin/courses/[courseId]/
    └── lessons/[lessonId]/edit/
        └── page.tsx ✅ NEW - Lesson editor page
```

## 📝 Files Modified

```
apps/frontend/src/features/pages/
└── course-builder.tsx ✅ UPDATED - Added lesson edit navigation

libs/contracts/package.json ✅ FIXED - Updated codegen versions
libs/shared/package.json ✅ FIXED - Updated pino-pretty version
```

## 🧪 How to Test

### 1. Install Dependencies
Run the yarn command above to install Tiptap packages.

### 2. Start Servers
```bash
# Terminal 1 - Backend
npm run dev:backend

# Terminal 2 - Frontend
npm run dev:frontend
```

### 3. Access Lesson Editor
1. Go to: `http://localhost:3000/admin/content-courses`
2. Click "Build" on any course
3. Click the **pencil icon** next to any lesson
4. You'll be redirected to: `/admin/courses/[courseId]/lessons/[lessonId]/edit`

### 4. Test Editor Features

**Basic Formatting:**
- Type some text
- Select text and click Bold, Italic, Underline
- Try different heading levels (H1, H2, H3)

**Lists:**
- Click bullet list button
- Type items, press Enter for new items
- Try numbered lists

**Code Blocks:**
- Select text and click code button for inline code
- For code blocks, use toolbar or type ```

**Links:**
- Select text
- Click link icon
- Enter URL and click "Add Link"

**Images:**
- Click image icon
- Enter image URL (try: `https://via.placeholder.com/600x400`)
- Click "Add Image"

**Auto-save:**
- Make changes
- Wait 30 seconds
- Toast notification shows "Auto-saved"
- Or click "Save Now" button

**Unsaved Changes:**
- Make edits
- See "Unsaved Changes" badge in header
- Try to leave page (browser will warn you)

### 5. Test Lesson Metadata
- Change lesson title
- Update slug
- Modify description
- Change lesson type (Article, Video, PDF, Quiz, Live)
- Set duration
- Toggle "Free Preview"
- Save and verify changes persist

## 🎯 Expected User Flow

1. **Admin creates course structure** (Phase 2 - done)
2. **Admin adds modules and lessons** (Phase 2 - done)
3. **Admin clicks pencil icon on lesson** → Opens editor
4. **Admin writes content** using rich text editor:
   - Formats text with headings, bold, italic
   - Adds code blocks for examples
   - Inserts images
   - Creates lists
5. **Editor auto-saves** every 30 seconds
6. **Admin clicks "Save"** when done
7. **Admin publishes lesson** from course builder
8. **Students read content** (Phase 3.2 - next step)

## 🎨 Editor Styling

The TiptapEditor includes custom CSS for:
- Professional typography
- Code block syntax highlighting
- Image styling with rounded corners
- Link colors matching theme
- Blockquote border styling
- Responsive spacing

All styles use CSS variables from your Tailwind theme for consistency.

## 🔧 Customization Options

### Add More Extensions
You can add more Tiptap extensions:

```bash
yarn add @tiptap/extension-table @tiptap/extension-task-list @tiptap/extension-highlight -W
```

Then import and add to the `extensions` array in `tiptap-editor.tsx`.

### Syntax Highlighting Languages
The `lowlight` library supports 100+ languages. The default configuration includes:
- JavaScript/TypeScript
- Python
- Java
- C/C++
- HTML/CSS
- SQL
- And many more

### Upload Images
Currently, images are added via URL. To add upload functionality:
1. Create an upload endpoint in backend
2. Add file input in image popover
3. Upload to cloud storage (S3, Cloudinary, etc.)
4. Insert returned URL into editor

## 🐛 Troubleshooting

### "Cannot find module '@tiptap/react'"
**Solution**: Install the dependencies:
```bash
yarn add @tiptap/react @tiptap/starter-kit ... -W
```

### "Cannot find module 'lowlight'"
**Solution**: Install lowlight:
```bash
yarn add lowlight -W
```

### Editor not loading
**Solution**: 
1. Check browser console for errors
2. Verify all Tiptap packages are installed
3. Clear Next.js cache: `rm -rf apps/frontend/.next`
4. Restart dev server

### Yarn commands timing out
**Solution**:
1. Check internet connection
2. Try with npm instead: `npm install @tiptap/react ...`
3. Install packages one at a time
4. Clear yarn cache: `yarn cache clean`

### Auto-save not working
**Solution**: Check that:
1. The `updateLessonMutation` is defined
2. Browser console for errors
3. Backend is running and responding

## ✅ Verification Checklist

- [ ] Tiptap packages installed successfully
- [ ] No TypeScript errors in `tiptap-editor.tsx`
- [ ] No TypeScript errors in lesson editor page
- [ ] Frontend dev server starts without errors
- [ ] Can navigate to lesson editor page
- [ ] Editor renders with toolbar
- [ ] Can type and format text
- [ ] Can add headings, lists, quotes
- [ ] Can insert links
- [ ] Can insert images
- [ ] Can undo/redo
- [ ] Can save lesson
- [ ] Auto-save works after 30 seconds
- [ ] Unsaved changes warning appears
- [ ] Changes persist after save

## 🚀 Next Steps: Phase 3.2

After Tiptap is installed and working:

### Student Reading Experience
1. **Public Course Catalog** (`/courses`)
   - List all published courses
   - Filter by level, subject
   - Search functionality

2. **Course Detail Page** (`/courses/[slug]`)
   - Course overview
   - Curriculum tree
   - Enroll button
   - Instructor info

3. **Lesson Reader** (`/courses/[slug]/lessons/[lessonSlug]`)
   - Display lesson content (render HTML from Tiptap)
   - Progress tracking
   - Next/Previous navigation
   - Related MCQs sidebar
   - Bookmarks
   - Mobile-responsive reading view

### Additional Enhancements
- Lesson resources (PDF uploads, downloadable files)
- Video player integration (YouTube, Vimeo)
- Quiz integration
- Student notes and highlights
- Discussion/comments per lesson
- Certificate generation on completion

---

**Status**: ⏳ Awaiting Tiptap installation
**Backend**: ✅ Running on localhost:3333
**Frontend**: ✅ Ready to test after package installation
**Next**: Install packages, test editor, then build student experience
