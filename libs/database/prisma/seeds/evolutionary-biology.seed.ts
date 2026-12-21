import { PrismaClient } from '../../src/generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
import { mecGroupIRevision } from '@sass-project/shared/mec-syllabus-data';
import {
  evolutionModuleIntroduction,
  evolutionModuleReferences,
  evolutionModuleReviewNotes,
  evolutionQuestions,
  evolutionSections,
  validateEvolutionContent,
} from './evolutionary-biology.content.js';

const connectionString =
  process.env.DATABASE_URL_UNPOOLED?.trim() || process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL must be set');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const unitNodeCode = 'group-1/zoology/evolutionary-biology';
const chapterName = 'Evolutionary Biology';
const questionIdForIndex = (index: number) =>
  `c1000000-0000-4000-8000-${index.toString(16).padStart(12, '0')}`;

export async function seedEvolutionaryBiology() {
  validateEvolutionContent();
  console.log('🌱 Seeding MEC Evolutionary Biology content...');

  try {
    const revision = await prisma.mecSyllabusRevision.findUnique({
      where: { code: mecGroupIRevision.code },
      select: { id: true },
    });
    if (!revision) {
      throw new Error(
        `MEC revision ${mecGroupIRevision.code} must be seeded before Evolutionary Biology.`,
      );
    }

    const unitNode = await prisma.mecSyllabusNode.findUnique({
      where: {
        revisionId_nodeCode: {
          revisionId: revision.id,
          nodeCode: unitNodeCode,
        },
      },
      select: { id: true, questionCount: true, isPublished: true },
    });
    if (!unitNode?.isPublished || unitNode.questionCount !== 3) {
      throw new Error(
        `Published MEC Evolutionary Biology unit with a 3-question allocation was not found at ${unitNodeCode}.`,
      );
    }

    const chapter = await prisma.chapter.upsert({
      where: {
        subject_name: { subject: 'Biology', name: chapterName },
      },
      create: {
        subject: 'Biology',
        name: chapterName,
        overview:
          'MEC Evolutionary Biology study material is served from normalized curriculum tables.',
      },
      update: {
        overview:
          'MEC Evolutionary Biology study material is served from normalized curriculum tables.',
      },
      select: { id: true },
    });

    await prisma.$transaction(async (transaction) => {
      const module = await transaction.mecLearningModule.upsert({
        where: { unitNodeId: unitNode.id },
        create: {
          unitNodeId: unitNode.id,
          title: 'Evolutionary Biology',
          introduction: evolutionModuleIntroduction,
          status: 'IN_REVIEW',
          reviewNotes: evolutionModuleReviewNotes,
        },
        update: {
          title: 'Evolutionary Biology',
          introduction: evolutionModuleIntroduction,
          reviewNotes: evolutionModuleReviewNotes,
        },
        select: { id: true },
      });

      const sectionIds: string[] = [];
      const objectiveIds = new Map<string, string>();
      const sectionIdsBySlug = new Map<string, string>();
      for (const [position, sectionSeed] of evolutionSections.entries()) {
        const section = await transaction.mecLearningSection.upsert({
          where: {
            moduleId_slug: { moduleId: module.id, slug: sectionSeed.slug },
          },
          create: {
            moduleId: module.id,
            slug: sectionSeed.slug,
            title: sectionSeed.title,
            definition: sectionSeed.definition,
            studyNotes: sectionSeed.studyNotes,
            examFocus: sectionSeed.examFocus.join('\n'),
            commonMisconceptions: sectionSeed.commonMisconceptions.join('\n'),
            position,
          },
          update: {
            title: sectionSeed.title,
            definition: sectionSeed.definition,
            studyNotes: sectionSeed.studyNotes,
            examFocus: sectionSeed.examFocus.join('\n'),
            commonMisconceptions: sectionSeed.commonMisconceptions.join('\n'),
            position,
          },
          select: { id: true },
        });
        sectionIds.push(section.id);
        sectionIdsBySlug.set(sectionSeed.slug, section.id);

        for (const [objectivePosition, objectiveSeed] of sectionSeed.objectives.entries()) {
          const objective = await transaction.mecLearningObjective.upsert({
            where: {
              sectionId_code: {
                sectionId: section.id,
                code: objectiveSeed.code,
              },
            },
            create: {
              sectionId: section.id,
              code: objectiveSeed.code,
              statement: objectiveSeed.statement,
              position: objectivePosition,
            },
            update: {
              statement: objectiveSeed.statement,
              position: objectivePosition,
            },
            select: { id: true },
          });
          objectiveIds.set(objectiveSeed.code, objective.id);
        }
      }

      const questionRecords = evolutionQuestions.map((question, index) => ({
        ...question,
        id: questionIdForIndex(index + 1),
      }));
      const questionIds = questionRecords.map(({ id }) => id);

      await transaction.mecLearningResource.deleteMany({
        where: { moduleId: module.id },
      });
      await transaction.mecLearningComparisonTable.deleteMany({
        where: { sectionId: { in: sectionIds } },
      });
      await transaction.mecLearningFlashcard.deleteMany({
        where: { sectionId: { in: sectionIds } },
      });
      await transaction.mecLearningObjectiveQuestion.deleteMany({
        where: { objective: { sectionId: { in: sectionIds } } },
      });
      await transaction.questionSyllabusNode.deleteMany({
        where: { questionId: { in: questionIds } },
      });

      for (const [index, question] of questionRecords.entries()) {
        await transaction.question.upsert({
          where: { id: question.id },
          create: {
            id: question.id,
            chapterId: chapter.id,
            difficulty: question.difficulty,
            stem: question.stem,
            options: question.options,
            correctIndex: question.correctIndex,
            explanation: question.explanation,
            visualPrompt: question.stem,
            provenance: 'sample',
            sourceNotes:
              'Original AI-authored practice question; not a past-paper item. Editorial subject-matter review is pending.',
            sourceOrigin: 'AI_GENERATED',
            cognitiveLevel: question.cognitiveLevel,
            reviewStatus: 'IN_REVIEW',
            isArchived: false,
          },
          update: {
            chapterId: chapter.id,
            difficulty: question.difficulty,
            stem: question.stem,
            options: question.options,
            correctIndex: question.correctIndex,
            explanation: question.explanation,
            visualPrompt: question.stem,
            provenance: 'sample',
            sourceTitle: null,
            sourceUrl: null,
            sourceYear: null,
            sourceNotes:
              'Original AI-authored practice question; not a past-paper item. Editorial subject-matter review is pending.',
            sourceExam: null,
            sourceSet: null,
            sourceQuestionNumber: null,
            sourceOrigin: 'AI_GENERATED',
            cognitiveLevel: question.cognitiveLevel,
            reviewStatus: 'IN_REVIEW',
            isArchived: false,
          },
        });

        const objectiveId = objectiveIds.get(question.objectiveCode);
        if (!objectiveId) {
          throw new Error(
            `MEC learning objective ${question.objectiveCode} was not seeded.`,
          );
        }
        await transaction.mecLearningObjectiveQuestion.create({
          data: { objectiveId, questionId: question.id },
        });

        const sectionSlug = evolutionSections.find((section) =>
          section.objectives.some(({ code }) => code === question.objectiveCode),
        )?.slug;
        const sectionId = sectionSlug
          ? sectionIdsBySlug.get(sectionSlug)
          : undefined;
        if (!sectionId) {
          throw new Error(
            `MEC learning section for question ${question.id} was not seeded.`,
          );
        }

        if (index === questionRecords.length - 1) {
          await transaction.questionSyllabusNode.createMany({
            data: questionIds.map((questionId) => ({
              questionId,
              syllabusNodeId: unitNode.id,
              isPrimary: true,
            })),
          });
        }
      }

      const resourceRecords = [
        ...evolutionModuleReferences.map((resource) => ({
          ...resource,
          moduleId: module.id,
          sectionId: null,
        })),
        ...evolutionSections.flatMap((sectionSeed) => {
          const sectionId = sectionIdsBySlug.get(sectionSeed.slug);
          if (!sectionId) {
            throw new Error(`MEC section ${sectionSeed.slug} was not seeded.`);
          }
          return sectionSeed.resources.map((resource) => ({
            ...resource,
            moduleId: module.id,
            sectionId,
          }));
        }),
      ];
      await transaction.mecLearningResource.createMany({
        data: resourceRecords,
      });

      for (const sectionSeed of evolutionSections) {
        const sectionId = sectionIdsBySlug.get(sectionSeed.slug);
        if (!sectionId) {
          throw new Error(`MEC section ${sectionSeed.slug} was not seeded.`);
        }
        for (const [tablePosition, tableSeed] of (
          sectionSeed.comparisonTables ?? []
        ).entries()) {
          await transaction.mecLearningComparisonTable.create({
            data: {
              sectionId,
              title: tableSeed.title,
              leftHeading: tableSeed.leftHeading,
              rightHeading: tableSeed.rightHeading,
              position: tablePosition,
              rows: {
                create: tableSeed.rows.map((row, position) => ({
                  ...row,
                  position,
                })),
              },
            },
          });
        }
        await transaction.mecLearningFlashcard.createMany({
          data: sectionSeed.flashcards.map((flashcard, position) => ({
            sectionId,
            ...flashcard,
            position,
          })),
        });
      }
    });

    console.log(
      `  ✓ ${evolutionSections.length} sections, ${evolutionQuestions.length} original questions, and idempotent learning resources`,
    );
  } finally {
    await prisma.$disconnect();
  }
}
