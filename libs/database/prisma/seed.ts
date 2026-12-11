import { prisma } from '../src/lib/prisma.js';
import { syllabusGroups } from '@sass-project/shared/entrance-syllabus-data';
import { courseCatalogSeedPrograms } from '@sass-project/shared/course-catalog-data';
import { Prisma, User } from '../src/generated/prisma/client.js';
import { seedCourses } from './seed-courses.js';

async function seedSuperadmin(): Promise<User> {
  const email = process.env.BOOTSTRAP_SUPERADMIN_EMAIL?.trim().toLowerCase();
  if (!email) {
    throw new Error(
      'Set BOOTSTRAP_SUPERADMIN_EMAIL to an existing verified account before running the bootstrap seed.',
    );
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new Error(
      `No account exists for BOOTSTRAP_SUPERADMIN_EMAIL (${email}). Create and verify it first.`,
    );
  }
  if (!user.emailVerified) {
    throw new Error(
      'The bootstrap superadmin account must have a verified email address.',
    );
  }

  if (user.role !== 'superadmin') {
    await prisma.user.update({
      where: { id: user.id },
      data: { role: 'superadmin' },
    });
  }
  return user;
}

async function seedMbbSyllabus(instructorId: string) {
  const course = await prisma.course.upsert({
    where: {
      slug: 'mbbs',
    },
    create: {
      title: 'MBBS',
      slug: 'mbbs',
      description: 'MEC Group I entrance syllabus.',
      status: 'PUBLISHED',
      publishedAt: new Date(),
      instructorId,
    },
    update: {},
  });
  for (const [
    modulePosition,
    subject,
  ] of syllabusGroups[1].subjects.entries()) {
    const module = await prisma.courseModule.upsert({
      where: {
        courseId_position: {
          courseId: course.id,
          position: modulePosition,
        },
      },
      create: {
        courseId: course.id,
        title: subject.name,
        description: `${subject.questions} entrance-exam questions`,
        position: modulePosition,
        isPublished: true,
      },
      update: {},
    });
    for (const [position, topic] of subject.topics.entries()) {
      const slug = topic.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      await prisma.lesson.upsert({
        where: {
          moduleId_slug: {
            moduleId: module.id,
            slug,
          },
        },
        create: {
          moduleId: module.id,
          title: topic.name,
          slug,
          description:
            topic.questions === undefined
              ? null
              : `${topic.questions} entrance-exam questions`,
          content: topic.coverage,
          type: 'ARTICLE',
          position,
          duration: 0,
          isFreePreview: true,
          isPublished: false,
        },
        update: {},
      });
    }
  }
}

async function seedCourseCatalog() {
  for (const [position, program] of courseCatalogSeedPrograms.entries()) {
    await prisma.catalogProgram.upsert({
      where: { slug: program.slug },
      create: {
        ...program,
        position,
        isPublished: true,
      },
      update: {},
    });
  }
}

async function seedEntranceSyllabus() {
  for (const [groupNumber, syllabus] of Object.entries(syllabusGroups)) {
    await prisma.entranceSyllabusGroup.upsert({
      where: { groupNumber: Number(groupNumber) },
      create: {
        groupNumber: Number(groupNumber),
        title: syllabus.title,
        programs: syllabus.programs,
        subjects: syllabus.subjects as Prisma.InputJsonValue,
        position: Number(groupNumber) - 1,
        isPublished: true,
      },
      update: {},
    });
  }
}

seedSuperadmin()
  .then(async (admin) => {
    await seedMbbSyllabus(admin.id);
    await seedCourseCatalog();
    await seedEntranceSyllabus();
    await seedCourses(admin.id);
  })
  .catch((error: unknown) => {
    console.error('Database bootstrap seed failed.', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
