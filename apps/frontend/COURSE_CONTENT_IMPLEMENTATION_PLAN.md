# Course Content Management System - Implementation Plan

## Overview
Implementing a GeeksforGeeks-style course content management and learning experience for MedPrep AI Nepal's MBBS entrance preparation platform.

## Phase 1: Database Schema Extension ✓ (Already exists)

Current schema analysis:
- ✅ Course model exists with proper fields
- ✅ CourseModule exists (will serve as Subject container)
- ✅ Lesson exists with `content` field (String?)
- ✅ LessonType enum includes ARTICLE
- ✅ LessonQuestion relationship exists
- ✅ LessonProgress tracking exists
- ✅ Enrollment model exists

**Enhancements needed:**
1. ✅ Lesson.content field exists but is String? - will store JSON
2. Add Lesson.contentBlocks field (optional, for structured content)
3. Ensure proper indexes for content queries

## Phase 2: GraphQL Schema & Resolvers

### New GraphQL Types Needed:
```graphql
# Content block structure
type ContentBlock {
  id: String!
  type: String!  # heading, paragraph, image, table, equation, callout, code, etc.
  data: JSON!
}

# Course management
type CourseWithModules {
  id: ID!
  title: String!
  slug: String!
  description: String
  thumbnail: String
  level: CourseLevel!
  status: CourseStatus!
  modules: [CourseModuleWithLessons!]!
  createdAt: DateTime!
  updatedAt: DateTime!
}

type CourseModuleWithLessons {
  id: ID!
  title: String!
  description: String
  position: Int!
  isPublished: Boolean!
  lessons: [LessonSummary!]!
}

type LessonSummary {
  id: ID!
  title: String!
  slug: String!
  type: LessonType!
  duration: Int!
  position: Int!
  isPublished: Boolean!
  isFreePreview: Boolean!
}

type LessonDetail {
  id: ID!
  title: String!
  slug: String!
  description: String
  type: LessonType!
  content: JSON  # Structured content blocks
  videoUrl: String
  duration: Int!
  isPublished: Boolean!
  module: CourseModule!
  resources: [LessonResource!]!
  relatedQuestions: [Question!]!
  prevLesson: LessonSummary
  nextLesson: LessonSummary
}

input LessonContentInput {
  title: String!
  slug: String
  description: String
  type: LessonType!
  content: JSON
  videoUrl: String
  duration: Int
  isFreePreview: Boolean
  isPublished: Boolean
}

# Queries
extend type Query {
  # Student queries
  publishedCourses: [Course!]!
  courseBySlug(slug: String!): CourseWithModules
  lessonBySlug(courseSlug: String!, moduleSlug: String!, lessonSlug: String!): LessonDetail
  
  # Admin queries
  adminCourses: [Course!]!
  adminCourseDetail(id: ID!): CourseWithModules
  adminLessonDetail(id: ID!): LessonDetail
}

# Mutations
extend type Mutation {
  # Course management
  createCourse(input: CourseInput!): Course!
  updateCourse(id: ID!, input: CourseInput!): Course!
  deleteCourse(id: ID!): Boolean!
  publishCourse(id: ID!): Course!
  unpublishCourse(id: ID!): Course!
  
  # Module management
  createModule(courseId: ID!, input: ModuleInput!): CourseModule!
  updateModule(id: ID!, input: ModuleInput!): CourseModule!
  deleteModule(id: ID!): Boolean!
  reorderModules(courseId: ID!, moduleIds: [ID!]!): Boolean!
  
  # Lesson management
  createLesson(moduleId: ID!, input: LessonContentInput!): Lesson!
  updateLesson(id: ID!, input: LessonContentInput!): Lesson!
  deleteLesson(id: ID!): Boolean!
  reorderLessons(moduleId: ID!, lessonIds: [ID!]!): Boolean!
  publishLesson(id: ID!): Lesson!
  unpublishLesson(id: ID!): Lesson!
  
  # Progress tracking
  markLessonComplete(lessonId: ID!): LessonProgress!
  updateLessonProgress(lessonId: ID!, position: Int!): LessonProgress!
}
```

