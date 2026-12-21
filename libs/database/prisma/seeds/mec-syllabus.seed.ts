import { PrismaClient } from '../../src/generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
import {
  getMecGroupINodes,
  mecGroupIBlueprintSeed,
  mecGroupIRevision,
  validateMecGroupIAllocations,
} from '@sass-project/shared/mec-syllabus-data';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL must be set');
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

export async function seedMecSyllabus() {
  validateMecGroupIAllocations();
  console.log('🌱 Seeding versioned MEC Group I syllabus...');

  const revision = await prisma.mecSyllabusRevision.upsert({
    where: { code: mecGroupIRevision.code },
    create: {
      ...mecGroupIRevision,
      status: 'PUBLISHED',
      publishedAt: new Date(),
    },
    update: {
      authority: mecGroupIRevision.authority,
      title: mecGroupIRevision.title,
      revisionLabel: mecGroupIRevision.revisionLabel,
      effectiveDate: mecGroupIRevision.effectiveDate,
      sourceNotes: mecGroupIRevision.sourceNotes,
    },
    select: { id: true },
  });

  const nodes = getMecGroupINodes();
  const nodeIds = new Map<string, string>();
  for (const node of nodes) {
    const parentId = node.parentCode ? nodeIds.get(node.parentCode) : null;
    if (node.parentCode && !parentId) {
      throw new Error(`MEC syllabus parent ${node.parentCode} is missing.`);
    }
    const saved = await prisma.mecSyllabusNode.upsert({
      where: {
        revisionId_nodeCode: {
          revisionId: revision.id,
          nodeCode: node.nodeCode,
        },
      },
      create: {
        nodeCode: node.nodeCode,
        type: node.type,
        name: node.name,
        summary: node.summary,
        questionCount: node.questionCount,
        position: node.position,
        revisionId: revision.id,
        parentId,
        isPublished: true,
        ...(node.metadata ? { metadata: node.metadata } : {}),
      },
      update: {
        parentId,
        type: node.type,
        name: node.name,
        summary: node.summary,
        questionCount: node.questionCount,
        position: node.position,
        isPublished: true,
        ...(node.metadata ? { metadata: node.metadata } : {}),
      },
      select: { id: true },
    });
    nodeIds.set(node.nodeCode, saved.id);
  }

  const blueprint = await prisma.mecExamBlueprint.upsert({
    where: {
      revisionId_code: {
        revisionId: revision.id,
        code: mecGroupIBlueprintSeed.code,
      },
    },
    create: {
      ...mecGroupIBlueprintSeed,
      revisionId: revision.id,
      isPublished: true,
    },
    update: {
      title: mecGroupIBlueprintSeed.title,
      groupNumber: mecGroupIBlueprintSeed.groupNumber,
      questionCount: mecGroupIBlueprintSeed.questionCount,
      durationSeconds: mecGroupIBlueprintSeed.durationSeconds,
      correctMark: mecGroupIBlueprintSeed.correctMark,
      incorrectMark: mecGroupIBlueprintSeed.incorrectMark,
      unansweredMark: mecGroupIBlueprintSeed.unansweredMark,
      recallPercent: mecGroupIBlueprintSeed.recallPercent,
      understandingPercent: mecGroupIBlueprintSeed.understandingPercent,
      applicationPercent: mecGroupIBlueprintSeed.applicationPercent,
      isPublished: true,
    },
    select: { id: true },
  });

  const allocationNodes = nodes.filter(
    (node) => node.type === 'UNIT' && node.questionCount != null,
  );
  await prisma.$transaction(async (transaction) => {
    await transaction.mecBlueprintAllocation.deleteMany({
      where: { blueprintId: blueprint.id },
    });
    await transaction.mecBlueprintAllocation.createMany({
      data: allocationNodes.map((node) => {
        const syllabusNodeId = nodeIds.get(node.nodeCode);
        if (!syllabusNodeId) {
          throw new Error(`MEC allocation node ${node.nodeCode} is missing.`);
        }
        return {
          blueprintId: blueprint.id,
          syllabusNodeId,
          questionCount: node.questionCount ?? 0,
        };
      }),
    });
  });

  console.log(
    `  ✓ ${nodes.length} Group I syllabus nodes and ${allocationNodes.length} blueprint allocations`,
  );
  await prisma.$disconnect();
}
