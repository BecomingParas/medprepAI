import { Prisma, type PrismaClient } from '@sass-project/database';

export type AnalyticsRange = '7d' | '30d' | 'all';

export function rangeStart(range: AnalyticsRange, now = new Date()): Date | undefined {
  if (range === 'all') return undefined;
  const start = new Date(now);
  start.setDate(start.getDate() - (range === '7d' ? 7 : 30));
  return start;
}

export async function readAnalytics(
  client: PrismaClient,
  userId: string,
  range: AnalyticsRange,
  timeZone: string,
) {
  const now = new Date();
  const start = rangeStart(range, now);
  const attemptWhere = {
    userId,
    ...(start ? { createdAt: { gte: start } } : {}),
  };
  const trendStart = new Date(now);
  trendStart.setDate(trendStart.getDate() - 365);

  const [
    attempts,
    correctAnswers,
    subjectRows,
    chapterRows,
    topicRows,
    cognitiveRows,
    dailyRows,
    preference,
    bookmarks,
    studyTime,
    recentActivity,
    enrollmentRows,
    mockExamRows,
  ] = await Promise.all([
    client.attempt.count({ where: attemptWhere }),
    client.attempt.count({ where: { ...attemptWhere, isCorrect: true } }),
    client.attempt.groupBy({
      by: ['questionSubject', 'isCorrect'],
      where: { ...attemptWhere, questionSubject: { not: null } },
      _count: { _all: true },
    }),
    client.attempt.groupBy({
      by: ['questionSubject', 'questionChapter', 'isCorrect'],
      where: {
        ...attemptWhere,
        questionSubject: { not: null },
        questionChapter: { not: null },
      },
      _count: { _all: true },
    }),
    client.attempt.groupBy({
      by: ['questionTopicCode', 'isCorrect'],
      where: { ...attemptWhere, questionTopicCode: { not: null } },
      _count: { _all: true },
    }),
    client.attempt.groupBy({
      by: ['questionCognitiveLevel', 'isCorrect'],
      where: { ...attemptWhere, questionCognitiveLevel: { not: null } },
      _count: { _all: true },
    }),
    client.$queryRaw<
      Array<{ date: string; attempts: number; correct: number }>
    >(Prisma.sql`
      SELECT
        TO_CHAR(("createdAt" AT TIME ZONE ${timeZone})::date, 'YYYY-MM-DD') AS date,
        COUNT(*)::int AS attempts,
        COUNT(*) FILTER (WHERE "isCorrect")::int AS correct
      FROM "Attempt"
      WHERE "userId" = ${userId}
        AND "createdAt" >= ${trendStart}
        ${start ? Prisma.sql`AND "createdAt" >= ${start}` : Prisma.empty}
      GROUP BY 1
      ORDER BY 1 DESC
      LIMIT 366
    `),
    client.learningPreference.findUnique({
      where: { userId },
      select: { dailyQuestionGoal: true },
    }),
    client.bookmark.count({ where: { userId } }),
    client.studySession.aggregate({
      where: {
        userId,
        ...(start ? { startedAt: { gte: start } } : {}),
      },
      _sum: { durationMs: true },
    }),
    client.attempt.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 6,
      include: { question: { include: { chapterRecord: true } } },
    }),
    client.enrollment.findMany({
      where: { userId, status: { in: ['ACTIVE', 'COMPLETED'] } },
      orderBy: { enrolledAt: 'desc' },
      take: 20,
      select: {
        course: {
          select: {
            id: true,
            title: true,
            slug: true,
            modules: {
              where: { isPublished: true },
              select: {
                lessons: {
                  where: { isPublished: true },
                  select: {
                    id: true,
                    progress: {
                      where: { userId, isCompleted: true },
                      select: { id: true },
                    },
                  },
                },
              },
            },
          },
        },
      },
    }),
    client.mockExamAttempt.findMany({
      where: {
        userId,
        submittedAt: { not: null },
        ...(start ? { startedAt: { gte: start } } : {}),
      },
      orderBy: { startedAt: 'desc' },
      take: 5,
      select: {
        id: true,
        score: true,
        scoreDecimal: true,
        totalQuestions: true,
        startedAt: true,
        submittedAt: true,
        timeSpentMs: true,
        exam: {
          select: {
            title: true,
            blueprintCodeSnapshot: true,
          },
        },
      },
    }),
  ]);

  const subjects = new Map<string, { attempts: number; correct: number }>();
  for (const row of subjectRows) {
    const name = row.questionSubject;
    if (!name) continue;
    const summary = subjects.get(name) ?? { attempts: 0, correct: 0 };
    summary.attempts += row._count._all;
    summary.correct += row.isCorrect ? row._count._all : 0;
    subjects.set(name, summary);
  }

  const chapters = new Map<
    string,
    { subject: string; chapter: string; attempts: number; correct: number }
  >();
  for (const row of chapterRows) {
    const subject = row.questionSubject;
    const chapter = row.questionChapter;
    if (!subject || !chapter) continue;
    const key = `${subject}\u0000${chapter}`;
    const summary = chapters.get(key) ?? {
      subject,
      chapter,
      attempts: 0,
      correct: 0,
    };
    summary.attempts += row._count._all;
    summary.correct += row.isCorrect ? row._count._all : 0;
    chapters.set(key, summary);
  }

  const subjectAccuracy = [...subjects].map(([name, value]) => ({
    name,
    ...value,
    accuracy: Math.round((value.correct / value.attempts) * 100),
  }));
  const chapterAccuracy = [...chapters.values()].map((value) => ({
    ...value,
    accuracy: Math.round((value.correct / value.attempts) * 100),
    mastered: value.attempts >= 3 && value.correct / value.attempts >= 0.8,
  }));
  const topicAccuracyMap = new Map<
    string,
    { attempts: number; correct: number }
  >();
  for (const row of topicRows) {
    const topicCode = row.questionTopicCode;
    if (!topicCode) continue;
    const summary = topicAccuracyMap.get(topicCode) ?? {
      attempts: 0,
      correct: 0,
    };
    summary.attempts += row._count._all;
    summary.correct += row.isCorrect ? row._count._all : 0;
    topicAccuracyMap.set(topicCode, summary);
  }
  const mecTopicAccuracy = [...topicAccuracyMap].map(([topicCode, summary]) => ({
    topicCode,
    ...summary,
    accuracy: Math.round((summary.correct / summary.attempts) * 100),
  }));
  const cognitiveAccuracyMap = new Map<
    string,
    { attempts: number; correct: number }
  >();
  for (const row of cognitiveRows) {
    const level = row.questionCognitiveLevel;
    if (!level) continue;
    const summary = cognitiveAccuracyMap.get(level) ?? {
      attempts: 0,
      correct: 0,
    };
    summary.attempts += row._count._all;
    summary.correct += row.isCorrect ? row._count._all : 0;
    cognitiveAccuracyMap.set(level, summary);
  }
  const cognitiveLevelAccuracy = [...cognitiveAccuracyMap].map(
    ([level, summary]) => ({
      level,
      ...summary,
      accuracy: Math.round((summary.correct / summary.attempts) * 100),
    }),
  );
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  const dailyTrend = dailyRows
    .slice(0, 30)
    .reverse()
    .map((row) => ({
      ...row,
      accuracy: row.attempts
        ? Math.round((row.correct / row.attempts) * 100)
        : 0,
    }));
  const todayStats = dailyRows.find((row) => row.date === today);
  const daySet = new Set(dailyRows.map((row) => row.date));
  let cursor = daySet.has(today) ? today : shiftDate(today, -1);
  let studyStreak = 0;
  while (daySet.has(cursor)) {
    studyStreak += 1;
    cursor = shiftDate(cursor, -1);
  }
  const enrollments = enrollmentRows.map(({ course }) => {
    const lessons = course.modules.flatMap((module) => module.lessons);
    const completedLessons = lessons.filter(
      (lesson) => lesson.progress.length > 0,
    ).length;
    return {
      courseId: course.id,
      title: course.title,
      slug: course.slug,
      completedLessons,
      totalLessons: lessons.length,
      completion: lessons.length
        ? Math.round((completedLessons / lessons.length) * 100)
        : 0,
    };
  });

  return {
    totalQuestionsAttempted: attempts,
    correctAnswers,
    overallAccuracy: attempts
      ? Math.round((correctAnswers / attempts) * 100)
      : null,
    subjectAccuracy,
    chapterAccuracy,
    mecTopicAccuracy,
    cognitiveLevelAccuracy,
    chaptersMastered: chapterAccuracy.filter((chapter) => chapter.mastered)
      .length,
    dailyQuestionGoal: preference?.dailyQuestionGoal ?? 20,
    dailyQuestionsCompleted: todayStats?.attempts ?? 0,
    dailyCorrectAnswers: todayStats?.correct ?? 0,
    dailyAccuracy: todayStats?.attempts
      ? Math.round((todayStats.correct / todayStats.attempts) * 100)
      : null,
    studyStreak,
    studyTimeMs: studyTime._sum.durationMs ?? 0,
    dailyTrend,
    recentActivity,
    bookmarkedQuestionCount: bookmarks,
    enrollments,
    mockExams: mockExamRows.map((exam) => ({
      id: exam.id,
      title: exam.exam.title,
      score: exam.score,
      scoreValue: exam.scoreDecimal?.toNumber() ?? exam.score ?? 0,
      blueprintCode: exam.exam.blueprintCodeSnapshot,
      totalQuestions: exam.totalQuestions,
      startedAt: exam.startedAt.toISOString(),
      submittedAt: exam.submittedAt?.toISOString() ?? null,
      timeSpentMs: exam.timeSpentMs,
    })),
  };
}

function shiftDate(value: string, days: number): string {
  const date = new Date(`${value}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
