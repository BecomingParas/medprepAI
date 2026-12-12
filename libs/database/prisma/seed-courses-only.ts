/**
 * Standalone course seeding script
 * Run this to add sample courses without re-seeding everything
 * 
 * Usage:
 *   tsx libs/database/prisma/seed-courses-only.ts
 */

import { PrismaClient } from '../src/generated/prisma/client.js';
import { seedCourses } from './seed-courses.js';

const prisma = new PrismaClient();

async function main() {
  // Find an admin user (superadmin role)
  const admin = await prisma.user.findFirst({
    where: { role: 'superadmin' },
  });

  if (!admin) {
    console.error('❌ No superadmin user found in database.');
    console.error('Please run the full seed first: npx nx run database:seed');
    process.exit(1);
  }

  console.log(`📚 Found admin: ${admin.email}`);
  console.log('');

  await seedCourses(admin.id);

  console.log('');
  console.log('🎉 Done! Visit http://localhost:3000/admin/content-courses to see your courses.');
}

main()
  .catch((error) => {
    console.error('Course seeding failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
