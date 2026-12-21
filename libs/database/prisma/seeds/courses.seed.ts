import { PrismaClient, CourseLevel, CourseStatus, LessonType } from '../../src/generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
import { courseCatalogSeedPrograms } from '@sass-project/shared/course-catalog-data';
import {
  syllabusGroups,
  type CourseEntranceSyllabus,
} from '@sass-project/shared/entrance-syllabus-data';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL must be set');
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

function toSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function seedSyllabusModules(
  courseId: string,
  syllabus: CourseEntranceSyllabus,
  isFreePreview: boolean,
  positionOffset: number,
) {
  for (const [subjectIndex, subject] of syllabus.subjects.entries()) {
    const position = positionOffset + subjectIndex;
    const module = await prisma.courseModule.upsert({
      where: {
        courseId_position: {
          courseId,
          position,
        },
      },
      update: {},
      create: {
        title: `Entrance syllabus: ${subject.name}`,
        description: `${syllabus.title} · ${syllabus.programs}`,
        position,
        isPublished: true,
        courseId,
      },
    });

    for (const [topicIndex, topic] of subject.topics.entries()) {
      await prisma.lesson.upsert({
        where: {
          moduleId_position: {
            moduleId: module.id,
            position: topicIndex + 1,
          },
        },
        update: {},
        create: {
          title: topic.name,
          slug: `${toSlug(topic.name) || 'topic'}-${topicIndex + 1}`,
          description: topic.coverage,
          type: LessonType.ARTICLE,
          content: `<h2>${escapeHtml(topic.name)}</h2><p>${escapeHtml(topic.coverage)}</p>`,
          position: topicIndex + 1,
          isFreePreview,
          isPublished: true,
          moduleId: module.id,
        },
      });
    }
  }
}

