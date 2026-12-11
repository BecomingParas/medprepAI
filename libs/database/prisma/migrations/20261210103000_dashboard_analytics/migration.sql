CREATE TYPE "AttemptSource" AS ENUM ('PRACTICE', 'MOCK_EXAM', 'LESSON', 'PAST_PAPER', 'REVISION');
CREATE TYPE "StudySessionType" AS ENUM ('LEARNING', 'PRACTICE', 'LESSON', 'MOCK_EXAM');

INSERT INTO "Chapter" ("id", "subject", "name", "overview")
SELECT gen_random_uuid(), question."subject", question."chapter", ''
FROM (
  SELECT DISTINCT "subject", "chapter"
  FROM "Question"
) AS question
ON CONFLICT ("subject", "name") DO NOTHING;

ALTER TABLE "Question" ADD COLUMN "chapterId" UUID;

UPDATE "Question" AS question
SET "chapterId" = chapter."id"
FROM "Chapter" AS chapter
WHERE chapter."subject" = question."subject"
  AND chapter."name" = question."chapter";

ALTER TABLE "Question" ALTER COLUMN "chapterId" SET NOT NULL;
ALTER TABLE "Question" ADD COLUMN "isArchived" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Question"
  ADD CONSTRAINT "Question_chapterId_fkey"
  FOREIGN KEY ("chapterId") REFERENCES "Chapter"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Attempt"
  ADD COLUMN "source" "AttemptSource" NOT NULL DEFAULT 'PRACTICE',
  ADD COLUMN "timeSpentMs" INTEGER,
  ADD COLUMN "questionSubject" TEXT,
  ADD COLUMN "questionChapter" TEXT,
  ADD COLUMN "questionStem" TEXT,
  ADD COLUMN "studySessionId" UUID,
  ADD COLUMN "mockExamAttemptId" UUID,
  ADD COLUMN "mockExamQuestionId" UUID;

UPDATE "Attempt" AS attempt
SET
  "questionSubject" = question."subject",
  "questionChapter" = question."chapter",
  "questionStem" = question."stem"
FROM "Question" AS question
WHERE attempt."questionId" = question."id";

DROP INDEX IF EXISTS "Question_subject_chapter_idx";
DROP INDEX IF EXISTS "CourseModule_courseId_idx";
ALTER TABLE "Question" DROP COLUMN "subject";
ALTER TABLE "Question" DROP COLUMN "chapter";

CREATE TABLE "StudySession" (
  "id" UUID NOT NULL,
  "userId" TEXT NOT NULL,
  "sessionType" "StudySessionType" NOT NULL DEFAULT 'LEARNING',
  "startedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "endedAt" TIMESTAMPTZ(3),
  "lastActivityAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "durationMs" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "StudySession_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "StudySession_durationMs_check" CHECK ("durationMs" >= 0)
);

CREATE TABLE "MockExam" (
  "id" UUID NOT NULL,
  "title" VARCHAR(200) NOT NULL,
  "description" TEXT,
  "durationSeconds" INTEGER NOT NULL,
  "isPublished" BOOLEAN NOT NULL DEFAULT false,
  "isGenerated" BOOLEAN NOT NULL DEFAULT false,
  "createdById" TEXT,
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMPTZ(3) NOT NULL,
  CONSTRAINT "MockExam_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "MockExam_durationSeconds_check" CHECK ("durationSeconds" BETWEEN 1 AND 7200)
);

CREATE TABLE "MockExamQuestion" (
  "id" UUID NOT NULL,
  "examId" UUID NOT NULL,
  "questionId" UUID,
  "position" INTEGER NOT NULL,
  "subjectSnapshot" TEXT NOT NULL,
  "chapterSnapshot" TEXT NOT NULL,
  "stemSnapshot" TEXT NOT NULL,
  "optionsSnapshot" JSONB NOT NULL,
  "correctIndex" INTEGER NOT NULL,
  "explanationSnapshot" TEXT NOT NULL,
  CONSTRAINT "MockExamQuestion_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "MockExamQuestion_position_check" CHECK ("position" >= 0),
  CONSTRAINT "MockExamQuestion_correctIndex_check" CHECK ("correctIndex" BETWEEN 0 AND 3)
);

