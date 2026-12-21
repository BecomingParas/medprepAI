import { GraphQLError } from 'graphql';
import { type Prisma, type PrismaClient } from '@sass-project/database';
import { PERMISSIONS } from '@sass-project/shared';
import { curriculumSlug } from '@sass-project/shared/mec-syllabus-data';

export type LearningUser = {
  id: string;
  role?: string | null;
  roleKeys?: readonly string[];
  permissions?: readonly string[];
};

export type LearningContext = {
  prisma: PrismaClient;
  user: LearningUser | null;
};

export function userHasPermission(
  user: LearningUser | null | undefined,
  permission: string,
): boolean {
  return user?.permissions?.includes(permission) ?? false;
}

function topicMetadata(value: Prisma.JsonValue | null, nodeCode: string) {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new GraphQLError(`MEC learning topic metadata is invalid for ${nodeCode}.`);
  }

  const metadata = value;
  const readString = (key: string) => {
    const item = metadata[key];
    if (typeof item !== 'string' || !item.trim()) {
      throw new GraphQLError(
        `MEC learning topic metadata field ${key} is invalid for ${nodeCode}.`,
      );
    }
    return item;
  };
  const readStringArray = (key: string) => {
    const item = metadata[key];
    if (!Array.isArray(item) || !item.every((entry) => typeof entry === 'string')) {
      throw new GraphQLError(
        `MEC learning topic metadata field ${key} is invalid for ${nodeCode}.`,
      );
    }
    return item;
  };

  return {
    id: readString('topicId'),
    slug: readString('slug'),
    chapter: readString('chapter'),
    questionChapterAliases: readStringArray('questionChapterAliases'),
    questionSubject: readString('questionSubject'),
    questionSubjectAliases: readStringArray('questionSubjectAliases'),
  };
}

type QuestionInput = {
  id?: string | null;
  subject: string;
  chapter: string;
  difficulty: string;
  stem: string;
  options: string[];
  correct_index: number;
  explanation: string;
  visual_prompt?: string | null;
  provenance: string;
  source_title?: string | null;
  source_url?: string | null;
  source_year?: number | null;
  source_notes?: string | null;
  source_exam?: string | null;
  source_set?: string | null;
  source_question_number?: string | null;
  source_origin?: string | null;
  cognitive_level?: string | null;
  review_status?: string | null;
  mec_topic_code?: string | null;
};

type ChapterInput = {
  id?: string | null;
  subject: string;
  name: string;
  overview: string;
};
type CatalogProgramInput = {
  id?: string | null;
  name: string;
  slug: string;
  description: string;
  category: string;
  image: string;
  position: number;
  isPublished: boolean;
};
type EntranceSyllabusTopicInput = {
  name: string;
  questions?: number | null;
  coverage: string;
};
type EntranceSyllabusSubjectInput = {
  name: string;
  questions: number;
  color: string;
  topics: EntranceSyllabusTopicInput[];
};
type EntranceSyllabusGroupInput = {
  id?: string | null;
  groupNumber: number;
  title: string;
  programs: string;
  description: string;
  image: string;
  subjects: EntranceSyllabusSubjectInput[];
  position: number;
  isPublished: boolean;
};
type MecLearningSectionInput = {
  id: string;
  title: string;
  definition: string;
  studyNotes: string;
  examFocus: string;
  commonMisconceptions: string;
};

const catalogProgramCategories = [
  'MEDICAL',
  'PARAMEDICAL',
  'APPLIED_SCIENCE_TECHNOLOGY',
] as const;
type CatalogProgramCategory = (typeof catalogProgramCategories)[number];
const syllabusColors = [
  'blue',
  'green',
  'violet',
  'amber',
  'rose',
  'slate',
] as const;
type SyllabusColor = (typeof syllabusColors)[number];
const cognitiveLevels = ['RECALL', 'UNDERSTANDING', 'APPLICATION'] as const;
const questionReviewStatuses = [
  'DRAFT',
  'IN_REVIEW',
  'APPROVED',
  'REJECTED',
] as const;
const questionOrigins = [
  'AUTHOR_CREATED',
  'PAST_PAPER',
  'RECALLED',
  'TEXTBOOK',
  'AI_GENERATED',
] as const;
const mecLearningContentStatuses = ['DRAFT', 'IN_REVIEW', 'PUBLISHED'] as const;
type MecLearningContentStatus = (typeof mecLearningContentStatuses)[number];
const questionBankSubjects = [
  'Physics',
  'Chemistry',
  'Biology',
  'Zoology',
  'Botany',
  'Mental Agility Test (MAT)',
] as const;

function isCatalogProgramCategory(
  value: string,
): value is CatalogProgramCategory {
  return catalogProgramCategories.some((category) => category === value);
}

