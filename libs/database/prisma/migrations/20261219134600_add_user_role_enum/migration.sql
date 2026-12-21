CREATE TYPE "UserRole" AS ENUM ('superadmin', 'admin', 'student', 'teacher');

ALTER TABLE "User" DROP CONSTRAINT "User_role_check";

ALTER TABLE "User" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "User" ALTER COLUMN "role" TYPE "UserRole" USING ("role"::"UserRole");
ALTER TABLE "User" ALTER COLUMN "role" SET DEFAULT 'student';
