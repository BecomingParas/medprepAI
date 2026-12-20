import { GraphQLError } from 'graphql';
import { Prisma } from '@sass-project/database';
import { requireUser, type LearningContext } from '../../learning.resolvers.js';
import {
  calculateMecScore,
  selectMecBlueprintQuestions,
  type MecCognitivePercentages,
} from './mec-blueprint.js';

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
    scoreDecimal?: { toNumber(): number } | null;
    correctCount?: number | null;
    incorrectCount?: number | null;
    unansweredCount?: number | null;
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
      correctMarkSnapshot?: Prisma.Decimal | null;
      incorrectMarkSnapshot?: Prisma.Decimal | null;
      unansweredMarkSnapshot?: Prisma.Decimal | null;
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
  const correctCount =
    examAttempt.correctCount ??
    answers.filter((answer) => answer.isCorrect).length;
  const incorrectCount =
    examAttempt.incorrectCount ??
    answers.filter((answer) => !answer.isCorrect).length;
  const unansweredCount =
    examAttempt.unansweredCount ??
    Math.max(0, examAttempt.totalQuestions - correctCount - incorrectCount);
  if (!examAttempt.submittedAt) {
    throw new GraphQLError('The mock exam has not been submitted.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }

  return {
    attemptId: examAttempt.id,
    score,
    scoreValue: examAttempt.scoreDecimal?.toNumber() ?? score,
    correctCount,
    incorrectCount,
    unansweredCount,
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
    startMecGroupIMockExam: async (
      _parent: unknown,
      _args: Record<string, never>,
      context: LearningContext,
    ) => {
      const user = requireUser(context.user);
      const blueprint = await context.prisma.mecExamBlueprint.findFirst({
        where: {
          code: 'GROUP-I-FULL',
          groupNumber: 1,
          isPublished: true,
          revision: { status: 'PUBLISHED' },
        },
        include: {
          revision: true,
          allocations: {
            include: { syllabusNode: true },
            orderBy: { syllabusNode: { position: 'asc' } },
          },
        },
      });
      if (!blueprint) {
        throw new GraphQLError('The MEC Group I exam blueprint is not available.', {
          extensions: { code: 'NOT_FOUND' },
        });
      }

      const allocationTotal = blueprint.allocations.reduce(
        (total, allocation) => total + allocation.questionCount,
        0,
      );
      if (
        allocationTotal !== blueprint.questionCount ||
        blueprint.recallPercent +
          blueprint.understandingPercent +
          blueprint.applicationPercent !==
          100
      ) {
        throw new GraphQLError('The MEC Group I exam blueprint is invalid.', {
          extensions: { code: 'INTERNAL_SERVER_ERROR' },
        });
      }

      const allocationIds = blueprint.allocations.map(
        ({ syllabusNodeId }) => syllabusNodeId,
      );
      const candidates = await context.prisma.question.findMany({
        where: {
          isArchived: false,
          reviewStatus: 'APPROVED',
          cognitiveLevel: { not: null },
          syllabusLinks: {
            some: {
              isPrimary: true,
              syllabusNodeId: { in: allocationIds },
            },
          },
        },
        select: {
          id: true,
          stem: true,
          options: true,
          correctIndex: true,
          explanation: true,
          cognitiveLevel: true,
          chapterRecord: true,
          syllabusLinks: {
            where: {
              isPrimary: true,
              syllabusNodeId: { in: allocationIds },
            },
            select: { syllabusNodeId: true, syllabusNode: { select: { nodeCode: true } } },
          },
        },
      });

      const eligibleQuestions = candidates.flatMap((question) => {
        const primaryLink = question.syllabusLinks[0];
        const options = answerOptions(question.options);
        const subjectCode = question.chapterRecord.subject
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
        if (
          !primaryLink ||
          !primaryLink.syllabusNode.nodeCode.startsWith(`group-1/${subjectCode}/`) ||
          options.length !== 4 ||
          question.correctIndex < 0 ||
          question.correctIndex > 3 ||
          !question.cognitiveLevel
        ) {
          return [];
        }
        return [
          {
            id: question.id,
            syllabusNodeId: primaryLink.syllabusNodeId,
            cognitiveLevel: question.cognitiveLevel,
          },
        ];
      });

      let selected;
      try {
        selected = selectMecBlueprintQuestions(
          blueprint.allocations.map((allocation) => ({
            syllabusNodeId: allocation.syllabusNodeId,
            questionCount: allocation.questionCount,
          })),
          eligibleQuestions,
          {
            RECALL: blueprint.recallPercent,
            UNDERSTANDING: blueprint.understandingPercent,
            APPLICATION: blueprint.applicationPercent,
          } satisfies MecCognitivePercentages,
        );
      } catch (error) {
        if (error instanceof Error) badInput(error.message);
        throw error;
      }

      const candidateById = new Map(
        candidates.map((question) => [question.id, question]),
      );
      const created = await context.prisma.$transaction(async (transaction) => {
        const exam = await transaction.mockExam.create({
          data: {
            title: blueprint.title,
            description: `${blueprint.revision.revisionLabel} · Group I blueprint`,
            durationSeconds: blueprint.durationSeconds,
            blueprintId: blueprint.id,
            blueprintCodeSnapshot: blueprint.code,
            syllabusRevisionCodeSnapshot: blueprint.revision.code,
            correctMarkSnapshot: blueprint.correctMark,
            incorrectMarkSnapshot: blueprint.incorrectMark,
            unansweredMarkSnapshot: blueprint.unansweredMark,
            recallPercentSnapshot: blueprint.recallPercent,
            understandingPercentSnapshot: blueprint.understandingPercent,
            applicationPercentSnapshot: blueprint.applicationPercent,
            isGenerated: true,
            createdById: user.id,
            questions: {
              create: selected.map((selection, position) => {
                const question = candidateById.get(selection.id);
                const allocation = blueprint.allocations.find(
                  ({ syllabusNodeId }) =>
                    syllabusNodeId === selection.syllabusNodeId,
                );
                if (!question || !allocation) {
                  throw new GraphQLError(
                    'The eligible question bank changed. Start another exam.',
                    { extensions: { code: 'CONFLICT' } },
                  );
                }
                return {
                  questionId: question.id,
                  position,
                  subjectSnapshot: question.chapterRecord.subject,
                  chapterSnapshot: question.chapterRecord.name,
                  stemSnapshot: question.stem,
                  optionsSnapshot: answerOptions(question.options),
                  correctIndex: question.correctIndex,
                  explanationSnapshot: question.explanation,
                  syllabusNodeId: allocation.syllabusNodeId,
                  syllabusNodeCodeSnapshot: allocation.syllabusNode.nodeCode,
                  cognitiveLevelSnapshot: selection.cognitiveLevel,
                };
              }),
            },
          },
          include: { questions: { orderBy: { position: 'asc' } } },
        });
        const attempt = await transaction.mockExamAttempt.create({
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
        blueprintCode: blueprint.code,
        syllabusRevisionCode: blueprint.revision.code,
        correctMark: Number(blueprint.correctMark),
        incorrectMark: Number(blueprint.incorrectMark),
        unansweredMark: Number(blueprint.unansweredMark),
        recallPercent: blueprint.recallPercent,
        understandingPercent: blueprint.understandingPercent,
        applicationPercent: blueprint.applicationPercent,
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
            scoreDecimal: new Prisma.Decimal(0),
            correctCount: 0,
            incorrectCount: 0,
            unansweredCount: examAttempt.totalQuestions,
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
          questionTopicCode: question.syllabusNodeCodeSnapshot,
          questionCognitiveLevel: question.cognitiveLevelSnapshot,
          questionStem: question.stemSnapshot,
        };
      });
      const correctCount = answerRows.filter((answer) => answer.isCorrect).length;
      const incorrectCount = answerRows.length - correctCount;
      const unansweredCount = examAttempt.totalQuestions - answerRows.length;
      const scoreValue = calculateMecScore(
        correctCount,
        incorrectCount,
        unansweredCount,
        {
          correct: Number(examAttempt.exam.correctMarkSnapshot ?? 1),
          incorrect: Number(examAttempt.exam.incorrectMarkSnapshot ?? 0),
          unanswered: Number(examAttempt.exam.unansweredMarkSnapshot ?? 0),
        },
      );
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
          data: {
            score: correctCount,
            scoreDecimal: new Prisma.Decimal(scoreValue.toFixed(2)),
            correctCount,
            incorrectCount,
            unansweredCount,
            submittedAt,
            timeSpentMs,
          },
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
              questionTopicCode: answer.questionTopicCode,
              questionCognitiveLevel: answer.questionCognitiveLevel,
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
