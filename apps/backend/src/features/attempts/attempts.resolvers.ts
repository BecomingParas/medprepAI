import { GraphQLError } from 'graphql';
import { requireUser, type LearningContext } from '../../learning.resolvers.js';

type AnswerInput = {
  questionId: string;
  selectedIndex: number;
  timeSpentMs?: number | null;
};

function validateAnswer(selectedIndex: number, timeSpentMs?: number | null) {
  if (!Number.isInteger(selectedIndex) || selectedIndex < 0 || selectedIndex > 3) {
    throw new GraphQLError('Choose one of the four answer options.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
  if (
    timeSpentMs != null &&
    (!Number.isInteger(timeSpentMs) || timeSpentMs < 0 || timeSpentMs > 3600000)
  ) {
    throw new GraphQLError('Time spent must be between 0 and 60 minutes.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
}

function badInput(message: string): never {
  throw new GraphQLError(message, {
    extensions: { code: 'BAD_USER_INPUT' },
  });
}

async function recordAttempt(
  context: LearningContext,
  input: AnswerInput,
) {
  const user = requireUser(context.user);
  validateAnswer(input.selectedIndex, input.timeSpentMs);
  const question = await context.prisma.question.findUnique({
    where: { id: input.questionId },
    include: {
      chapterRecord: true,
      syllabusLinks: {
        where: { isPrimary: true },
        include: { syllabusNode: true },
      },
    },
  });
  if (!question || question.isArchived) {
    throw new GraphQLError('This question is no longer available.', {
      extensions: { code: 'NOT_FOUND' },
    });
  }
  const activeSession = await context.prisma.studySession.findFirst({
    where: { userId: user.id, endedAt: null },
    orderBy: { lastActivityAt: 'desc' },
    select: { id: true },
  });
  const isCorrect = input.selectedIndex === question.correctIndex;
  await context.prisma.attempt.create({
    data: {
      userId: user.id,
      questionId: question.id,
      selectedIndex: input.selectedIndex,
      isCorrect,
      source: 'PRACTICE',
      timeSpentMs: input.timeSpentMs ?? null,
      questionSubject: question.chapterRecord.subject,
      questionChapter: question.chapterRecord.name,
      questionTopicCode:
        question.syllabusLinks[0]?.syllabusNode.nodeCode ?? null,
      questionCognitiveLevel: question.cognitiveLevel,
      questionStem: question.stem,
      studySessionId: activeSession?.id,
    },
  });

  return {
    is_correct: isCorrect,
    correct_index: question.correctIndex,
    explanation: question.explanation,
  };
}

export const attemptsResolvers = {
  Query: {
    attemptHistory: async (
      _parent: unknown,
      { limit, offset }: { limit: number; offset: number },
      context: LearningContext,
    ) => {
      const user = requireUser(context.user);
      if (
        !Number.isInteger(limit) ||
        limit < 1 ||
        limit > 100 ||
        !Number.isInteger(offset) ||
        offset < 0 ||
        offset > 100_000
      ) {
        badInput('Attempt history pagination is invalid.');
      }
      const rows = await context.prisma.attempt.findMany({
        where: { userId: user.id },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: offset,
        take: limit + 1,
        include: { question: { include: { chapterRecord: true } } },
      });
      return {
        attempts: rows.slice(0, limit),
        hasMore: rows.length > limit,
      };
    },
    questionFeedback: async (
      _parent: unknown,
      { questionId }: { questionId: string },
      context: LearningContext,
    ) => {
      const user = requireUser(context.user);
      const attempt = await context.prisma.attempt.findFirst({
        where: { userId: user.id, questionId },
        orderBy: { createdAt: 'desc' },
        select: { isCorrect: true },
      });
      if (!attempt) return null;
      const question = await context.prisma.question.findUnique({
        where: { id: questionId },
        select: { correctIndex: true, explanation: true },
      });
      if (!question) return null;
      return {
        is_correct: attempt.isCorrect,
        correct_index: question.correctIndex,
        explanation: question.explanation,
      };
    },
  },
  Mutation: {
    saveAttempt: async (
      _parent: unknown,
      { questionId, selectedIndex }: AnswerInput,
      context: LearningContext,
    ) => {
      await recordAttempt(context, { questionId, selectedIndex });
      return true;
    },
    submitPracticeAnswer: (
      _parent: unknown,
      input: AnswerInput,
      context: LearningContext,
    ) => recordAttempt(context, input),
  },
};
