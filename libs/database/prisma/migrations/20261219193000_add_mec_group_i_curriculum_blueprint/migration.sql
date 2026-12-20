CREATE TYPE "MecSyllabusRevisionStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');
CREATE TYPE "MecSyllabusNodeType" AS ENUM ('GROUP', 'SUBJECT', 'UNIT', 'TOPIC', 'OBJECTIVE');
CREATE TYPE "CognitiveLevel" AS ENUM ('RECALL', 'UNDERSTANDING', 'APPLICATION');
CREATE TYPE "QuestionReviewStatus" AS ENUM ('DRAFT', 'IN_REVIEW', 'APPROVED', 'REJECTED');
CREATE TYPE "QuestionOrigin" AS ENUM ('AUTHOR_CREATED', 'PAST_PAPER', 'RECALLED', 'TEXTBOOK', 'AI_GENERATED');

CREATE TABLE "MecSyllabusRevision" (
    "id" UUID NOT NULL,
    "code" VARCHAR(80) NOT NULL,
    "authority" VARCHAR(120) NOT NULL,
    "title" VARCHAR(240) NOT NULL,
    "revisionLabel" VARCHAR(160) NOT NULL,
    "effectiveDate" DATE NOT NULL,
    "sourceUrl" TEXT,
    "sourceNotes" TEXT,
    "status" "MecSyllabusRevisionStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    CONSTRAINT "MecSyllabusRevision_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "MecSyllabusNode" (
    "id" UUID NOT NULL,
    "revisionId" UUID NOT NULL,
    "parentId" UUID,
    "nodeCode" VARCHAR(180) NOT NULL,
    "type" "MecSyllabusNodeType" NOT NULL,
    "name" VARCHAR(220) NOT NULL,
    "summary" TEXT NOT NULL DEFAULT '',
    "questionCount" INTEGER,
    "position" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    CONSTRAINT "MecSyllabusNode_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "MecExamBlueprint" (
    "id" UUID NOT NULL,
    "revisionId" UUID NOT NULL,
    "code" VARCHAR(100) NOT NULL,
    "title" VARCHAR(220) NOT NULL,
    "groupNumber" INTEGER NOT NULL,
    "questionCount" INTEGER NOT NULL,
    "durationSeconds" INTEGER NOT NULL,
    "correctMark" DECIMAL(5,2) NOT NULL DEFAULT 1,
    "incorrectMark" DECIMAL(5,2) NOT NULL DEFAULT -0.25,
    "unansweredMark" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "recallPercent" INTEGER NOT NULL DEFAULT 50,
    "understandingPercent" INTEGER NOT NULL DEFAULT 30,
    "applicationPercent" INTEGER NOT NULL DEFAULT 20,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    CONSTRAINT "MecExamBlueprint_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "QuestionSyllabusNode" (
    "questionId" UUID NOT NULL,
    "syllabusNodeId" UUID NOT NULL,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "QuestionSyllabusNode_pkey" PRIMARY KEY ("questionId", "syllabusNodeId")
);

CREATE TABLE "MecBlueprintAllocation" (
    "blueprintId" UUID NOT NULL,
    "syllabusNodeId" UUID NOT NULL,
    "questionCount" INTEGER NOT NULL,
    CONSTRAINT "MecBlueprintAllocation_pkey" PRIMARY KEY ("blueprintId", "syllabusNodeId")
);

ALTER TABLE "Question"
    ADD COLUMN "sourceExam" TEXT,
    ADD COLUMN "sourceSet" TEXT,
    ADD COLUMN "sourceQuestionNumber" TEXT,
    ADD COLUMN "sourceOrigin" "QuestionOrigin",
    ADD COLUMN "cognitiveLevel" "CognitiveLevel",
    ADD COLUMN "reviewStatus" "QuestionReviewStatus" NOT NULL DEFAULT 'DRAFT';

ALTER TABLE "Attempt"
    ADD COLUMN "questionTopicCode" TEXT,
    ADD COLUMN "questionCognitiveLevel" "CognitiveLevel";

ALTER TABLE "MockExam"
    ADD COLUMN "blueprintId" UUID,
    ADD COLUMN "blueprintCodeSnapshot" TEXT,
    ADD COLUMN "syllabusRevisionCodeSnapshot" TEXT,
    ADD COLUMN "correctMarkSnapshot" DECIMAL(5,2),
    ADD COLUMN "incorrectMarkSnapshot" DECIMAL(5,2),
    ADD COLUMN "unansweredMarkSnapshot" DECIMAL(5,2),
    ADD COLUMN "recallPercentSnapshot" INTEGER,
    ADD COLUMN "understandingPercentSnapshot" INTEGER,
    ADD COLUMN "applicationPercentSnapshot" INTEGER;

ALTER TABLE "MockExamQuestion"
    ADD COLUMN "syllabusNodeId" UUID,
    ADD COLUMN "syllabusNodeCodeSnapshot" TEXT,
    ADD COLUMN "cognitiveLevelSnapshot" "CognitiveLevel";

ALTER TABLE "MockExamAttempt"
    ADD COLUMN "scoreDecimal" DECIMAL(8,2),
    ADD COLUMN "incorrectCount" INTEGER,
    ADD COLUMN "unansweredCount" INTEGER;

CREATE UNIQUE INDEX "MecSyllabusRevision_code_key" ON "MecSyllabusRevision"("code");
CREATE INDEX "MecSyllabusRevision_status_effectiveDate_idx" ON "MecSyllabusRevision"("status", "effectiveDate");
CREATE UNIQUE INDEX "MecSyllabusNode_revisionId_nodeCode_key" ON "MecSyllabusNode"("revisionId", "nodeCode");
CREATE INDEX "MecSyllabusNode_revisionId_parentId_position_idx" ON "MecSyllabusNode"("revisionId", "parentId", "position");
CREATE INDEX "MecSyllabusNode_revisionId_type_isPublished_idx" ON "MecSyllabusNode"("revisionId", "type", "isPublished");
CREATE INDEX "MecExamBlueprint_revisionId_isPublished_idx" ON "MecExamBlueprint"("revisionId", "isPublished");
CREATE UNIQUE INDEX "MecExamBlueprint_revisionId_code_key" ON "MecExamBlueprint"("revisionId", "code");
CREATE INDEX "QuestionSyllabusNode_syllabusNodeId_isPrimary_idx" ON "QuestionSyllabusNode"("syllabusNodeId", "isPrimary");
CREATE INDEX "MecBlueprintAllocation_syllabusNodeId_idx" ON "MecBlueprintAllocation"("syllabusNodeId");
CREATE INDEX "Question_reviewStatus_cognitiveLevel_isArchived_idx"
    ON "Question"("reviewStatus", "cognitiveLevel", "isArchived");
CREATE INDEX "MockExamQuestion_syllabusNodeId_idx" ON "MockExamQuestion"("syllabusNodeId");

ALTER TABLE "MecSyllabusNode"
    ADD CONSTRAINT "MecSyllabusNode_revisionId_fkey"
    FOREIGN KEY ("revisionId") REFERENCES "MecSyllabusRevision"("id")
    ON DELETE CASCADE ON UPDATE CASCADE,
    ADD CONSTRAINT "MecSyllabusNode_parentId_fkey"
    FOREIGN KEY ("parentId") REFERENCES "MecSyllabusNode"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MecExamBlueprint"
    ADD CONSTRAINT "MecExamBlueprint_revisionId_fkey"
    FOREIGN KEY ("revisionId") REFERENCES "MecSyllabusRevision"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "QuestionSyllabusNode"
    ADD CONSTRAINT "QuestionSyllabusNode_questionId_fkey"
    FOREIGN KEY ("questionId") REFERENCES "Question"("id")
    ON DELETE CASCADE ON UPDATE CASCADE,
    ADD CONSTRAINT "QuestionSyllabusNode_syllabusNodeId_fkey"
    FOREIGN KEY ("syllabusNodeId") REFERENCES "MecSyllabusNode"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MecBlueprintAllocation"
    ADD CONSTRAINT "MecBlueprintAllocation_blueprintId_fkey"
    FOREIGN KEY ("blueprintId") REFERENCES "MecExamBlueprint"("id")
    ON DELETE CASCADE ON UPDATE CASCADE,
    ADD CONSTRAINT "MecBlueprintAllocation_syllabusNodeId_fkey"
    FOREIGN KEY ("syllabusNodeId") REFERENCES "MecSyllabusNode"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MockExam"
    ADD CONSTRAINT "MockExam_blueprintId_fkey"
    FOREIGN KEY ("blueprintId") REFERENCES "MecExamBlueprint"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "MockExamQuestion"
    ADD CONSTRAINT "MockExamQuestion_syllabusNodeId_fkey"
    FOREIGN KEY ("syllabusNodeId") REFERENCES "MecSyllabusNode"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