## Phase 3: Admin Interface Components

### 3.1 Course Management (/admin/courses)
- List all courses with status badges
- Create/Edit/Delete course
- Quick publish/unpublish toggle
- Filter by status (draft, published, archived)
- Search courses

### 3.2 Course Builder (/admin/courses/[courseId]/builder)
**Left sidebar:** Module list with drag-to-reorder
**Main area:** Selected module's lessons with drag-to-reorder
**Actions:**
- Add module
- Add lesson to module
- Reorder modules
- Reorder lessons
- Delete module/lesson (with confirmation)

### 3.3 Lesson Editor (/admin/lessons/[lessonId]/edit)
**Rich Text Editor Integration:**
- Use Tiptap with custom extensions
- Support content blocks:
  - Headings (H1-H6)
  - Paragraphs
  - Bold, Italic, Underline
  - Lists (ordered/unordered)
  - Tables
  - Images with captions
  - Callout blocks (info, warning, tip, important)
  - Code blocks with syntax highlighting
  - Mathematical equations (KaTeX)
  - YouTube embeds
  - Links
- Autosave every 30 seconds
- Manual save button
- Preview mode
- Publish/Unpublish toggle

**Editor UI:**
```
┌─────────────────────────────────────────────────┐
│ [Back] Lesson Title              [Save] [Preview]│
├─────────────────────────────────────────────────┤
│ Course: MBBS Prep > Biology > Human Physiology  │
├─────────────────────────────────────────────────┤
│                                                  │
│  Rich Text Editor Area                          │
│  (Tiptap with floating toolbar)                 │
│                                                  │
│                                                  │
├─────────────────────────────────────────────────┤
│ Settings:                                        │
│ ☐ Free Preview                                  │
│ ☐ Published                                     │
│ Duration: [___] minutes                         │
│ Video URL: [_________________]                  │
├─────────────────────────────────────────────────┤
│ Related Questions:                               │
│ [+ Add Question] [Search existing questions]     │
│                                                  │
│ [Save Draft] [Publish Lesson]                   │
└─────────────────────────────────────────────────┘
```

## Phase 4: Student Learning Interface

### 4.1 Course Library (/dashboard/courses)
- Grid of enrolled courses
- Course progress cards
- Browse all published courses
- Enroll in course action

### 4.2 Course Detail (/courses/[slug])
- Course overview
- Module/chapter list with lesson count
- Enroll button
- Progress indicator if enrolled

### 4.3 Lesson Reading Page (/courses/[courseSlug]/learn/[lessonSlug])
**Layout (desktop):**
```
┌──────────┬──────────────────────────┬──────────┐
│          │                          │          │
│  Left    │   Main Content Area      │  Right   │
│  Sidebar │                          │  TOC     │
│          │   - Breadcrumbs          │          │
│  Course  │   - Lesson title         │  - H1    │
│  Nav     │   - Rich content         │  - H2    │
│          │   - Images/diagrams      │    - H3  │
│  Module1 │   - Callouts             │  - H2    │
│  > Less1 │   - Tables               │          │
│  > Less2 │   - Equations            │          │
│  Module2 │                          │          │
│  > Less3 │   [Mark Complete]        │          │
│           │   [Prev] [Next]          │          │
│          │                          │          │
│          │   Related MCQs:          │          │
│          │   [Practice Questions]   │          │
└──────────┴──────────────────────────┴──────────┘
```

**Features:**
- Collapsible left sidebar on mobile
- Sticky navigation
- Reading progress indicator
- Mark as complete
- Bookmark lesson
- Previous/Next navigation
- Related questions section
- Download resources
- Reading time estimate
- Last accessed position tracking

### 4.4 Progress Dashboard Integration
- Course completion percentage
- Lessons completed counter
- Time spent learning
- Next lesson recommendation
- Resume where you left off

## Phase 5: Content Block Schema

