CREATE TABLE "LearningPreference" (
    "id" UUID NOT NULL,
    "userId" TEXT NOT NULL,
    "dailyQuestionGoal" INTEGER NOT NULL DEFAULT 20,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "LearningPreference_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "LearningPreference_dailyQuestionGoal_check"
        CHECK ("dailyQuestionGoal" BETWEEN 1 AND 200)
);

CREATE UNIQUE INDEX "LearningPreference_userId_key"
ON "LearningPreference"("userId");

ALTER TABLE "LearningPreference"
ADD CONSTRAINT "LearningPreference_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
