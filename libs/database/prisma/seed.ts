import { seedCourses } from './seeds/courses.seed';
import { seedCatalog } from './seeds/catalog.seed';
import { seedEntranceSyllabus } from './seeds/entrance-syllabus.seed';
import { seedMecSyllabus } from './seeds/mec-syllabus.seed';
import { seedPhysicsLearning } from './seeds/physics-learning.seed';

async function main() {
  console.log('🌱 Starting database seeding...');
  console.log('');

  try {
    await seedCatalog();
    await seedEntranceSyllabus();
    await seedMecSyllabus();
    await seedPhysicsLearning();
    await seedCourses();

    console.log('');
    console.log('✅ All seeds completed successfully!');
  } catch (error) {
    console.error('❌ Seeding error:', error);
    throw error;
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
