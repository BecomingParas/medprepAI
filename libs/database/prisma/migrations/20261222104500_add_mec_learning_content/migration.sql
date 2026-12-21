CREATE TYPE "MecLearningContentStatus" AS ENUM ('DRAFT', 'IN_REVIEW', 'PUBLISHED');
CREATE TYPE "MecLearningResourceType" AS ENUM ('FIGURE', 'REFERENCE', 'EXTERNAL_LINK');

CREATE TABLE "MecLearningModule" (
    "id" UUID NOT NULL,
    "unitNodeId" UUID NOT NULL,
    "title" VARCHAR(240) NOT NULL,
    "introduction" TEXT NOT NULL,
    "status" "MecLearningContentStatus" NOT NULL DEFAULT 'DRAFT',
    "reviewNotes" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    CONSTRAINT "MecLearningModule_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "MecLearningSection" (
    "id" UUID NOT NULL,
    "moduleId" UUID NOT NULL,
    "slug" VARCHAR(180) NOT NULL,
    "title" VARCHAR(220) NOT NULL,
    "definition" TEXT NOT NULL,
    "studyNotes" TEXT NOT NULL,
    "examFocus" TEXT NOT NULL,
    "commonMisconceptions" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    CONSTRAINT "MecLearningSection_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "MecLearningObjective" (
    "id" UUID NOT NULL,
    "sectionId" UUID NOT NULL,
    "code" VARCHAR(80) NOT NULL,
    "statement" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "MecLearningObjective_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "MecLearningObjectiveQuestion" (
    "objectiveId" UUID NOT NULL,
    "questionId" UUID NOT NULL,
    CONSTRAINT "MecLearningObjectiveQuestion_pkey" PRIMARY KEY ("objectiveId", "questionId")
);

CREATE TABLE "MecLearningResource" (
    "id" UUID NOT NULL,
    "moduleId" UUID NOT NULL,
    "sectionId" UUID,
    "type" "MecLearningResourceType" NOT NULL,
    "title" VARCHAR(240) NOT NULL,
    "url" TEXT,
    "citation" TEXT,
    "caption" TEXT,
    "altText" TEXT,
    "attribution" TEXT,
    "license" TEXT,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "position" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    CONSTRAINT "MecLearningResource_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "MecLearningComparisonTable" (
    "id" UUID NOT NULL,
    "sectionId" UUID NOT NULL,
    "title" VARCHAR(240) NOT NULL,
    "leftHeading" VARCHAR(180) NOT NULL,
    "rightHeading" VARCHAR(180) NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "MecLearningComparisonTable_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "MecLearningComparisonTableRow" (
    "id" UUID NOT NULL,
    "tableId" UUID NOT NULL,
    "criterion" VARCHAR(180) NOT NULL,
    "leftValue" TEXT NOT NULL,
    "rightValue" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "MecLearningComparisonTableRow_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "MecLearningFlashcard" (
    "id" UUID NOT NULL,
    "sectionId" UUID NOT NULL,
    "front" TEXT NOT NULL,
    "back" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "MecLearningFlashcard_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "MecLearningSectionState" (
    "userId" TEXT NOT NULL,
    "sectionId" UUID NOT NULL,
    "isBookmarked" BOOLEAN NOT NULL DEFAULT false,
    "isCompleted" BOOLEAN NOT NULL DEFAULT false,
    "completedAt" TIMESTAMPTZ(3),
    "note" TEXT,
    "lastAccessedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    CONSTRAINT "MecLearningSectionState_pkey" PRIMARY KEY ("userId", "sectionId")
);

