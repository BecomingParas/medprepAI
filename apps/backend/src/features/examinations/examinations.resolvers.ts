import { GraphQLError } from 'graphql';
import { Prisma } from '@sass-project/database';
import { requireUser, type LearningContext } from '../../learning.resolvers.js';

type MockExamAnswerInput = {
  examQuestionId: string;
  selectedIndex: number;
};

function answerOptions(value: Prisma.JsonValue): string[] {
  if (!Array.isArray(value) || !value.every((option) => typeof option === 'string')) {
    throw new GraphQLError('Question answer options are invalid.');
  }
  return value;
}

function badInput(message: string): never {
  throw new GraphQLError(message, {
    extensions: { code: 'BAD_USER_INPUT' },
  });
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

function resultFrom(
  examAttempt: {
    id: string;
    score: number | null;
    totalQuestions: number;
    submittedAt: Date | null;
    timeSpentMs: number | null;
    exam: {
      questions: Array<{
        id: string;
        questionId: string | null;
        correctIndex: number;
        explanationSnapshot: string;
      }>;
    };
  },
  answers: Array<{
    mockExamQuestionId: string | null;
    selectedIndex: number;
    isCorrect: boolean;
  }>,
) {
  const byQuestionId = new Map(
    answers
      .filter(
        (answer): answer is typeof answer & { mockExamQuestionId: string } =>
          answer.mockExamQuestionId !== null,
      )
      .map((answer) => [answer.mockExamQuestionId, answer]),
  );
  const score =
    examAttempt.score ??
    answers.filter((answer) => answer.isCorrect).length;
  if (!examAttempt.submittedAt) {
    throw new GraphQLError('The mock exam has not been submitted.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }

  return {
    attemptId: examAttempt.id,
    score,
    totalQuestions: examAttempt.totalQuestions,
    submittedAt: examAttempt.submittedAt.toISOString(),
    timeSpentMs: examAttempt.timeSpentMs,
    questions: examAttempt.exam.questions.map((question) => {
      const answer = byQuestionId.get(question.id);
      return {
        examQuestionId: question.id,
        questionId: question.questionId,
        selectedIndex: answer?.selectedIndex ?? null,
        isCorrect: answer?.isCorrect ?? null,
        correctIndex: question.correctIndex,
        explanation: question.explanationSnapshot,
      };
    }),
  };
}

export const examinationResolvers = {
  Mutation: {
    startMockExam: async (
      _parent: unknown,
      { questionCount }: { questionCount: number },
      context: LearningContext,
    ) => {
      const user = requireUser(context.user);
      if (![5, 10, 15].includes(questionCount)) {
        badInput('Mock exams must contain 5, 10 or 15 questions.');
      }

      const randomIds = await context.prisma.$queryRaw<Array<{ id: string }>>(
        Prisma.sql`
          SELECT "id"
          FROM "Question"
          WHERE "isArchived" = false
          ORDER BY RANDOM()
          LIMIT ${questionCount}
        `,
      );
      if (randomIds.length !== questionCount) {
        badInput(
          `This mock exam needs ${questionCount} active questions; only ${randomIds.length} are available.`,
        );
      }

      const questionRows = await context.prisma.question.findMany({
        where: {
          id: { in: randomIds.map(({ id }) => id) },
          isArchived: false,
        },
        include: { chapterRecord: true },
      });
      const byId = new Map(questionRows.map((question) => [question.id, question]));
      const questions = randomIds
        .map(({ id }) => byId.get(id))
        .filter(
          (question): question is (typeof questionRows)[number] =>
            question !== undefined,
        );
      if (questions.length !== questionCount) {
        badInput('The available question bank changed. Start another mock exam.');
      }

      const created = await context.prisma.$transaction(async (tx) => {
        const exam = await tx.mockExam.create({
          data: {
            title: `Generated practice mock (${questionCount} questions)`,
            description: 'A randomized, timed practice examination.',
            durationSeconds: questionCount * 60,
            isGenerated: true,
            isPublished: false,
            createdById: user.id,
            questions: {
              create: questions.map((question, position) => ({
                questionId: question.id,
                position,
                subjectSnapshot: question.chapterRecord.subject,
                chapterSnapshot: question.chapterRecord.name,
                stemSnapshot: question.stem,
                optionsSnapshot: answerOptions(question.options),
                correctIndex: question.correctIndex,
                explanationSnapshot: question.explanation,
              })),
            },
          },
          include: { questions: { orderBy: { position: 'asc' } } },
        });
        const attempt = await tx.mockExamAttempt.create({
          data: {
            examId: exam.id,
            userId: user.id,
            totalQuestions: exam.questions.length,
          },
        });
        return { exam, attempt };
      });

      return {
        attemptId: created.attempt.id,
        examId: created.exam.id,
        title: created.exam.title,
        durationSeconds: created.exam.durationSeconds,
        startedAt: created.attempt.startedAt.toISOString(),
        questions: created.exam.questions.map((question) => ({
          id: question.id,
          questionId: question.questionId,
          subject: question.subjectSnapshot,
          chapter: question.chapterSnapshot,
          stem: question.stemSnapshot,
          options: answerOptions(question.optionsSnapshot),
        })),
      };
    },
    submitMockExam: async (
      _parent: unknown,
      {
        attemptId,
        answers,
      }: { attemptId: string; answers: MockExamAnswerInput[] },
      context: LearningContext,
    ) => {
      const user = requireUser(context.user);
      if (!isUuid(attemptId)) badInput('Mock exam attempt identifier is invalid.');
      const examAttempt = await context.prisma.mockExamAttempt.findFirst({
        where: { id: attemptId, userId: user.id },
        include: {
          exam: {
            include: { questions: { orderBy: { position: 'asc' } } },
          },
        },
      });
      if (!examAttempt) {
        throw new GraphQLError('Mock exam attempt not found.', {
          extensions: { code: 'NOT_FOUND' },
        });
      }

      const storedAnswers = () =>
        context.prisma.attempt.findMany({
          where: { mockExamAttemptId: examAttempt.id },
          select: { mockExamQuestionId: true, selectedIndex: true, isCorrect: true },
        });
      if (examAttempt.submittedAt) {
        return resultFrom(examAttempt, await storedAnswers());
      }

      const submittedAt = new Date();
      const deadline =
        examAttempt.startedAt.getTime() +
        examAttempt.exam.durationSeconds * 1000;
      if (submittedAt.getTime() > deadline + 5_000) {
        const finalized = await context.prisma.mockExamAttempt.updateMany({
          where: { id: examAttempt.id, userId: user.id, submittedAt: null },
          data: {
            score: 0,
            submittedAt,
            timeSpentMs: examAttempt.exam.durationSeconds * 1000,
          },
        });
        if (finalized.count !== 1) {
          const current = await context.prisma.mockExamAttempt.findUniqueOrThrow({
            where: { id: examAttempt.id },
            include: {
              exam: {
                include: { questions: { orderBy: { position: 'asc' } } },
              },
            },
          });
          if (current.submittedAt) {
            return resultFrom(current, await storedAnswers());
          }
          throw new GraphQLError('The mock exam attempt changed; try again.', {
            extensions: { code: 'CONFLICT' },
          });
        }
        const expiredAttempt =
          await context.prisma.mockExamAttempt.findUniqueOrThrow({
            where: { id: examAttempt.id },
            include: {
              exam: {
                include: { questions: { orderBy: { position: 'asc' } } },
              },
            },
          });
        return resultFrom(expiredAttempt, []);
      }

      const examQuestions = new Map(
        examAttempt.exam.questions.map((question) => [question.id, question]),
      );
      const seen = new Set<string>();
      const answerRows = answers.map((answer) => {
        if (!isUuid(answer.examQuestionId)) {
          badInput('Each submitted answer must include a valid exam question identifier.');
        }
        const question = examQuestions.get(answer.examQuestionId);
        if (!question || seen.has(answer.examQuestionId)) {
          badInput('Each submitted answer must match one unique exam question.');
        }
        seen.add(answer.examQuestionId);
        const options = answerOptions(question.optionsSnapshot);
        if (
          !Number.isInteger(answer.selectedIndex) ||
          answer.selectedIndex < 0 ||
          answer.selectedIndex >= options.length
        ) {
          badInput('Choose a valid option for every submitted answer.');
        }
        return {
          mockExamQuestionId: question.id,
          questionId: question.questionId,
          selectedIndex: answer.selectedIndex,
          isCorrect: answer.selectedIndex === question.correctIndex,
          questionSubject: question.subjectSnapshot,
          questionChapter: question.chapterSnapshot,
          questionStem: question.stemSnapshot,
        };
      });
      const score = answerRows.filter((answer) => answer.isCorrect).length;
      const elapsed = Math.max(
        0,
        submittedAt.getTime() - examAttempt.startedAt.getTime(),
      );
      const timeSpentMs = Math.min(
        elapsed,
        examAttempt.exam.durationSeconds * 1000,
      );
      const activeSession = await context.prisma.studySession.findFirst({
        where: { userId: user.id, endedAt: null },
        orderBy: { lastActivityAt: 'desc' },
        select: { id: true },
      });

      await context.prisma.$transaction(async (tx) => {
        const updated = await tx.mockExamAttempt.updateMany({
          where: { id: examAttempt.id, userId: user.id, submittedAt: null },
          data: { score, submittedAt, timeSpentMs },
        });
        if (updated.count !== 1) {
          throw new GraphQLError('This mock exam has already been submitted.', {
            extensions: { code: 'CONFLICT' },
          });
        }
        if (answerRows.length) {
          await tx.attempt.createMany({
            data: answerRows.map((answer) => ({
              userId: user.id,
              questionId: answer.questionId,
              mockExamQuestionId: answer.mockExamQuestionId,
              mockExamAttemptId: examAttempt.id,
              selectedIndex: answer.selectedIndex,
              isCorrect: answer.isCorrect,
              source: 'MOCK_EXAM',
              questionSubject: answer.questionSubject,
              questionChapter: answer.questionChapter,
              questionStem: answer.questionStem,
              studySessionId: activeSession?.id,
            })),
          });
        }
      });

      const updatedAttempt = await context.prisma.mockExamAttempt.findUniqueOrThrow({
        where: { id: examAttempt.id },
        include: {
          exam: {
            include: { questions: { orderBy: { position: 'asc' } } },
          },
        },
      });
      return resultFrom(updatedAttempt, await storedAnswers());
    },
  },
};
