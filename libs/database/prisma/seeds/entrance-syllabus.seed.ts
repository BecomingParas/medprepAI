import { PrismaClient } from '../../src/generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
import { syllabusGroups } from '@sass-project/shared/entrance-syllabus-data';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL must be set');
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const groupCards = [
  {
    groupNumber: 1,
    title: 'Medical & Dental Sciences',
    description:
      'Explore the entrance syllabus for medicine, dentistry, nursing and allied health programs.',
    image:
      'https://images.unsplash.com/photo-1559757175-0eb30cd8c063?auto=format&fit=crop&w=1000&q=85',
  },
  {
    groupNumber: 2,
    title: 'Allied Health Sciences',
    description:
      'Review the subject requirements for allied health and other related academic pathways.',
    image:
      'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=1000&q=85',
  },
  {
    groupNumber: 3,
    title: 'Public Health',
    description:
      'Understand the examination coverage for public health education and community healthcare.',
    image:
      'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1000&q=85',
  },
  {
    groupNumber: 4,
    title: 'Nursing & Midwifery',
    description:
      'Explore the relevant entrance examination syllabus for nursing and midwifery pathways.',
    image:
      'https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1000&q=85',
  },
] as const;

export async function seedEntranceSyllabus() {
  console.log('🌱 Seeding entrance syllabus groups...');

  for (const card of groupCards) {
    const syllabus = syllabusGroups[card.groupNumber];
    const data = {
      ...card,
      programs: syllabus.programs,
      subjects: syllabus.subjects.map((subject) => ({
        ...subject,
        topics: subject.topics.map((topic) => ({
          ...topic,
          questions: topic.questions ?? null,
        })),
      })),
      position: card.groupNumber - 1,
      isPublished: true,
    };

    const existing = await prisma.entranceSyllabusGroup.findUnique({
      where: { groupNumber: card.groupNumber },
      select: { id: true, description: true, image: true },
    });

    if (!existing) {
      await prisma.entranceSyllabusGroup.create({ data });
    } else {
      const missingCardFields: { description?: string; image?: string } = {};
      if (!existing.description)
        missingCardFields.description = card.description;
      if (!existing.image) missingCardFields.image = card.image;
      if (Object.keys(missingCardFields).length > 0) {
        await prisma.entranceSyllabusGroup.update({
          where: { id: existing.id },
          data: missingCardFields,
        });
      }
    }

    console.log(`  ✓ Group ${card.groupNumber}: ${card.title}`);
  }

  console.log('✅ Entrance syllabus groups seeded successfully!');
}