export async function seedCourses() {
  console.log('🌱 Seeding courses...');

  // Create a default instructor (or use existing user)
  let instructor = await prisma.user.findFirst({
    where: { role: 'admin' },
  });

  if (!instructor) {
    // Create default instructor
    instructor = await prisma.user.create({
      data: {
        id: 'admin_instructor_001',
        name: 'Dr. Admin',
        email: 'admin@medprep.com.np',
        emailVerified: true,
        role: 'admin',
      },
    });
    console.log('  ✓ Created instructor:', instructor.email);
  }

  // MBBS Entrance Course
  const mbbsCourse = await prisma.course.upsert({
    where: { slug: 'mbbs-entrance-preparation' },
    update: {},
    create: {
      title: 'MBBS Entrance Preparation - Complete Course',
      slug: 'mbbs-entrance-preparation',
      description: 'Complete preparation course for MBBS entrance examination in Nepal. Covers Physics, Chemistry, and Biology with detailed lessons, practice questions, and mock tests.',
      thumbnail: '/images/courses/mbbs-entrance.jpg',
      level: CourseLevel.INTERMEDIATE,
      status: CourseStatus.PUBLISHED,
      price: 4500,
      currency: 'NPR',
      isFeatured: true,
      publishedAt: new Date(),
      instructorId: instructor.id,
      modules: {
        create: [
          // Physics Module
          {
            title: 'Physics for MBBS Entrance',
            description: 'Complete physics syllabus for medical entrance',
            position: 1,
            isPublished: true,
            lessons: {
              create: [
                {
                  title: 'Mechanics - Newton\'s Laws of Motion',
                  slug: 'mechanics-newtons-laws',
                  description: 'Understanding Newton\'s three laws of motion with medical applications',
                  type: LessonType.ARTICLE,
                  content: JSON.stringify({
                    sections: [
                      {
                        heading: 'Newton\'s First Law',
                        content: 'An object at rest stays at rest, an object in motion stays in motion unless acted upon by an external force.',
                      },
                      {
                        heading: 'Newton\'s Second Law',
                        content: 'Force equals mass times acceleration (F = ma). This is fundamental in understanding motion.',
                      },
                      {
                        heading: 'Newton\'s Third Law',
                        content: 'For every action, there is an equal and opposite reaction.',
                      },
                    ],
                  }),
                  duration: 45,
                  position: 1,
                  isFreePreview: true,
                  isPublished: true,
                },
                {
                  title: 'Optics - Light and Reflection',
                  slug: 'optics-light-reflection',
                  description: 'Understanding light properties and reflection laws',
                  type: LessonType.ARTICLE,
                  content: JSON.stringify({
                    sections: [
                      {
                        heading: 'Nature of Light',
                        content: 'Light exhibits both wave and particle properties (wave-particle duality).',
                      },
                      {
                        heading: 'Laws of Reflection',
                        content: 'Angle of incidence equals angle of reflection. Important for understanding optical instruments.',
                      },
                    ],
                  }),
                  duration: 40,
                  position: 2,
                  isFreePreview: false,
                  isPublished: true,
                },
                {
                  title: 'Electricity and Magnetism',
                  slug: 'electricity-magnetism',
                  description: 'Fundamental concepts of electricity and magnetism',
                  type: LessonType.ARTICLE,
                  content: JSON.stringify({
                    sections: [
                      {
                        heading: 'Electric Current',
                        content: 'Flow of electric charge. Important for understanding bioelectricity.',
                      },
                      {
                        heading: 'Magnetic Fields',
                        content: 'Understanding magnetic fields and their applications in medical imaging (MRI).',
                      },
                    ],
                  }),
                  duration: 50,
                  position: 3,
                  isFreePreview: false,
                  isPublished: true,
                },
              ],
            },
          },
          // Chemistry Module
          {
            title: 'Chemistry for MBBS Entrance',
            description: 'Complete chemistry syllabus for medical entrance',
            position: 2,
            isPublished: true,
            lessons: {
              create: [
                {
                  title: 'Organic Chemistry - Introduction',
                  slug: 'organic-chemistry-intro',
                  description: 'Foundation of organic chemistry for medical students',
                  type: LessonType.ARTICLE,
                  content: JSON.stringify({
                    sections: [
                      {
                        heading: 'Hydrocarbons',
                        content: 'Understanding different types of hydrocarbons - alkanes, alkenes, alkynes.',
                      },
                      {
                        heading: 'Functional Groups',
                        content: 'Common functional groups in organic molecules relevant to biochemistry.',
                      },
                    ],
                  }),
                  duration: 45,
                  position: 1,
                  isFreePreview: true,
                  isPublished: true,
                },
                {
                  title: 'Chemical Bonding',
                  slug: 'chemical-bonding',
                  description: 'Understanding different types of chemical bonds',
                  type: LessonType.ARTICLE,
                  content: JSON.stringify({
                    sections: [
                      {
                        heading: 'Ionic Bonds',
                        content: 'Transfer of electrons between atoms.',
                      },
                      {
                        heading: 'Covalent Bonds',
                        content: 'Sharing of electrons between atoms.',
                      },
                    ],
                  }),
                  duration: 40,
                  position: 2,
                  isFreePreview: false,
                  isPublished: true,
                },
                {
                  title: 'Acids and Bases',
                  slug: 'acids-bases',
                  description: 'pH, pKa, and buffer systems',
                  type: LessonType.ARTICLE,
                  content: JSON.stringify({
                    sections: [
                      {
                        heading: 'pH Scale',
                        content: 'Understanding pH and its importance in biological systems.',
                      },
                      {
                        heading: 'Buffer Systems',
                        content: 'How buffer systems maintain pH in blood and body fluids.',
                      },
                    ],
                  }),
                  duration: 35,
                  position: 3,
                  isFreePreview: false,
                  isPublished: true,
                },
              ],
            },
          },
          // Biology Module
          {
            title: 'Biology for MBBS Entrance',
            description: 'Complete biology syllabus for medical entrance',
            position: 3,
            isPublished: true,
            lessons: {
              create: [
                {
                  title: 'Cell Biology - Structure and Function',
                  slug: 'cell-biology-structure',
                  description: 'Understanding cell structure and organelles',
                  type: LessonType.ARTICLE,
                  content: JSON.stringify({
                    sections: [
                      {
                        heading: 'Cell Membrane',
                        content: 'Structure and function of plasma membrane, selective permeability.',
                      },
                      {
                        heading: 'Organelles',
                        content: 'Mitochondria, ribosomes, ER, Golgi apparatus and their functions.',
                      },
                    ],
                  }),
                  duration: 50,
                  position: 1,
                  isFreePreview: true,
                  isPublished: true,
                },
                {
                  title: 'Human Anatomy - Digestive System',
                  slug: 'human-anatomy-digestive',
                  description: 'Structure and function of digestive system',
                  type: LessonType.ARTICLE,
                  content: JSON.stringify({
                    sections: [
                      {
                        heading: 'Organs of Digestion',
                        content: 'Mouth, esophagus, stomach, small intestine, large intestine.',
                      },
                      {
                        heading: 'Digestive Enzymes',
                        content: 'Amylase, pepsin, lipase and their roles in digestion.',
                      },
                    ],
                  }),
                  duration: 55,
                  position: 2,
                  isFreePreview: false,
                  isPublished: true,
                },
                {
                  title: 'Genetics - Mendel\'s Laws',
                  slug: 'genetics-mendels-laws',
                  description: 'Foundation of genetics and inheritance',
                  type: LessonType.ARTICLE,
                  content: JSON.stringify({
                    sections: [
                      {
                        heading: 'Law of Segregation',
                        content: 'Each parent contributes one allele for each trait.',
                      },
                      {
                        heading: 'Law of Independent Assortment',
                        content: 'Genes for different traits are inherited independently.',
                      },
                    ],
                  }),
                  duration: 45,
                  position: 3,
                  isFreePreview: false,
                  isPublished: true,
                },
                {
                  title: 'Human Physiology - Circulatory System',
                  slug: 'physiology-circulatory',
                  description: 'Heart, blood vessels, and blood circulation',
                  type: LessonType.ARTICLE,
                  content: JSON.stringify({
                    sections: [
                      {
                        heading: 'Heart Structure',
                        content: 'Four chambers, valves, and cardiac muscle.',
                      },
                      {
                        heading: 'Blood Circulation',
                        content: 'Systemic and pulmonary circulation pathways.',
                      },
                    ],
                  }),
                  duration: 50,
                  position: 4,
                  isFreePreview: false,
                  isPublished: true,
                },
              ],
            },
          },
        ],
      },
    },
  });

  console.log('  ✓ MBBS Course:', mbbsCourse.title);

  // BDS Entrance Course
  const bdsCourse = await prisma.course.upsert({
    where: { slug: 'bds-entrance-preparation' },
    update: {},
    create: {
      title: 'BDS Entrance Preparation Course',
      slug: 'bds-entrance-preparation',
      description: 'Comprehensive preparation for Bachelor of Dental Surgery entrance examination',
      thumbnail: '/images/courses/bds-entrance.jpg',
      level: CourseLevel.INTERMEDIATE,
      status: CourseStatus.PUBLISHED,
      price: 3500,
      currency: 'NPR',
      isFeatured: true,
      publishedAt: new Date(),
      instructorId: instructor.id,
      modules: {
        create: [
          {
            title: 'Dental Anatomy Basics',
            description: 'Introduction to dental anatomy and terminology',
            position: 1,
            isPublished: true,
            lessons: {
              create: [
                {
                  title: 'Tooth Structure and Types',
                  slug: 'tooth-structure-types',
                  description: 'Understanding different types of teeth and their structure',
                  type: LessonType.ARTICLE,
                  content: JSON.stringify({
                    sections: [
                      {
                        heading: 'Types of Teeth',
                        content: 'Incisors, canines, premolars, and molars.',
                      },
                    ],
                  }),
                  duration: 40,
                  position: 1,
                  isFreePreview: true,
                  isPublished: true,
                },
              ],
            },
          },
        ],
      },
    },
  });

  console.log('  ✓ BDS Course:', bdsCourse.title);

  console.log('🌱 Seeding courses for all catalog programs...');
  for (const program of courseCatalogSeedPrograms) {
    const slug = `${program.slug}-entrance-preparation`;
    const course = await prisma.course.upsert({
      where: { slug },
      update: {},
      create: {
        title: `${program.name} Entrance Preparation Course`,
        slug,
        description: `Entrance preparation pathway for ${program.description}.`,
        thumbnail: program.image,
        level: CourseLevel.INTERMEDIATE,
        status: CourseStatus.PUBLISHED,
        price: 0,
        currency: 'NPR',
        isFeatured: false,
        publishedAt: new Date(),
        instructorId: instructor.id,
      },
    });

    const syllabusGroupNumber = program.entranceGroup;
    if (syllabusGroupNumber === undefined) {
      console.log(
        `  ✓ ${program.name}: course created; no matching syllabus topics are available to seed`,
      );
      continue;
    }

    const syllabus = syllabusGroups[syllabusGroupNumber];
    await seedSyllabusModules(course.id, syllabus, Number(course.price) === 0, 100);

    console.log(`  ✓ ${program.name}: entrance syllabus topics seeded`);
  }

  const mbbsProgram = courseCatalogSeedPrograms.find(
    (program) => program.slug === 'mbbs',
  );
  if (!mbbsProgram) {
    throw new Error('The MBBS catalog program is required to seed the PCB course.');
  }

  const pcbCourse = await prisma.course.upsert({
    where: { slug: 'pcb-entrance-preparation' },
    update: {},
    create: {
      title: 'PCB Entrance Preparation',
      slug: 'pcb-entrance-preparation',
      description:
        'A syllabus-aligned preparation track for MEC Group I, with Zoology, Botany, Chemistry, Physics, and Mental Agility Test topics.',
      thumbnail: mbbsProgram.image,
      level: CourseLevel.INTERMEDIATE,
      status: CourseStatus.PUBLISHED,
      price: 0,
      currency: 'NPR',
      isFeatured: true,
      publishedAt: new Date(),
      instructorId: instructor.id,
    },
  });
  await seedSyllabusModules(pcbCourse.id, syllabusGroups[1], true, 1);
  console.log('  ✓ PCB Entrance Preparation: Group I topics seeded');

  console.log('✅ Courses seeded successfully!');
}
