import type { LearningContext } from '../../../backend/src/learning.resolvers';
import { examinationResolvers } from '../../../backend/src/features/examinations/examinations.resolvers';

const attemptId = '00000000-0000-4000-8000-000000000101';
const examId = '00000000-0000-4000-8000-000000000102';
const examQuestionId = '00000000-0000-4000-8000-000000000103';
const questionId = '00000000-0000-4000-8000-000000000104';

function createExamHarness(options?: {
  startedAt?: Date;
  durationSeconds?: number;
}) {
  const startedAt = options?.startedAt ?? new Date(Date.now() - 10_000);
  const durationSeconds = options?.durationSeconds ?? 60;
  const questions = [
    {
      id: examQuestionId,
      questionId,
      correctIndex: 1,
      explanationSnapshot: 'The stored answer is B.',
      optionsSnapshot: ['A', 'B', 'C', 'D'],
      subjectSnapshot: 'Physics',
      chapterSnapshot: 'Mechanics',
      stemSnapshot: 'Which option is correct?',
    },
  ];
  let submittedAt: Date | null = null;
  let score: number | null = null;
  let timeSpentMs: number | null = null;
  let storedAnswers: Array<{
    mockExamQuestionId: string | null;
    selectedIndex: number;
    isCorrect: boolean;
  }> = [];

  const attemptRecord = () => ({
    id: attemptId,
    score,
    totalQuestions: questions.length,
    submittedAt,
    timeSpentMs,
    startedAt,
    exam: { id: examId, durationSeconds, questions },
  });

  const transaction = {
    mockExamAttempt: {
      updateMany: jest.fn(
        async (args: {
          where: { submittedAt: null };
          data: {
            score: number;
            submittedAt: Date;
            timeSpentMs: number;
          };
        }) => {
          if (submittedAt) return { count: 0 };
          submittedAt = args.data.submittedAt;
          score = args.data.score;
          timeSpentMs = args.data.timeSpentMs;
          return { count: 1 };
        },
      ),
    },
    attempt: {
      createMany: jest.fn(
        async (args: {
          data: Array<{
            mockExamQuestionId: string;
            selectedIndex: number;
            isCorrect: boolean;
          }>;
        }) => {
          storedAnswers = args.data.map((answer) => ({ ...answer }));
          return { count: args.data.length };
        },
      ),
    },
  };

  const prisma = {
    mockExamAttempt: {
      findFirst: jest.fn(async () => attemptRecord()),
      findUniqueOrThrow: jest.fn(async () => attemptRecord()),
      updateMany: jest.fn(
        async (args: {
          where: { submittedAt: null };
          data: {
            score: number;
            submittedAt: Date;
            timeSpentMs: number;
          };
        }) => {
          if (submittedAt) return { count: 0 };
          submittedAt = args.data.submittedAt;
          score = args.data.score;
          timeSpentMs = args.data.timeSpentMs;
          return { count: 1 };
        },
      ),
    },
    attempt: {
      findMany: jest.fn(async () => storedAnswers),
    },
    studySession: {
      findFirst: jest.fn(async () => null),
    },
    $transaction: jest.fn(
      async (
        callback: (client: typeof transaction) => Promise<unknown>,
      ) => callback(transaction),
    ),
  };
  const context = {
    user: { id: 'student-1' },
    prisma,
  } as unknown as LearningContext;

  return {
    context,
    transaction,
    prisma,
    get score() {
      return score;
    },
    get submittedAt() {
      return submittedAt;
    },
    get storedAnswers() {
      return storedAnswers;
    },
  };
}

const submitMockExam = examinationResolvers.Mutation.submitMockExam;

describe('mock examination integrity', () => {
  it('calculates results from snapshotted correct answers, not client marks', async () => {
    const harness = createExamHarness();

    const result = await submitMockExam(
      null,
      {
        attemptId,
        answers: [{ examQuestionId, selectedIndex: 1 }],
      },
      harness.context,
    );

    expect(result.score).toBe(1);
    expect(result.totalQuestions).toBe(1);
    expect(harness.storedAnswers[0]).toMatchObject({
      mockExamQuestionId: examQuestionId,
      selectedIndex: 1,
      isCorrect: true,
    });
  });

  it('rejects duplicate or invalid answers before finalizing an attempt', async () => {
    const duplicateHarness = createExamHarness();
    await expect(
      submitMockExam(
        null,
        {
          attemptId,
          answers: [
            { examQuestionId, selectedIndex: 1 },
            { examQuestionId, selectedIndex: 0 },
          ],
        },
        duplicateHarness.context,
      ),
    ).rejects.toThrow('Each submitted answer must match one unique exam question.');
    expect(duplicateHarness.transaction.mockExamAttempt.updateMany).not.toHaveBeenCalled();

    const invalidHarness = createExamHarness();
    await expect(
      submitMockExam(
        null,
        {
          attemptId,
          answers: [{ examQuestionId, selectedIndex: 4 }],
        },
        invalidHarness.context,
      ),
    ).rejects.toThrow('Choose a valid option for every submitted answer.');
    expect(invalidHarness.transaction.mockExamAttempt.updateMany).not.toHaveBeenCalled();
  });

  it('finalizes expired attempts at zero without accepting answers', async () => {
    const harness = createExamHarness({
      startedAt: new Date(Date.now() - 10 * 60 * 1000),
      durationSeconds: 60,
    });

    const result = await submitMockExam(
      null,
      {
        attemptId,
        answers: [{ examQuestionId, selectedIndex: 1 }],
      },
      harness.context,
    );

    expect(result.score).toBe(0);
    expect(harness.score).toBe(0);
    expect(harness.storedAnswers).toHaveLength(0);
    expect(harness.transaction.attempt.createMany).not.toHaveBeenCalled();
  });

  it('allows only one concurrent finalization and keeps the result immutable', async () => {
    const harness = createExamHarness();
    const args = {
      attemptId,
      answers: [{ examQuestionId, selectedIndex: 1 }],
    };

    const outcomes = await Promise.allSettled([
      submitMockExam(null, args, harness.context),
      submitMockExam(null, args, harness.context),
    ]);

    expect(outcomes.filter(({ status }) => status === 'fulfilled')).toHaveLength(1);
    expect(outcomes.filter(({ status }) => status === 'rejected')).toHaveLength(1);
    expect(harness.transaction.mockExamAttempt.updateMany).toHaveBeenCalledTimes(2);
    expect(harness.transaction.attempt.createMany).toHaveBeenCalledTimes(1);
    expect(harness.score).toBe(1);
    expect(harness.submittedAt).toBeInstanceOf(Date);
  });

  it('returns the saved result for a repeated submission without changing it', async () => {
    const harness = createExamHarness();
    const args = {
      attemptId,
      answers: [{ examQuestionId, selectedIndex: 1 }],
    };

    await submitMockExam(null, args, harness.context);
    const repeated = await submitMockExam(null, args, harness.context);

    expect(repeated.score).toBe(1);
    expect(harness.transaction.mockExamAttempt.updateMany).toHaveBeenCalledTimes(1);
    expect(harness.transaction.attempt.createMany).toHaveBeenCalledTimes(1);
  });
});
