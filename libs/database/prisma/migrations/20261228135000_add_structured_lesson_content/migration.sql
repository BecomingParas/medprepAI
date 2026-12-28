ALTER TABLE "Lesson"
  ADD COLUMN "contentBlocks" JSONB,
  ADD COLUMN "publishedContentBlocks" JSONB,
  ADD COLUMN "learningObjectives" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN "difficulty" "CourseLevel",
  ADD COLUMN "seoTitle" VARCHAR(200),
  ADD COLUMN "seoDescription" VARCHAR(320),
  ADD COLUMN "featuredImage" TEXT;
