CREATE TYPE "CatalogProgramCategory" AS ENUM (
    'MEDICAL',
    'PARAMEDICAL',
    'APPLIED_SCIENCE_TECHNOLOGY'
);

CREATE TABLE "CatalogProgram" (
    "id" UUID NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "slug" VARCHAR(180) NOT NULL,
    "description" TEXT NOT NULL,
    "category" "CatalogProgramCategory" NOT NULL,
    "image" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "CatalogProgram_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "EntranceSyllabusGroup" (
    "id" UUID NOT NULL,
    "groupNumber" INTEGER NOT NULL,
    "title" VARCHAR(120) NOT NULL,
    "programs" TEXT NOT NULL,
    "subjects" JSONB NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "EntranceSyllabusGroup_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "CatalogProgram_slug_key"
ON "CatalogProgram"("slug");

CREATE INDEX "CatalogProgram_isPublished_category_position_idx"
ON "CatalogProgram"("isPublished", "category", "position");

CREATE UNIQUE INDEX "EntranceSyllabusGroup_groupNumber_key"
ON "EntranceSyllabusGroup"("groupNumber");

CREATE INDEX "EntranceSyllabusGroup_isPublished_position_idx"
ON "EntranceSyllabusGroup"("isPublished", "position");
