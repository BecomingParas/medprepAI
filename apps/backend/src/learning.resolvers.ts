import { GraphQLError } from 'graphql';
import { prisma, type Prisma, type PrismaClient } from '@sass-project/database';
import { hasPermission, PERMISSIONS } from '@sass-project/shared';

export type LearningUser = {
  id: string;
  role?: string | null;
};

export type LearningContext = {
  prisma: PrismaClient;
  user: LearningUser | null;
};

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
  subjects: EntranceSyllabusSubjectInput[];
  position: number;
  isPublished: boolean;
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
  if (!hasPermission(authenticatedUser.role, PERMISSIONS.manageContent)) {
    throw new GraphQLError('Admin access required.', {
      extensions: { code: 'FORBIDDEN' },
    });
  }
  return authenticatedUser;
}

function validateQuestion(input: QuestionInput): void {
  if (!['Physics', 'Chemistry', 'Biology'].includes(input.subject)) {
    throw new GraphQLError('Subject must be Physics, Chemistry or Biology.', {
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
}

function questionData(
  input: QuestionInput,
  chapterId: string,
): Prisma.QuestionUncheckedUpdateInput {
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
  };
}

function validateChapter(input: ChapterInput): void {
  if (
    !['Physics', 'Chemistry', 'Biology'].includes(input.subject) ||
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
    throw new GraphQLError('Program slug must contain letters, numbers and hyphens only.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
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
    !input.programs.trim()
  ) {
    throw new GraphQLError(
      'Provide a group number from 1 to 20, a title and program mapping.',
      { extensions: { code: 'BAD_USER_INPUT' } },
    );
  }
  if (!Number.isInteger(input.position) || input.position < 0) {
    throw new GraphQLError('Syllabus position must be a non-negative integer.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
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
    learningData: async (
      _parent: unknown,
      _args: Record<string, never>,
      { prisma, user }: LearningContext,
    ) => {
      const isAdmin = hasPermission(user?.role, PERMISSIONS.manageContent);
      const [questions, attempts, bookmarks, chapters, preference] = await Promise.all([
        prisma.question.findMany({
          where: isAdmin ? {} : { isArchived: false },
          include: { chapterRecord: true },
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
      const chapter = await prisma.chapter.upsert({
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
      const data = questionData(input, chapter.id);
      if (input.id) {
        await prisma.question.update({ where: { id: input.id }, data });
      } else {
        await prisma.question.create({ data });
      }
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
      hasPermission(context.user?.role, PERMISSIONS.manageContent)
        ? question.correctIndex
        : null,
    explanation: (
      question: { explanation: string },
      _args: unknown,
      context: LearningContext,
    ) =>
      hasPermission(context.user?.role, PERMISSIONS.manageContent)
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
    visual_prompt: (question: { visualPrompt: string }) =>
      question.visualPrompt,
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
