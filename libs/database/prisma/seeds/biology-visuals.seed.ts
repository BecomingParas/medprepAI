import { PrismaClient } from '../../src/generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
import { biologyFigureSections } from './biology-visuals.data.js';

const connectionString =
  process.env.DATABASE_URL_UNPOOLED?.trim() || process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL must be set');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const revisionCode = 'MEC-BL-2026-04-28-THIRD';

export async function seedBiologyVisuals() {
  console.log('🌱 Seeding topic-linked Biology figures...');

  try {
    const revision = await prisma.mecSyllabusRevision.findUnique({
      where: { code: revisionCode },
      select: { id: true, status: true },
    });
    if (!revision || revision.status !== 'PUBLISHED') {
      throw new Error(
        `Published MEC revision ${revisionCode} must be seeded before Biology figures.`,
      );
    }

    const sectionCountByUnit = new Map<string, number>();
    for (const sectionSeed of biologyFigureSections) {
      const unitNode = await prisma.mecSyllabusNode.findFirst({
        where: {
          revisionId: revision.id,
          nodeCode: sectionSeed.unitNodeCode,
          type: 'UNIT',
          isPublished: true,
        },
        select: { id: true, name: true },
      });
      if (!unitNode) {
        throw new Error(
          `Published MEC unit ${sectionSeed.unitNodeCode} was not seeded.`,
        );
      }

      const module = await prisma.mecLearningModule.upsert({
        where: { unitNodeId: unitNode.id },
        create: {
          unitNodeId: unitNode.id,
          title: unitNode.name,
          introduction: `Topic-linked visual resources for ${unitNode.name}.`,
          status: 'IN_REVIEW',
          reviewNotes:
            'Uploaded figures and their source details should be checked during editorial review.',
        },
        update: {},
        select: { id: true, status: true },
      });
      if (module.status === 'DRAFT') {
        await prisma.mecLearningModule.update({
          where: { id: module.id },
          data: { status: 'IN_REVIEW' },
        });
      }

      const position = sectionCountByUnit.get(sectionSeed.unitNodeCode) ?? 0;
      sectionCountByUnit.set(sectionSeed.unitNodeCode, position + 1);
      const section = await prisma.mecLearningSection.upsert({
        where: {
          moduleId_slug: {
            moduleId: module.id,
            slug: sectionSeed.topicId,
          },
        },
        create: {
          moduleId: module.id,
          slug: sectionSeed.topicId,
          title: sectionSeed.title,
          definition: sectionSeed.definition,
          studyNotes: sectionSeed.definition,
          examFocus: 'Use the figures to identify and compare the labeled structures.',
          commonMisconceptions: '',
          position: 100 + position,
        },
        update: {
          title: sectionSeed.title,
          definition: sectionSeed.definition,
          studyNotes: sectionSeed.definition,
          examFocus: 'Use the figures to identify and compare the labeled structures.',
          position: 100 + position,
        },
        select: { id: true },
      });

      for (const [figurePosition, figureSeed] of sectionSeed.figures.entries()) {
        const resourceData = {
          type: 'FIGURE' as const,
          title: figureSeed.title,
          url: `/images/biology/${figureSeed.filename}`,
          citation: figureSeed.citation ?? null,
          caption: figureSeed.caption,
          altText: figureSeed.altText,
          attribution:
            figureSeed.attribution ??
            'User-supplied image; source attribution was not visible in the upload.',
          license: figureSeed.license ?? null,
          isVerified: false,
          position: figurePosition,
        };
        const existing = await prisma.mecLearningResource.findFirst({
          where: {
            moduleId: module.id,
            sectionId: section.id,
            title: figureSeed.title,
          },
          select: { id: true },
        });
        if (existing) {
          await prisma.mecLearningResource.update({
            where: { id: existing.id },
            data: resourceData,
          });
        } else {
          await prisma.mecLearningResource.create({
            data: {
              ...resourceData,
              moduleId: module.id,
              sectionId: section.id,
            },
          });
        }
      }
    }

    const figureCount = biologyFigureSections.reduce(
      (count, section) => count + section.figures.length,
      0,
    );
    console.log(
      `  ✓ ${figureCount} figures across ${biologyFigureSections.length} Biology topics`,
    );
  } finally {
    await prisma.$disconnect();
  }
}