function isSyllabusColor(value: string): value is SyllabusColor {
  return syllabusColors.some((color) => color === value);
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function requireUser(user: LearningUser | null): LearningUser {
  if (!user) {
    throw new GraphQLError('Sign in to continue.', {
      extensions: { code: 'UNAUTHENTICATED' },
    });
  }
  return user;
}

export function requireAdmin(user: LearningUser | null): LearningUser {
  const authenticatedUser = requireUser(user);
  if (!userHasPermission(authenticatedUser, PERMISSIONS.manageContent)) {
    throw new GraphQLError('Admin access required.', {
      extensions: { code: 'FORBIDDEN' },
    });
  }
  return authenticatedUser;
}

function mecLearningModuleInclude(userId: string | null) {
  return {
    sections: {
      orderBy: [{ position: 'asc' as const }, { title: 'asc' as const }],
      include: {
        objectives: {
          orderBy: [{ position: 'asc' as const }, { code: 'asc' as const }],
          include: {
            questionLinks: {
              where: { question: { isArchived: false } },
              include: {
                question: {
                  include: {
                    chapterRecord: true,
                    syllabusLinks: {
                      where: { isPrimary: true },
                      include: { syllabusNode: true },
                    },
                  },
                },
              },
            },
          },
        },
        resources: {
          orderBy: [{ position: 'asc' as const }, { title: 'asc' as const }],
        },
        comparisonTables: {
          orderBy: [{ position: 'asc' as const }, { title: 'asc' as const }],
          include: {
            rows: {
              orderBy: [{ position: 'asc' as const }, { criterion: 'asc' as const }],
            },
          },
        },
        flashcards: {
          orderBy: [{ position: 'asc' as const }, { id: 'asc' as const }],
        },
        ...(userId
          ? {
              studentStates: {
                where: { userId },
                take: 1,
              },
            }
          : {}),
      },
    },
    resources: {
      where: { sectionId: null },
      orderBy: [{ position: 'asc' as const }, { title: 'asc' as const }],
    },
  } satisfies Prisma.MecLearningModuleInclude;
}

async function findMecLearningModule(
  prisma: PrismaClient,
  unitNodeCode: string,
  userId: string | null,
  includeUnpublished: boolean,
) {
  const unitNode = await prisma.mecSyllabusNode.findFirst({
    where: {
      nodeCode: unitNodeCode,
      type: 'UNIT',
      isPublished: true,
      revision: {
        is: {
          code: 'MEC-BL-2026-04-28-THIRD',
          status: 'PUBLISHED',
        },
      },
    },
    select: { id: true },
  });
  if (!unitNode) return null;

  return prisma.mecLearningModule.findFirst({
    where: {
      unitNodeId: unitNode.id,
      ...(includeUnpublished
        ? {}
        : { status: { in: ['IN_REVIEW', 'PUBLISHED'] as const } }),
    },
    include: mecLearningModuleInclude(userId),
  });
}

function validateQuestion(input: QuestionInput): void {
  if (!questionBankSubjects.includes(input.subject as (typeof questionBankSubjects)[number])) {
    throw new GraphQLError('Choose a supported entrance-exam subject.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
  if (!['easy', 'medium', 'hard'].includes(input.difficulty)) {
    throw new GraphQLError('Difficulty must be easy, medium or hard.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
  if (!input.chapter.trim() || !input.stem.trim()) {
    throw new GraphQLError('Question text and chapter are required.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
  if (
    input.options.length !== 4 ||
    input.options.some((option) => !option.trim())
  ) {
    throw new GraphQLError('Four answer options are required.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
  if (
    !Number.isInteger(input.correct_index) ||
    input.correct_index < 0 ||
    input.correct_index > 3
  ) {
    throw new GraphQLError('Choose which option is correct.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
  if (!input.explanation.trim()) {
    throw new GraphQLError('An explanation is required.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
  if (!['sample', 'verified'].includes(input.provenance)) {
    throw new GraphQLError('Question provenance is invalid.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
  if (input.provenance === 'verified' && !input.source_title?.trim()) {
    throw new GraphQLError('A verified question needs its source title.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
  if (
    input.cognitive_level != null &&
    !cognitiveLevels.includes(input.cognitive_level as (typeof cognitiveLevels)[number])
  ) {
    throw new GraphQLError('Question cognitive level is invalid.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
  if (
    input.review_status != null &&
    !questionReviewStatuses.includes(
      input.review_status as (typeof questionReviewStatuses)[number],
    )
  ) {
    throw new GraphQLError('Question review status is invalid.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
  if (
    input.source_origin != null &&
    !questionOrigins.includes(input.source_origin as (typeof questionOrigins)[number])
  ) {
    throw new GraphQLError('Question source origin is invalid.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
  if (input.source_origin === 'AI_GENERATED' && input.provenance === 'verified') {
    throw new GraphQLError('AI-generated practice cannot be marked as a verified past paper.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
}

function questionData(
  input: QuestionInput,
  chapterId: string,
): Prisma.QuestionUncheckedCreateInput {
  return {
    chapterId,
    difficulty: input.difficulty,
    stem: input.stem.trim(),
    options: input.options,
    correctIndex: input.correct_index,
    explanation: input.explanation.trim(),
    visualPrompt: input.visual_prompt?.trim() || input.stem.trim(),
    provenance: input.provenance,
    sourceTitle: input.source_title?.trim() || null,
    sourceUrl: input.source_url?.trim() || null,
    sourceYear: input.source_year ?? null,
    sourceNotes: input.source_notes?.trim() || null,
    sourceExam: input.source_exam?.trim() || null,
    sourceSet: input.source_set?.trim() || null,
    sourceQuestionNumber: input.source_question_number?.trim() || null,
    sourceOrigin:
      (input.source_origin as (typeof questionOrigins)[number] | undefined) ?? null,
    cognitiveLevel:
      (input.cognitive_level as (typeof cognitiveLevels)[number] | undefined) ?? null,
    reviewStatus:
      (input.review_status as (typeof questionReviewStatuses)[number] | undefined) ??
      'DRAFT',
  };
}

function validateChapter(input: ChapterInput): void {
  if (
    !questionBankSubjects.includes(input.subject as (typeof questionBankSubjects)[number]) ||
    !input.name.trim()
  ) {
    throw new GraphQLError('A valid subject and chapter name are required.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
}

function validateCatalogProgram(
  input: CatalogProgramInput,
): CatalogProgramCategory {
  if (
    !input.name.trim() ||
    input.name.trim().length > 160 ||
    !input.description.trim()
  ) {
    throw new GraphQLError('Program name and description are required.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
  if (!isCatalogProgramCategory(input.category)) {
    throw new GraphQLError('Choose a valid program category.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
  if (
    input.slug.trim().length > 180 ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(input.slug.trim())
  ) {
    throw new GraphQLError(
      'Program slug must contain letters, numbers and hyphens only.',
      {
        extensions: { code: 'BAD_USER_INPUT' },
      },
    );
  }
  if (!isHttpUrl(input.image.trim())) {
    throw new GraphQLError('Program image must use an http or https URL.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
  if (!Number.isInteger(input.position) || input.position < 0) {
    throw new GraphQLError('Program position must be a non-negative integer.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
  return input.category;
}

function validateEntranceSyllabusGroup(
  input: EntranceSyllabusGroupInput,
): void {
  if (
    !Number.isInteger(input.groupNumber) ||
    input.groupNumber < 1 ||
    input.groupNumber > 20 ||
    !input.title.trim() ||
    !input.programs.trim() ||
    !input.description.trim() ||
    !input.image.trim()
  ) {
    throw new GraphQLError(
      'Provide a group number, title, program mapping, card description and image.',
      { extensions: { code: 'BAD_USER_INPUT' } },
    );
  }
  if (!Number.isInteger(input.position) || input.position < 0) {
    throw new GraphQLError(
      'Syllabus position must be a non-negative integer.',
      {
        extensions: { code: 'BAD_USER_INPUT' },
      },
    );
  }
  if (input.subjects.length === 0) {
    throw new GraphQLError('Add at least one subject to the syllabus group.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
  const subjectNames = new Set<string>();
  for (const subject of input.subjects) {
    const subjectName = subject.name.trim().toLowerCase();
    if (
      !subject.name.trim() ||
      subjectNames.has(subjectName) ||
      !Number.isInteger(subject.questions) ||
      subject.questions < 0 ||
      !isSyllabusColor(subject.color)
    ) {
      throw new GraphQLError(
        'Each syllabus subject needs a name, valid question count and color.',
        { extensions: { code: 'BAD_USER_INPUT' } },
      );
    }
    subjectNames.add(subjectName);
    if (subject.topics.length === 0) {
      throw new GraphQLError(
        `Add at least one topic to ${subject.name.trim()}.`,
        { extensions: { code: 'BAD_USER_INPUT' } },
      );
    }
    for (const topic of subject.topics) {
      if (
        !topic.name.trim() ||
        !topic.coverage.trim() ||
        (topic.questions != null &&
          (!Number.isInteger(topic.questions) || topic.questions < 0))
      ) {
        throw new GraphQLError(
          `Each topic in ${subject.name.trim()} needs a name and coverage.`,
          { extensions: { code: 'BAD_USER_INPUT' } },
        );
      }
    }
  }
}

function normalizeSyllabusSubjects(
  subjects: EntranceSyllabusSubjectInput[],
): Prisma.InputJsonArray {
  return subjects.map((subject) => ({
    name: subject.name.trim(),
    questions: subject.questions,
    color: subject.color,
    topics: subject.topics.map((topic) => ({
      name: topic.name.trim(),
      questions: topic.questions ?? null,
      coverage: topic.coverage.trim(),
    })),
  }));
}

export const learningResolvers = {
  Query: {
    adminOverview: async (
      _parent: unknown,
      { range }: { range: string },
      { prisma, user }: LearningContext,
    ) => {
      requireAdmin(user);
      const rangeDaysByKey: Record<string, number> = {
        '7d': 7,
        '30d': 30,
        '90d': 90,
      };
      const rangeDays = rangeDaysByKey[range];
      if (!rangeDays) {
        throw new GraphQLError('Range must be 7d, 30d, or 90d.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }

      const activeSince = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const registrationStart = new Date();
      registrationStart.setUTCHours(0, 0, 0, 0);
      registrationStart.setUTCDate(
        registrationStart.getUTCDate() - (rangeDays - 1),
      );
      const [
        totalStudents,
        activeStudents,
        totalTeachers,
        totalCourses,
        publishedCourses,
        totalQuestions,
        totalExams,
        publishedExams,
        totalEnrollments,
        revenue,
        registrationRows,
      ] = await Promise.all([
        prisma.user.count({ where: { role: 'student' } }),
        prisma.user.count({
          where: {
            role: 'student',
            studySessions: { some: { lastActivityAt: { gte: activeSince } } },
          },
        }),
        prisma.user.count({ where: { role: 'teacher' } }),
        prisma.course.count(),
        prisma.course.count({ where: { status: 'PUBLISHED' } }),
        prisma.question.count({ where: { isArchived: false } }),
        prisma.mockExam.count(),
        prisma.mockExam.count({ where: { isPublished: true } }),
        prisma.enrollment.count(),
        prisma.payment.aggregate({
          where: { status: 'COMPLETED' },
          _sum: { amount: true },
        }),
        prisma.$queryRaw<{ date: string; registrations: number }[]>`
          SELECT
            to_char(
              date_trunc('day', "createdAt" AT TIME ZONE 'UTC'),
              'YYYY-MM-DD'
            ) AS date,
            COUNT(*)::int AS registrations
          FROM "User"
          WHERE "role" = 'student'
            AND "createdAt" >= ${registrationStart}
          GROUP BY 1
          ORDER BY 1
        `,
      ]);

      const registrationsByDate = new Map(
        registrationRows.map(({ date, registrations }) => [
          date,
          registrations,
        ]),
      );
      const studentRegistrations = Array.from(
        { length: rangeDays },
        (_, index) => {
          const date = new Date(registrationStart);
          date.setUTCDate(date.getUTCDate() + index);
          const key = date.toISOString().slice(0, 10);
          return {
            date: key,
            registrations: registrationsByDate.get(key) ?? 0,
          };
        },
      );

      return {
        totalStudents,
        activeStudents,
        totalTeachers,
        totalCourses,
        publishedCourses,
        totalQuestions,
        totalExams,
        publishedExams,
        totalEnrollments,
        totalRevenue: Number(revenue._sum.amount ?? 0),
        studentRegistrations,
      };
    },
    adminUsers: async (
      _parent: unknown,
      {
        role,
        search,
        limit,
        offset,
      }: { role: string; search?: string | null; limit: number; offset: number },
      { prisma, user }: LearningContext,
    ) => {
      const authenticatedUser = requireUser(user);
      if (!userHasPermission(authenticatedUser, PERMISSIONS.manageUsers)) {
        throw new GraphQLError('User management access required.', {
          extensions: { code: 'FORBIDDEN' },
        });
      }
      if (role !== 'student' && role !== 'teacher') {
        throw new GraphQLError('Role must be student or teacher.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }
      if (
        !Number.isInteger(limit) ||
        limit < 1 ||
        limit > 100 ||
        !Number.isInteger(offset) ||
        offset < 0
      ) {
        throw new GraphQLError('Pagination values are invalid.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }

      const query = search?.trim();
      const userRole: 'student' | 'teacher' =
        role === 'student' ? 'student' : 'teacher';
      const where: Prisma.UserWhereInput = {
        role: userRole,
        ...(query
          ? {
              OR: [
                { name: { contains: query, mode: 'insensitive' as const } },
                { email: { contains: query, mode: 'insensitive' as const } },
              ],
            }
          : {}),
      };
      const [users, total] = await Promise.all([
        prisma.user.findMany({
          where,
          orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
          skip: offset,
          take: limit,
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true,
          },
        }),
        prisma.user.count({ where }),
      ]);
      const userIds = users.map(({ id }) => id);
      const [courseCounts, enrollmentCounts, attemptCounts] = userIds.length
        ? await Promise.all([
            prisma.course.groupBy({
              by: ['instructorId'],
              where: { instructorId: { in: userIds } },
              _count: { _all: true },
            }),
            prisma.enrollment.groupBy({
              by: ['userId'],
              where: { userId: { in: userIds } },
              _count: { _all: true },
            }),
            prisma.attempt.groupBy({
              by: ['userId'],
              where: { userId: { in: userIds } },
              _count: { _all: true },
            }),
          ])
        : [[], [], []];
      const courseCountByUser = new Map(
        courseCounts.map(({ instructorId, _count }) => [
          instructorId,
          _count._all,
        ]),
      );
      const enrollmentCountByUser = new Map(
        enrollmentCounts.map(({ userId, _count }) => [userId, _count._all]),
      );
      const attemptCountByUser = new Map(
        attemptCounts.map(({ userId, _count }) => [userId, _count._all]),
      );

      return {
        users: users.map((record) => ({
          ...record,
          courseCount: courseCountByUser.get(record.id) ?? 0,
          enrollmentCount: enrollmentCountByUser.get(record.id) ?? 0,
          attemptCount: attemptCountByUser.get(record.id) ?? 0,
        })),
        total,
      };
    },
    learningData: async (
      _parent: unknown,
      _args: Record<string, never>,
      { prisma, user }: LearningContext,
    ) => {
      const permissions = user?.permissions ?? [];
      const isAdmin = userHasPermission(user, PERMISSIONS.manageContent);
      const canManageUsers = userHasPermission(user, PERMISSIONS.manageUsers);
      const [questions, attempts, bookmarks, chapters, preference] =
        await Promise.all([
          prisma.question.findMany({
            where: isAdmin ? {} : { isArchived: false },
            include: {
              chapterRecord: true,
              syllabusLinks: {
                where: { isPrimary: true },
                include: { syllabusNode: true },
              },
            },
            orderBy: { createdAt: 'asc' },
            take: 1000,
          }),
          user
            ? prisma.attempt.findMany({
                where: { userId: user.id },
                orderBy: { createdAt: 'desc' },
                take: 101,
                include: { question: { include: { chapterRecord: true } } },
              })
            : Promise.resolve([]),
          user
            ? prisma.bookmark.findMany({
                where: { userId: user.id },
                select: { questionId: true },
              })
            : Promise.resolve([]),
          prisma.chapter.findMany({
            orderBy: [{ subject: 'asc' }, { name: 'asc' }],
          }),
          user
            ? prisma.learningPreference.findUnique({
                where: { userId: user.id },
                select: { dailyQuestionGoal: true },
              })
            : Promise.resolve(null),
        ]);

      return {
        questions,
        attempts: (attempts ?? []).slice(0, 100),
        attemptsTruncated: (attempts ?? []).length > 100,
        bookmarks: bookmarks.map(({ questionId }) => ({
          question_id: questionId,
        })),
        chapters,
        isAdmin,
        canManageUsers,
        roleKeys: user?.roleKeys ?? [],
        permissions,
        dailyQuestionGoal: preference?.dailyQuestionGoal ?? 20,
      };
    },
    catalogPrograms: async (
      _parent: unknown,
      _args: Record<string, never>,
      { prisma }: LearningContext,
    ) =>
      prisma.catalogProgram.findMany({
        where: { isPublished: true },
        orderBy: [{ position: 'asc' }, { name: 'asc' }],
      }),
    catalogProgram: async (
      _parent: unknown,
      { slug }: { slug: string },
      { prisma }: LearningContext,
    ) =>
      prisma.catalogProgram.findFirst({
        where: { slug, isPublished: true },
      }),
    adminCatalogPrograms: async (
      _parent: unknown,
      _args: Record<string, never>,
      { prisma, user }: LearningContext,
    ) => {
      requireAdmin(user);
      return prisma.catalogProgram.findMany({
        orderBy: [{ position: 'asc' }, { name: 'asc' }],
      });
    },
    entranceSyllabusGroups: async (
      _parent: unknown,
      _args: Record<string, never>,
      { prisma }: LearningContext,
    ) =>
      prisma.entranceSyllabusGroup.findMany({
        where: { isPublished: true },
        orderBy: [{ position: 'asc' }, { groupNumber: 'asc' }],
      }),
    adminEntranceSyllabusGroups: async (
      _parent: unknown,
      _args: Record<string, never>,
      { prisma, user }: LearningContext,
    ) => {
      requireAdmin(user);
      return prisma.entranceSyllabusGroup.findMany({
        orderBy: [{ position: 'asc' }, { groupNumber: 'asc' }],
      });
    },
    mecGroupISyllabus: async (
      _parent: unknown,
      _args: Record<string, never>,
      { prisma }: LearningContext,
    ) => {
      const revision = await prisma.mecSyllabusRevision.findFirst({
        where: {
          code: 'MEC-BL-2026-04-28-THIRD',
          status: 'PUBLISHED',
        },
        include: {
          nodes: {
            where: {
              isPublished: true,
              type: { in: ['GROUP', 'SUBJECT', 'UNIT'] },
            },
            include: { parent: { select: { nodeCode: true } } },
            orderBy: [{ position: 'asc' }, { nodeCode: 'asc' }],
          },
          blueprints: {
            where: { isPublished: true },
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
      });
      const blueprint = revision?.blueprints[0];
      if (!revision || !blueprint) return null;
      return {
        revisionCode: revision.code,
        authority: revision.authority,
        title: revision.title,
        revisionLabel: revision.revisionLabel,
        effectiveDate: revision.effectiveDate.toISOString().slice(0, 10),
        questionCount: blueprint.questionCount,
        durationSeconds: blueprint.durationSeconds,
        correctMark: Number(blueprint.correctMark),
        incorrectMark: Number(blueprint.incorrectMark),
        unansweredMark: Number(blueprint.unansweredMark),
        recallPercent: blueprint.recallPercent,
        understandingPercent: blueprint.understandingPercent,
        applicationPercent: blueprint.applicationPercent,
        nodes: revision.nodes.map((node) => ({
          nodeCode: node.nodeCode,
          type: node.type,
          name: node.name,
          summary: node.summary,
          questionCount: node.questionCount,
          parentCode: node.parent?.nodeCode ?? null,
          position: node.position,
        })),
      };
    },
    mecLearningSyllabus: async (
      _parent: unknown,
      _args: Record<string, never>,
      { prisma }: LearningContext,
    ) => {
      const revision = await prisma.mecSyllabusRevision.findFirst({
        where: {
          code: 'MEC-BL-2026-04-28-THIRD',
          status: 'PUBLISHED',
        },
        include: {
          nodes: {
            where: { isPublished: true },
            orderBy: [{ position: 'asc' }, { nodeCode: 'asc' }],
          },
        },
      });
      if (!revision) return [];

      const childrenByParent = new Map<string, typeof revision.nodes>();
      for (const node of revision.nodes) {
        if (!node.parentId) continue;
        const children = childrenByParent.get(node.parentId) ?? [];
        children.push(node);
        childrenByParent.set(node.parentId, children);
      }

      return revision.nodes
        .filter((node) => node.type === 'SUBJECT' && node.parentId)
        .map((subject) => {
          const subjectSlug = curriculumSlug(subject.name);
          const sections = (childrenByParent.get(subject.id) ?? [])
            .filter((node) => node.type === 'UNIT')
            .map((unit) => {
              const unitSlug = curriculumSlug(unit.name);
              const topics = (childrenByParent.get(unit.id) ?? [])
                .filter((node) => node.type === 'TOPIC')
                .map((node) => {
                  const metadata = topicMetadata(node.metadata, node.nodeCode);
                  return {
                    ...metadata,
                    name: node.name,
                    description: node.summary,
                    subject: subject.name,
                    subjectSlug,
                    unitSlug,
                  };
                });
              return {
                id: `${subjectSlug}/${unitSlug}`,
                slug: unitSlug,
                name: unit.name,
                questions: unit.questionCount,
                coverage: unit.summary,
                topics,
              };
            });

          if (subject.questionCount === null) {
            throw new GraphQLError(
              `MEC syllabus subject ${subject.name} has no question allocation.`,
            );
          }
          return {
            id: subject.name,
            slug: subjectSlug,
            name: subject.name,
            questions: subject.questionCount,
            sections,
          };
        });
    },
    mecLearningModule: async (
      _parent: unknown,
      { unitNodeCode }: { unitNodeCode: string },
      { prisma, user }: LearningContext,
    ) =>
      findMecLearningModule(
        prisma,
        unitNodeCode.trim(),
        user?.id ?? null,
        false,
      ),
    adminMecLearningModule: async (
      _parent: unknown,
      { unitNodeCode }: { unitNodeCode: string },
      { prisma, user }: LearningContext,
    ) => {
      requireAdmin(user);
      return findMecLearningModule(
        prisma,
        unitNodeCode.trim(),
        user?.id ?? null,
        true,
      );
    },
  },
  Mutation: {
    archiveQuestion: async (
      _parent: unknown,
      { id, archived }: { id: string; archived: boolean },
      { prisma, user }: LearningContext,
    ) => {
      requireAdmin(user);
      await prisma.question.update({
        where: { id },
        data: { isArchived: archived },
      });
      return true;
    },
    setBookmark: async (
      _parent: unknown,
      { questionId, saved }: { questionId: string; saved: boolean },
      { prisma, user }: LearningContext,
    ) => {
      const currentUser = requireUser(user);
      if (saved) {
        await prisma.bookmark.upsert({
          where: { userId_questionId: { userId: currentUser.id, questionId } },
          create: { userId: currentUser.id, questionId },
          update: {},
        });
      } else {
        await prisma.bookmark.deleteMany({
          where: { userId: currentUser.id, questionId },
        });
      }
      return true;
    },
    saveQuestion: async (
      _parent: unknown,
      { input }: { input: QuestionInput },
      { prisma, user }: LearningContext,
    ) => {
      requireAdmin(user);
      validateQuestion(input);
      const chapterName = input.chapter.trim();
      await prisma.$transaction(async (transaction) => {
        const chapter = await transaction.chapter.upsert({
          where: {
            subject_name: { subject: input.subject, name: chapterName },
          },
          create: {
            subject: input.subject,
            name: chapterName,
            overview: '',
          },
          update: {},
          select: { id: true },
        });
        let questionId: string;
        const data = questionData(input, chapter.id);
        if (input.id) {
          const updated = await transaction.question.update({
            where: { id: input.id },
            data,
            select: { id: true },
          });
          questionId = updated.id;
        } else {
          const created = await transaction.question.create({
            data,
            select: { id: true },
          });
          questionId = created.id;
        }

        await transaction.questionSyllabusNode.deleteMany({
          where: { questionId },
        });
        if (input.mec_topic_code?.trim()) {
          const revision = await transaction.mecSyllabusRevision.findUnique({
            where: { code: 'MEC-BL-2026-04-28-THIRD' },
            select: { id: true, status: true },
          });
          if (!revision || revision.status !== 'PUBLISHED') {
            throw new GraphQLError('The MEC Group I syllabus revision is unavailable.', {
              extensions: { code: 'BAD_USER_INPUT' },
            });
          }
          const node = await transaction.mecSyllabusNode.findUnique({
            where: {
              revisionId_nodeCode: {
                revisionId: revision.id,
                nodeCode: input.mec_topic_code.trim(),
              },
            },
            include: { parent: { select: { nodeCode: true } } },
          });
          const subjectCode = input.subject
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');
          if (
            !node ||
            node.type !== 'UNIT' ||
            node.parent?.nodeCode !== `group-1/${subjectCode}`
          ) {
            throw new GraphQLError('Choose a MEC topic under the selected subject.', {
              extensions: { code: 'BAD_USER_INPUT' },
            });
          }
          await transaction.questionSyllabusNode.create({
            data: {
              questionId,
              syllabusNodeId: node.id,
              isPrimary: true,
            },
          });
        }
      });
      return true;
    },
    deleteQuestion: async (
      _parent: unknown,
      { id }: { id: string },
      { prisma, user }: LearningContext,
    ) => {
      requireAdmin(user);
      await prisma.question.delete({ where: { id } });
      return true;
    },
    saveChapter: async (
      _parent: unknown,
      { input }: { input: ChapterInput },
      { prisma, user }: LearningContext,
    ) => {
      requireAdmin(user);
      validateChapter(input);
      const data = {
        subject: input.subject,
        name: input.name.trim(),
        overview: input.overview.trim(),
      };
      if (input.id) {
        await prisma.chapter.update({ where: { id: input.id }, data });
      } else {
        await prisma.chapter.create({ data });
      }
      return true;
    },
    deleteChapter: async (
      _parent: unknown,
      { id }: { id: string },
      { prisma, user }: LearningContext,
    ) => {
      requireAdmin(user);
      const questionCount = await prisma.question.count({
        where: { chapterId: id },
      });
      if (questionCount > 0) {
        throw new GraphQLError(
          'Move or delete the chapter’s questions before deleting this chapter.',
          { extensions: { code: 'BAD_USER_INPUT' } },
        );
      }
      await prisma.chapter.delete({ where: { id } });
      return true;
    },

    saveCatalogProgram: async (
      _parent: unknown,
      { input }: { input: CatalogProgramInput },
      { prisma, user }: LearningContext,
    ) => {
      requireAdmin(user);
      const category = validateCatalogProgram(input);
      const data = {
        name: input.name.trim(),
        slug: input.slug.trim().toLowerCase(),
        description: input.description.trim(),
        category,
        image: input.image.trim(),
        position: input.position,
        isPublished: input.isPublished,
      };
      if (input.id) {
        await prisma.catalogProgram.update({ where: { id: input.id }, data });
      } else {
        await prisma.catalogProgram.create({ data });
      }
      return true;
    },
    deleteCatalogProgram: async (
      _parent: unknown,
      { id }: { id: string },
      { prisma, user }: LearningContext,
    ) => {
      requireAdmin(user);
      await prisma.catalogProgram.delete({ where: { id } });
      return true;
    },
    saveEntranceSyllabusGroup: async (
      _parent: unknown,
      { input }: { input: EntranceSyllabusGroupInput },
      { prisma, user }: LearningContext,
    ) => {
      requireAdmin(user);
      validateEntranceSyllabusGroup(input);
      const data = {
        groupNumber: input.groupNumber,
        title: input.title.trim(),
        programs: input.programs.trim(),
        description: input.description.trim(),
        image: input.image.trim(),
        subjects: normalizeSyllabusSubjects(input.subjects),
        position: input.position,
        isPublished: input.isPublished,
      };
      if (input.id) {
        await prisma.entranceSyllabusGroup.update({
          where: { id: input.id },
          data,
        });
      } else {
        await prisma.entranceSyllabusGroup.create({ data });
      }
      return true;
    },
    deleteEntranceSyllabusGroup: async (
      _parent: unknown,
      { id }: { id: string },
      { prisma, user }: LearningContext,
    ) => {
      requireAdmin(user);
      await prisma.entranceSyllabusGroup.delete({ where: { id } });
      return true;
    },
    saveMecLearningSection: async (
      _parent: unknown,
      { input }: { input: MecLearningSectionInput },
      { prisma, user }: LearningContext,
    ) => {
      requireAdmin(user);
      const title = input.title.trim();
      if (!title || title.length > 220 || !input.definition.trim()) {
        throw new GraphQLError(
          'A title and brief definition are required for each MEC lesson section.',
          { extensions: { code: 'BAD_USER_INPUT' } },
        );
      }
      const fields = [
        input.definition,
        input.studyNotes,
        input.examFocus,
        input.commonMisconceptions,
      ];
      if (fields.some((value) => value.length > 80_000)) {
        throw new GraphQLError('MEC lesson text must be 80,000 characters or fewer.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }
      const section = await prisma.mecLearningSection.findUnique({
        where: { id: input.id },
        select: { id: true },
      });
      if (!section) {
        throw new GraphQLError('MEC lesson section was not found.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }
      await prisma.mecLearningSection.update({
        where: { id: section.id },
        data: {
          title,
          definition: input.definition.trim(),
          studyNotes: input.studyNotes.trim(),
          examFocus: input.examFocus.trim(),
          commonMisconceptions: input.commonMisconceptions.trim(),
        },
      });
      return true;
    },
    setMecLearningModuleStatus: async (
      _parent: unknown,
      {
        unitNodeCode,
        status,
      }: { unitNodeCode: string; status: MecLearningContentStatus },
      { prisma, user }: LearningContext,
    ) => {
      requireAdmin(user);
      if (!mecLearningContentStatuses.includes(status)) {
        throw new GraphQLError('MEC module status is invalid.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }
      const module = await findMecLearningModule(
        prisma,
        unitNodeCode.trim(),
        user?.id ?? null,
        true,
      );
      if (!module) {
        throw new GraphQLError('MEC learning module was not found.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }
      await prisma.mecLearningModule.update({
        where: { id: module.id },
        data: { status },
      });
      return true;
    },
    setMecLearningSectionState: async (
      _parent: unknown,
      {
        sectionId,
        isBookmarked,
        isCompleted,
        note,
      }: {
        sectionId: string;
        isBookmarked?: boolean | null;
        isCompleted?: boolean | null;
        note?: string | null;
      },
      { prisma, user }: LearningContext,
    ) => {
      const currentUser = requireUser(user);
      if (
        isBookmarked == null &&
        isCompleted == null &&
        note === undefined
      ) {
        throw new GraphQLError('Choose a MEC lesson detail to update.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }
      if (note != null && note.length > 20_000) {
        throw new GraphQLError('Personal notes must be 20,000 characters or fewer.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }
      const section = await prisma.mecLearningSection.findFirst({
        where: {
          id: sectionId,
          module: { status: 'PUBLISHED' },
        },
        select: { id: true },
      });
      if (!section) {
        throw new GraphQLError('Published MEC lesson section was not found.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }

      const now = new Date();
      return prisma.mecLearningSectionState.upsert({
        where: {
          userId_sectionId: { userId: currentUser.id, sectionId: section.id },
        },
        create: {
          userId: currentUser.id,
          sectionId: section.id,
          isBookmarked: isBookmarked ?? false,
          isCompleted: isCompleted ?? false,
          completedAt: isCompleted ? now : null,
          note: note === undefined ? null : note?.trim() || null,
          lastAccessedAt: now,
        },
        update: {
          ...(isBookmarked != null ? { isBookmarked } : {}),
          ...(isCompleted != null
            ? {
                isCompleted,
                completedAt: isCompleted ? now : null,
              }
            : {}),
          ...(note !== undefined ? { note: note?.trim() || null } : {}),
          lastAccessedAt: now,
        },
      });
    },
  },
  LearningQuestion: {
    subject: (question: { chapterRecord: { subject: string } }) =>
      question.chapterRecord.subject,
    chapter: (question: { chapterRecord: { name: string } }) =>
      question.chapterRecord.name,
    options: (question: { options: Prisma.JsonValue }) => {
      if (
        !Array.isArray(question.options) ||
        !question.options.every((option) => typeof option === 'string')
      ) {
        throw new GraphQLError('Question answer options are invalid.');
      }
      return question.options;
    },
    correct_index: (
      question: { correctIndex: number },
      _args: unknown,
      context: LearningContext,
    ) =>
      userHasPermission(context.user, PERMISSIONS.manageContent)
        ? question.correctIndex
        : null,
    explanation: (
      question: { explanation: string },
      _args: unknown,
      context: LearningContext,
    ) =>
      userHasPermission(context.user, PERMISSIONS.manageContent)
        ? question.explanation
        : null,
    is_archived: (question: { isArchived: boolean }) => question.isArchived,
    image_url: (question: { imageUrl: string | null }) => question.imageUrl,
    source_title: (question: { sourceTitle: string | null }) =>
      question.sourceTitle,
    source_url: (question: { sourceUrl: string | null }) => question.sourceUrl,
    source_year: (question: { sourceYear: number | null }) =>
      question.sourceYear,
    source_notes: (question: { sourceNotes: string | null }) =>
      question.sourceNotes,
    source_exam: (question: { sourceExam: string | null }) => question.sourceExam,
    source_set: (question: { sourceSet: string | null }) => question.sourceSet,
    source_question_number: (question: { sourceQuestionNumber: string | null }) =>
      question.sourceQuestionNumber,
    source_origin: (question: { sourceOrigin: string | null }) =>
      question.sourceOrigin,
    cognitive_level: (question: { cognitiveLevel: string | null }) =>
      question.cognitiveLevel,
    review_status: (question: { reviewStatus: string }) =>
      question.reviewStatus,
    mec_topic_code: (
      question: {
        syllabusLinks?: Array<{ isPrimary: boolean; syllabusNode: { nodeCode: string } }>;
      },
    ) =>
      question.syllabusLinks?.find((link) => link.isPrimary)?.syllabusNode.nodeCode ??
      null,
    visual_prompt: (question: { visualPrompt: string }) =>
      question.visualPrompt,
  },
  MecLearningObjective: {
    questions: (
      objective: {
        questionLinks?: Array<{ question: unknown }>;
      },
    ) => objective.questionLinks?.map(({ question }) => question) ?? [],
  },
  MecLearningSection: {
    state: (
      section: {
        studentStates?: Array<{
          isBookmarked: boolean;
          isCompleted: boolean;
          completedAt: Date | null;
          note: string | null;
          lastAccessedAt: Date;
        }>;
      },
    ) => section.studentStates?.[0] ?? null,
  },
  MecLearningSectionState: {
    completedAt: (state: { completedAt: Date | null }) =>
      state.completedAt?.toISOString() ?? null,
    lastAccessedAt: (state: { lastAccessedAt: Date }) =>
      state.lastAccessedAt.toISOString(),
  },
  LearningAttempt: {
    question_id: (attempt: { questionId: string | null }) => attempt.questionId,
    is_correct: (attempt: { isCorrect: boolean }) => attempt.isCorrect,
    created_at: (attempt: { createdAt: Date }) =>
      attempt.createdAt.toISOString(),
    subject: (attempt: { questionSubject: string | null }) =>
      attempt.questionSubject,
    chapter: (attempt: { questionChapter: string | null }) =>
      attempt.questionChapter,
    question_stem: (attempt: { questionStem: string | null }) =>
      attempt.questionStem,
  },
};