CREATE UNIQUE INDEX "MecLearningModule_unitNodeId_key" ON "MecLearningModule"("unitNodeId");
CREATE INDEX "MecLearningModule_status_updatedAt_idx" ON "MecLearningModule"("status", "updatedAt");
CREATE UNIQUE INDEX "MecLearningSection_moduleId_slug_key" ON "MecLearningSection"("moduleId", "slug");
CREATE UNIQUE INDEX "MecLearningSection_moduleId_position_key" ON "MecLearningSection"("moduleId", "position");
CREATE INDEX "MecLearningSection_moduleId_idx" ON "MecLearningSection"("moduleId");
CREATE UNIQUE INDEX "MecLearningObjective_sectionId_code_key" ON "MecLearningObjective"("sectionId", "code");
CREATE INDEX "MecLearningObjective_sectionId_position_idx" ON "MecLearningObjective"("sectionId", "position");
CREATE INDEX "MecLearningObjectiveQuestion_questionId_idx" ON "MecLearningObjectiveQuestion"("questionId");
CREATE INDEX "MecLearningResource_moduleId_position_idx" ON "MecLearningResource"("moduleId", "position");
CREATE INDEX "MecLearningResource_sectionId_position_idx" ON "MecLearningResource"("sectionId", "position");
CREATE INDEX "MecLearningResource_type_isVerified_idx" ON "MecLearningResource"("type", "isVerified");
CREATE INDEX "MecLearningComparisonTable_sectionId_position_idx" ON "MecLearningComparisonTable"("sectionId", "position");
CREATE INDEX "MecLearningComparisonTableRow_tableId_position_idx" ON "MecLearningComparisonTableRow"("tableId", "position");
CREATE INDEX "MecLearningFlashcard_sectionId_position_idx" ON "MecLearningFlashcard"("sectionId", "position");
CREATE INDEX "MecLearningSectionState_userId_isCompleted_idx" ON "MecLearningSectionState"("userId", "isCompleted");
CREATE INDEX "MecLearningSectionState_userId_isBookmarked_idx" ON "MecLearningSectionState"("userId", "isBookmarked");
CREATE INDEX "MecLearningSectionState_sectionId_idx" ON "MecLearningSectionState"("sectionId");

ALTER TABLE "MecLearningModule"
    ADD CONSTRAINT "MecLearningModule_unitNodeId_fkey"
    FOREIGN KEY ("unitNodeId") REFERENCES "MecSyllabusNode"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MecLearningSection"
    ADD CONSTRAINT "MecLearningSection_moduleId_fkey"
    FOREIGN KEY ("moduleId") REFERENCES "MecLearningModule"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MecLearningObjective"
    ADD CONSTRAINT "MecLearningObjective_sectionId_fkey"
    FOREIGN KEY ("sectionId") REFERENCES "MecLearningSection"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MecLearningObjectiveQuestion"
    ADD CONSTRAINT "MecLearningObjectiveQuestion_objectiveId_fkey"
    FOREIGN KEY ("objectiveId") REFERENCES "MecLearningObjective"("id")
    ON DELETE CASCADE ON UPDATE CASCADE,
    ADD CONSTRAINT "MecLearningObjectiveQuestion_questionId_fkey"
    FOREIGN KEY ("questionId") REFERENCES "Question"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MecLearningResource"
    ADD CONSTRAINT "MecLearningResource_moduleId_fkey"
    FOREIGN KEY ("moduleId") REFERENCES "MecLearningModule"("id")
    ON DELETE CASCADE ON UPDATE CASCADE,
    ADD CONSTRAINT "MecLearningResource_sectionId_fkey"
    FOREIGN KEY ("sectionId") REFERENCES "MecLearningSection"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MecLearningComparisonTable"
    ADD CONSTRAINT "MecLearningComparisonTable_sectionId_fkey"
    FOREIGN KEY ("sectionId") REFERENCES "MecLearningSection"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MecLearningComparisonTableRow"
    ADD CONSTRAINT "MecLearningComparisonTableRow_tableId_fkey"
    FOREIGN KEY ("tableId") REFERENCES "MecLearningComparisonTable"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MecLearningFlashcard"
    ADD CONSTRAINT "MecLearningFlashcard_sectionId_fkey"
    FOREIGN KEY ("sectionId") REFERENCES "MecLearningSection"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "MecLearningSectionState"
    ADD CONSTRAINT "MecLearningSectionState_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id")
    ON DELETE CASCADE ON UPDATE CASCADE,
    ADD CONSTRAINT "MecLearningSectionState_sectionId_fkey"
    FOREIGN KEY ("sectionId") REFERENCES "MecLearningSection"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