### JSON Structure for Lesson Content
```typescript
type ContentBlockType =
  | 'heading'
  | 'paragraph'
  | 'list'
  | 'table'
  | 'image'
  | 'callout'
  | 'code'
  | 'equation'
  | 'video'
  | 'divider'
  | 'quote';

interface BaseBlock {
  id: string;
  type: ContentBlockType;
}

interface HeadingBlock extends BaseBlock {
  type: 'heading';
  level: 1 | 2 | 3 | 4 | 5 | 6;
  content: string;
}

interface ParagraphBlock extends BaseBlock {
  type: 'paragraph';
  content: string; // HTML with inline formatting
}

interface ImageBlock extends BaseBlock {
  type: 'image';
  url: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
}

interface CalloutBlock extends BaseBlock {
  type: 'callout';
  variant: 'info' | 'warning' | 'success' | 'error' | 'tip';
  title?: string;
  content: string;
}

interface CodeBlock extends BaseBlock {
  type: 'code';
  language: string;
  code: string;
}

interface EquationBlock extends BaseBlock {
  type: 'equation';
  latex: string;
  inline: boolean;
}

type ContentBlock =
  | HeadingBlock
  | ParagraphBlock
  | ImageBlock
  | CalloutBlock
  | CodeBlock
  | EquationBlock
  // ... other block types

interface LessonContent {
  version: string; // Schema version for migrations
  blocks: ContentBlock[];
}
```

## Implementation Order

### Week 1: Foundation
1. ✅ Schema analysis (complete)
2. Create GraphQL types in contracts
3. Implement course/module/lesson resolvers
4. Add proper authorization checks

### Week 2: Admin Course Builder
1. Admin course list page with CRUD
2. Course builder UI (module/lesson hierarchy)
3. Drag-and-drop reordering
4. Basic lesson form

### Week 3: Rich Text Editor
1. Integrate Tiptap editor
2. Configure content block extensions
3. Implement autosave
4. Preview mode
5. Content validation

### Week 4: Student Experience
1. Course library page
2. Course detail page
3. Lesson reading interface with sidebar
4. Table of contents generator
5. Progress tracking
6. Mark as complete
7. Navigation (prev/next)

### Week 5: Polish & Integration
1. Related questions display
2. Mobile responsive layouts
3. Loading states and error handling
4. Performance optimization
5. Testing

## Technical Stack Decisions

### Rich Text Editor: Tiptap
**Why:**
- React-first, headless
- Excellent TypeScript support
- Extensible with custom nodes
- JSON output (not HTML)
- ProseMirror-based (robust)
- Good documentation

**Alternatives considered:**
- Lexical (Facebook) - newer, less mature ecosystem
- Slate - more complex API
- Novel - built on Tiptap, could be used if we want pre-built UI

### Content Storage: JSON in Postgres
- Store structured content blocks as JSONB
- Validate schema server-side
- Easy to query and filter
- Future-proof for migrations

### Math Rendering: KaTeX
- Faster than MathJax
- Server-side rendering support
- Good React integration

### Code Highlighting: Shiki or Prism
- Shiki for editor
- Prism for display (lighter)

## Security Considerations

1. **Content Validation:**
   - Sanitize all HTML input
   - Validate JSON schema server-side
   - Whitelist allowed block types
   - Restrict file uploads

2. **Authorization:**
   - Admin-only course/lesson editing
   - Published content visible to enrolled students
   - Draft content only visible to admins

3. **XSS Prevention:**
   - Escape all user content
   - Use DOMPurify for HTML sanitization
   - CSP headers for iframe embeds

## Migration Strategy

1. **No Breaking Changes:**
   - Extend existing models
   - Lesson.content remains String? for backward compatibility
   - Parse JSON when present, fall back to plain text

2. **Gradual Migration:**
   - Old lessons can coexist with new rich content
   - Admin can convert old content progressively

## Success Metrics

- Admin can create a complete course in < 30 minutes
- Student reading experience feels professional
- Page load time < 2 seconds
- No content loss (autosave works)
- Mobile-friendly reading experience
- Progress tracking accurate

## Next Steps

1. Get approval on this plan
2. Start with GraphQL schema extension
3. Build admin course builder
4. Integrate Tiptap editor
5. Build student reading interface
6. Test with real Biology content
7. Iterate based on feedback