CREATE TABLE "MockExamAttempt" (
  "id" UUID NOT NULL,
  "examId" UUID NOT NULL,
  "userId" TEXT NOT NULL,
  "startedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "submittedAt" TIMESTAMPTZ(3),
  "score" INTEGER,
  "totalQuestions" INTEGER NOT NULL,
  "timeSpentMs" INTEGER,
  CONSTRAINT "MockExamAttempt_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "MockExamAttempt_totalQuestions_check" CHECK ("totalQuestions" > 0),
  CONSTRAINT "MockExamAttempt_score_check" CHECK ("score" IS NULL OR ("score" >= 0 AND "score" <= "totalQuestions"))
);

ALTER TABLE "Attempt"
  ADD CONSTRAINT "Attempt_timeSpentMs_check"
  CHECK ("timeSpentMs" IS NULL OR "timeSpentMs" BETWEEN 0 AND 3600000);

CREATE INDEX "Question_chapterId_isArchived_idx" ON "Question"("chapterId", "isArchived");
CREATE INDEX "Question_isArchived_createdAt_idx" ON "Question"("isArchived", "createdAt");
CREATE INDEX "Attempt_userId_source_createdAt_idx" ON "Attempt"("userId", "source", "createdAt");
CREATE INDEX "Attempt_userId_questionSubject_createdAt_idx" ON "Attempt"("userId", "questionSubject", "createdAt");
CREATE INDEX "Attempt_userId_questionChapter_createdAt_idx" ON "Attempt"("userId", "questionChapter", "createdAt");
CREATE INDEX "Attempt_studySessionId_idx" ON "Attempt"("studySessionId");
CREATE INDEX "Attempt_mockExamAttemptId_idx" ON "Attempt"("mockExamAttemptId");
CREATE INDEX "Attempt_mockExamQuestionId_idx" ON "Attempt"("mockExamQuestionId");
CREATE INDEX "StudySession_userId_startedAt_idx" ON "StudySession"("userId", "startedAt");
CREATE INDEX "StudySession_userId_endedAt_lastActivityAt_idx" ON "StudySession"("userId", "endedAt", "lastActivityAt");
CREATE INDEX "MockExam_isPublished_createdAt_idx" ON "MockExam"("isPublished", "createdAt");
CREATE INDEX "MockExam_createdById_createdAt_idx" ON "MockExam"("createdById", "createdAt");
CREATE UNIQUE INDEX "MockExamQuestion_examId_position_key" ON "MockExamQuestion"("examId", "position");
CREATE INDEX "MockExamQuestion_questionId_idx" ON "MockExamQuestion"("questionId");
CREATE INDEX "MockExamAttempt_userId_startedAt_idx" ON "MockExamAttempt"("userId", "startedAt");
CREATE INDEX "MockExamAttempt_userId_submittedAt_idx" ON "MockExamAttempt"("userId", "submittedAt");
CREATE INDEX "MockExamAttempt_examId_submittedAt_idx" ON "MockExamAttempt"("examId", "submittedAt");

ALTER TABLE "StudySession"
  ADD CONSTRAINT "StudySession_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MockExam"
  ADD CONSTRAINT "MockExam_createdById_fkey"
  FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "MockExamQuestion"
  ADD CONSTRAINT "MockExamQuestion_examId_fkey"
  FOREIGN KEY ("examId") REFERENCES "MockExam"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT "MockExamQuestion_questionId_fkey"
  FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Attempt"
  ADD CONSTRAINT "Attempt_mockExamQuestionId_fkey"
  FOREIGN KEY ("mockExamQuestionId") REFERENCES "MockExamQuestion"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "MockExamAttempt"
  ADD CONSTRAINT "MockExamAttempt_examId_fkey"
  FOREIGN KEY ("examId") REFERENCES "MockExam"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "MockExamAttempt_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Attempt"
  ADD CONSTRAINT "Attempt_studySessionId_fkey"
  FOREIGN KEY ("studySessionId") REFERENCES "StudySession"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT "Attempt_mockExamAttemptId_fkey"
  FOREIGN KEY ("mockExamAttemptId") REFERENCES "MockExamAttempt"("id") ON DELETE SET NULL ON UPDATE CASCADE;
