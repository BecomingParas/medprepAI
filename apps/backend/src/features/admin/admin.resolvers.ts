import { GraphQLError } from 'graphql';
import { Prisma, type PrismaClient } from '@sass-project/database';
import {
  PERMISSIONS,
} from '@sass-project/shared';
import {
  userHasPermission,
  type LearningContext,
} from '../../learning.resolvers.js';

type AdminDateFilter = {
  range: string;
  startDate?: string | null;
  endDate?: string | null;
};

type DateWindow = {
  start: Date;
  end: Date;
};

type AnalyticsFilter = {
  date: AdminDateFilter;
  courseId?: string | null;
  subject?: string | null;
  examId?: string | null;
};

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const paymentStatuses = ['PENDING', 'COMPLETED', 'FAILED', 'REFUNDED'] as const;
const paymentMethods = [
  'ESEWA',
  'KHALTI',
  'IMEPAY',
  'FONEPAY',
  'BANK_TRANSFER',
  'CARD',
] as const;

function isValueOf<const T extends readonly string[]>(
  values: T,
  value: string,
): value is T[number] {
  return values.some((entry) => entry === value);
}

function badInput(message: string): never {
  throw new GraphQLError(message, {
    extensions: { code: 'BAD_USER_INPUT' },
  });
}

function requirePermission(
  user: LearningContext['user'],
  permission: string,
): NonNullable<LearningContext['user']> {
  if (!user) {
    throw new GraphQLError('Sign in to continue.', {
      extensions: { code: 'UNAUTHENTICATED' },
    });
  }
  if (!userHasPermission(user, permission)) {
    throw new GraphQLError('You do not have permission to access this area.', {
      extensions: { code: 'FORBIDDEN' },
    });
  }
  return user;
}

const roleKeyPattern = /^[a-z][a-z0-9-]{1,79}$/;
const permissionPartPattern = /^[a-z][a-z0-9-]{0,79}$/;

function validateRoleInput(input: { key: string; name: string; description?: string | null }) {
  const key = input.key.trim();
  const name = input.name.trim();
  const description = input.description?.trim() || null;
  if (!roleKeyPattern.test(key)) {
    badInput('Role keys must start with a letter and contain only lowercase letters, digits, or hyphens.');
  }
  if (!name || name.length > 120 || (description && description.length > 500)) {
    badInput('Role name or description is invalid.');
  }
  return { key, name, description };
}

async function adminRoleRows(prisma: PrismaClient) {
  const roles = await prisma.role.findMany({
    orderBy: [{ isSystem: 'desc' }, { key: 'asc' }],
    include: {
      permissions: { include: { permission: { select: { key: true } } } },
      _count: { select: { userAssignments: true } },
    },
  });
  return roles.map((role) => ({
    key: role.key,
    name: role.name,
    description: role.description,
    isSystem: role.isSystem,
    permissions: role.permissions.map(({ permission }) => permission.key).sort(),
    userCount: role._count.userAssignments,
  }));
}

async function adminRoleAssignmentPage(
  prisma: PrismaClient,
  limit: number,
  offset: number,
) {
  checkedPagination(limit, offset);
  const [rows, total] = await Promise.all([
    prisma.userRoleAssignment.findMany({
      orderBy: [{ createdAt: 'desc' }, { userId: 'asc' }],
      skip: offset,
      take: limit,
      include: {
        user: { select: { id: true, name: true, email: true } },
        role: { select: { key: true, name: true } },
        assignedBy: { select: { name: true } },
      },
    }),
    prisma.userRoleAssignment.count(),
  ]);
  return {
    rows: rows.map((assignment) => ({
      userId: assignment.user.id,
      userName: assignment.user.name,
      userEmail: assignment.user.email,
      roleKey: assignment.role.key,
      roleName: assignment.role.name,
      assignedByName: assignment.assignedBy?.name ?? null,
      assignedAt: assignment.createdAt.toISOString(),
    })),
    total,
  };
}

function assertCanDelegate(
  actor: NonNullable<LearningContext['user']>,
  permission: { key: string; delegable: boolean },
): void {
  if (actor.role === 'superadmin') return;
  if (!permission.delegable || !userHasPermission(actor, permission.key)) {
    throw new GraphQLError(
      'You cannot delegate a permission you do not hold or that is not delegable.',
      { extensions: { code: 'FORBIDDEN' } },
    );
  }
}

function parseIsoDate(value: string | null | undefined): Date {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return badInput('Dates must use the YYYY-MM-DD format.');
  }
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== value
  ) {
    return badInput('A report date is invalid.');
  }
  return parsed;
}

function resolveDateWindow(filter: AdminDateFilter): DateWindow {
  const now = new Date();
  const today = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  const end = now;
  let start: Date;

  switch (filter.range) {
    case 'TODAY':
      start = today;
      break;
    case 'LAST_7_DAYS':
    case 'LAST_30_DAYS':
    case 'LAST_90_DAYS': {
      const days =
        filter.range === 'LAST_7_DAYS'
          ? 7
          : filter.range === 'LAST_30_DAYS'
            ? 30
            : 90;
      start = new Date(today);
      start.setUTCDate(start.getUTCDate() - days + 1);
      break;
    }
    case 'THIS_YEAR':
      start = new Date(Date.UTC(now.getUTCFullYear(), 0, 1));
      break;
    case 'CUSTOM': {
      start = parseIsoDate(filter.startDate);
      const lastDay = parseIsoDate(filter.endDate);
      if (lastDay < start || lastDay > today) {
        return badInput('The custom date range is invalid.');
      }
      const dayAfterLast = new Date(lastDay);
      dayAfterLast.setUTCDate(dayAfterLast.getUTCDate() + 1);
      if (dayAfterLast.getTime() - start.getTime() > 366 * 24 * 60 * 60 * 1000) {
        return badInput('Custom date ranges cannot exceed 366 days.');
      }
      return { start, end: dayAfterLast };
    }
    default:
      return badInput('Choose a supported date range.');
  }

  return { start, end };
}

function checkedSearch(search?: string | null): string | undefined {
  const value = search?.trim();
  if (value && value.length > 100) {
    return badInput('Search text must be 100 characters or fewer.');
  }
  return value || undefined;
}

function checkedPagination(limit: number, offset: number): void {
  if (
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100 ||
    !Number.isInteger(offset) ||
    offset < 0 ||
    offset > 100_000
  ) {
    badInput('Pagination values are invalid.');
  }
}

function metricSeries(
  rows: Array<{ bucket: string; count: number }>,
  window: DateWindow,
) {
  const values = new Map(rows.map(({ bucket, count }) => [bucket, count]));
  const points: Array<{ bucket: string; count: number }> = [];
  const cursor = new Date(window.start);
  const last = new Date(window.end.getTime() - 1);
  while (cursor <= last && points.length < 366) {
    const bucket = cursor.toISOString().slice(0, 10);
    points.push({ bucket, count: values.get(bucket) ?? 0 });
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return points;
}

function accuracyRows(
  rows: Array<{
    questionSubject: string | null;
    questionChapter?: string | null;
    isCorrect: boolean;
    _count: { _all: number };
  }>,
  includeChapter: boolean,
  limit = 50,
) {
  const groups = new Map<
    string,
    {
      subject: string;
      chapter: string | null;
      attempts: number;
      correct: number;
    }
  >();
  for (const row of rows) {
    const subject = row.questionSubject;
    const chapter = includeChapter ? row.questionChapter ?? null : null;
    if (!subject) continue;
    const key = `${subject}\u0000${chapter ?? ''}`;
    const group = groups.get(key) ?? {
      subject,
      chapter,
      attempts: 0,
      correct: 0,
    };
    group.attempts += row._count._all;
    if (row.isCorrect) group.correct += row._count._all;
    groups.set(key, group);
  }
  return [...groups.values()]
    .map((group) => ({
      ...group,
      accuracy: group.attempts
        ? Math.round((group.correct / group.attempts) * 10000) / 100
        : 0,
    }))
    .sort((left, right) => right.attempts - left.attempts)
    .slice(0, limit);
}

async function readAdminAnalytics(
  prisma: PrismaClient,
  filter: AnalyticsFilter,
) {
  const window = resolveDateWindow(filter.date);
  const courseId = filter.courseId?.trim();
  const examId = filter.examId?.trim();
  const subject = checkedSearch(filter.subject);
  if (courseId && !uuidPattern.test(courseId)) badInput('Course identifier is invalid.');
  if (examId && !uuidPattern.test(examId)) badInput('Examination identifier is invalid.');

  const attemptWhere: Prisma.AttemptWhereInput = {
    createdAt: { gte: window.start, lt: window.end },
    questionSubject: subject ? { equals: subject } : { not: null },
    ...(examId
      ? { mockExamAttempt: { is: { examId } } }
      : {}),
  };
  const examFilter = examId ? Prisma.sql`AND exam."id" = ${examId}::uuid` : Prisma.empty;
  const subjectExamFilter = subject
    ? Prisma.sql`AND EXISTS (
        SELECT 1
        FROM "MockExamQuestion" exam_question
        WHERE exam_question."examId" = exam."id"
          AND exam_question."subjectSnapshot" = ${subject}
      )`
    : Prisma.empty;
  const courseFilter = courseId
    ? Prisma.sql`AND enrollment."courseId" = ${courseId}::uuid`
    : Prisma.empty;
  const registrationBucket = Prisma.sql`TO_CHAR(
    date_trunc('day', "createdAt" AT TIME ZONE 'UTC'),
    'YYYY-MM-DD'
  )`;
  const activeBucket = Prisma.sql`TO_CHAR(
    date_trunc('day', session."lastActivityAt" AT TIME ZONE 'UTC'),
    'YYYY-MM-DD'
  )`;
  const enrollmentBucket = Prisma.sql`TO_CHAR(
    date_trunc('day', enrollment."enrolledAt" AT TIME ZONE 'UTC'),
    'YYYY-MM-DD'
  )`;

  const [
    totalStudents,
    activeStudentRows,
    newRegistrations,
    totalCourses,
    publishedCourses,
    totalQuestions,
    publishedExams,
    submittedExamAttempts,
    revenue,
    registrationRows,
    activeRows,
    enrollmentRows,
    popularityRows,
    subjectRows,
    chapterRows,
    difficultyRows,
    examRows,
    averageRows,
    scoreRows,
  ] = await Promise.all([
    prisma.user.count({ where: { role: 'student' } }),
    prisma.$queryRaw<Array<{ count: number }>>(Prisma.sql`
      SELECT COUNT(DISTINCT session."userId")::int AS count
      FROM "StudySession" session
      JOIN "User" student ON student."id" = session."userId"
      WHERE student."role" = 'student'
        AND session."lastActivityAt" >= ${window.start}
        AND session."lastActivityAt" < ${window.end}
    `),
    prisma.user.count({
      where: {
        role: 'student',
        createdAt: { gte: window.start, lt: window.end },
      },
    }),
    prisma.course.count(),
    prisma.course.count({ where: { status: 'PUBLISHED' } }),
    prisma.question.count({ where: { isArchived: false } }),
    prisma.mockExam.count({ where: { isPublished: true } }),
    prisma.mockExamAttempt.count({
      where: {
        submittedAt: { gte: window.start, lt: window.end },
        ...(examId ? { examId } : {}),
      },
    }),
    prisma.payment.aggregate({
      where: {
        status: 'COMPLETED',
        paidAt: { gte: window.start, lt: window.end },
      },
      _sum: { amount: true },
    }),
    prisma.$queryRaw<Array<{ bucket: string; count: number }>>(Prisma.sql`
      SELECT ${registrationBucket} AS bucket,
        COUNT(*)::int AS count
      FROM "User"
      WHERE "role" = 'student'
        AND "createdAt" >= ${window.start}
        AND "createdAt" < ${window.end}
      GROUP BY 1
      ORDER BY 1
    `),
    prisma.$queryRaw<Array<{ bucket: string; count: number }>>(Prisma.sql`
      SELECT ${activeBucket} AS bucket,
        COUNT(DISTINCT session."userId")::int AS count
      FROM "StudySession" session
      JOIN "User" student ON student."id" = session."userId"
      WHERE student."role" = 'student'
        AND session."lastActivityAt" >= ${window.start}
        AND session."lastActivityAt" < ${window.end}
      GROUP BY 1
      ORDER BY 1
    `),
    prisma.$queryRaw<Array<{ bucket: string; count: number }>>(Prisma.sql`
      SELECT ${enrollmentBucket} AS bucket,
        COUNT(*)::int AS count
      FROM "Enrollment" enrollment
      WHERE enrollment."status" IN ('ACTIVE', 'COMPLETED')
        AND enrollment."enrolledAt" >= ${window.start}
        AND enrollment."enrolledAt" < ${window.end}
        ${courseFilter}
      GROUP BY 1
      ORDER BY 1
    `),
    prisma.$queryRaw<
      Array<{ courseId: string; title: string; enrollments: number }>
    >(Prisma.sql`
      SELECT course."id" AS "courseId", course."title",
        COUNT(enrollment."id")::int AS enrollments
      FROM "Course" course
      LEFT JOIN "Enrollment" enrollment
        ON enrollment."courseId" = course."id"
        AND enrollment."status" IN ('ACTIVE', 'COMPLETED')
        AND enrollment."enrolledAt" >= ${window.start}
        AND enrollment."enrolledAt" < ${window.end}
      WHERE (${courseId ?? null}::uuid IS NULL OR course."id" = ${courseId ?? null}::uuid)
      GROUP BY course."id", course."title"
      ORDER BY enrollments DESC, course."title" ASC
      LIMIT 10
    `),
    prisma.attempt.groupBy({
      by: ['questionSubject', 'isCorrect'],
      where: attemptWhere,
      _count: { _all: true },
    }),
    prisma.attempt.groupBy({
      by: ['questionSubject', 'questionChapter', 'isCorrect'],
      where: {
        ...attemptWhere,
        questionChapter: { not: null },
      },
      _count: { _all: true },
    }),
    prisma.question.groupBy({
      by: ['difficulty'],
      where: {
        isArchived: false,
        createdAt: { gte: window.start, lt: window.end },
      },
      _count: { _all: true },
    }),
    prisma.$queryRaw<
      Array<{
        examId: string;
        title: string;
        participants: number;
        averagePercentage: number | null;
        highestPercentage: number | null;
        lowestPercentage: number | null;
      }>
    >(Prisma.sql`
      SELECT exam."id" AS "examId", exam."title",
        COUNT(attempt."id")::int AS participants,
        ROUND(AVG(COALESCE(attempt."scoreDecimal", attempt."score"::numeric) * 100.0 / NULLIF(attempt."totalQuestions", 0))::numeric, 2)::float8 AS "averagePercentage",
        ROUND(MAX(COALESCE(attempt."scoreDecimal", attempt."score"::numeric) * 100.0 / NULLIF(attempt."totalQuestions", 0))::numeric, 2)::float8 AS "highestPercentage",
        ROUND(MIN(COALESCE(attempt."scoreDecimal", attempt."score"::numeric) * 100.0 / NULLIF(attempt."totalQuestions", 0))::numeric, 2)::float8 AS "lowestPercentage"
      FROM "MockExam" exam
      JOIN "MockExamAttempt" attempt ON attempt."examId" = exam."id"
      WHERE attempt."submittedAt" >= ${window.start}
        AND attempt."submittedAt" < ${window.end}
        AND attempt."submittedAt" IS NOT NULL
        AND COALESCE(attempt."scoreDecimal", attempt."score"::numeric) IS NOT NULL
        AND attempt."totalQuestions" > 0
        ${examFilter}
        ${subjectExamFilter}
      GROUP BY exam."id", exam."title"
      ORDER BY participants DESC, exam."title" ASC
      LIMIT 20
    `),
    prisma.$queryRaw<Array<{ average: number | null }>>(Prisma.sql`
      SELECT ROUND(AVG(COALESCE("scoreDecimal", "score"::numeric) * 100.0 / NULLIF("totalQuestions", 0))::numeric, 2)::float8 AS average
      FROM "MockExamAttempt"
      WHERE "submittedAt" >= ${window.start}
        AND "submittedAt" < ${window.end}
        AND "submittedAt" IS NOT NULL
        AND COALESCE("scoreDecimal", "score"::numeric) IS NOT NULL
        AND "totalQuestions" > 0
        ${examId ? Prisma.sql`AND "examId" = ${examId}::uuid` : Prisma.empty}
        ${subject
          ? Prisma.sql`AND EXISTS (
              SELECT 1
              FROM "MockExamQuestion" exam_question
              WHERE exam_question."examId" = "MockExamAttempt"."examId"
                AND exam_question."subjectSnapshot" = ${subject}
            )`
          : Prisma.empty}
    `),
    prisma.$queryRaw<Array<{ bucket: number; count: number }>>(Prisma.sql`
      SELECT GREATEST(-10, LEAST(90, FLOOR(
        (COALESCE("scoreDecimal", "score"::numeric) * 100.0 / NULLIF("totalQuestions", 0)) / 10
      ) * 10))::int AS bucket, COUNT(*)::int AS count
      FROM "MockExamAttempt"
      WHERE "submittedAt" >= ${window.start}
        AND "submittedAt" < ${window.end}
        AND "submittedAt" IS NOT NULL
        AND "totalQuestions" > 0
        AND COALESCE("scoreDecimal", "score"::numeric) IS NOT NULL
        ${examId ? Prisma.sql`AND "examId" = ${examId}::uuid` : Prisma.empty}
        ${subject
          ? Prisma.sql`AND EXISTS (
              SELECT 1
              FROM "MockExamQuestion" exam_question
              WHERE exam_question."examId" = "MockExamAttempt"."examId"
                AND exam_question."subjectSnapshot" = ${subject}
            )`
          : Prisma.empty}
      GROUP BY 1
      ORDER BY 1
    `),
  ]);

  const totalExamAttempts = submittedExamAttempts;
  const distribution = new Map(scoreRows.map(({ bucket, count }) => [bucket, count]));
  const scoreDistribution = Array.from({ length: 11 }, (_, index) => {
    const lower = index * 10 - 10;
    return {
      label: lower < 0 ? '<0%' : `${lower}-${lower + 10}%`,
      count: distribution.get(lower) ?? 0,
    };
  });

  return {
    totalStudents,
    activeStudents: activeStudentRows[0]?.count ?? 0,
    newRegistrations,
    totalCourses,
    publishedCourses,
    totalQuestions,
    publishedExams,
    submittedExamAttempts: totalExamAttempts,
    averageExamPercentage: averageRows[0]?.average ?? null,
    confirmedRevenue: Number(revenue._sum.amount ?? 0),
    registrations: metricSeries(registrationRows, window),
    activeStudentsTrend: metricSeries(activeRows, window),
    enrollments: metricSeries(enrollmentRows, window),
    coursePopularity: popularityRows,
    subjectPerformance: accuracyRows(subjectRows, false),
    chapterPerformance: accuracyRows(chapterRows, true),
    questionDifficulty: difficultyRows.map((row) => ({
      label: row.difficulty,
      count: row._count._all,
    })),
    examPerformance: examRows,
    scoreDistribution,
  };
}

type AdminPaymentFilter = {
  date: AdminDateFilter;
  status?: string | null;
  method?: string | null;
  search?: string | null;
  limit: number;
  offset: number;
};

function paymentWhere(
  window: DateWindow,
  filter: Pick<AdminPaymentFilter, 'status' | 'method' | 'search'>,
): Prisma.PaymentWhereInput {
  const search = checkedSearch(filter.search);
  const status = filter.status;
  const method = filter.method;
  const validStatus = status
    ? isValueOf(paymentStatuses, status)
      ? status
      : badInput('Payment status is invalid.')
    : undefined;
  const validMethod = method
    ? isValueOf(paymentMethods, method)
      ? method
      : badInput('Payment method is invalid.')
    : undefined;
  const paymentSearch: Prisma.PaymentWhereInput[] = search
    ? [
        { transactionId: { contains: search, mode: 'insensitive' } },
        {
          user: {
            is: {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
              ],
            },
          },
        },
      ]
    : [];
  if (search && uuidPattern.test(search)) {
    paymentSearch.push({ id: search });
  }
  return {
    createdAt: { gte: window.start, lt: window.end },
    ...(validStatus ? { status: validStatus } : {}),
    ...(validMethod ? { method: validMethod } : {}),
    ...(search
      ? {
          OR: paymentSearch,
        }
      : {}),
  };
}

async function readFinanceOverview(
  prisma: PrismaClient,
  date: AdminDateFilter,
) {
  const window = resolveDateWindow(date);
  const [
    revenue,
    refunds,
    successfulTransactions,
    pendingTransactions,
    failedTransactions,
    refundedTransactions,
    monthlyRevenue,
    subscriptionsByStatus,
    subscriptionsByPlan,
  ] = await Promise.all([
    prisma.payment.aggregate({
      where: {
        status: 'COMPLETED',
        paidAt: { gte: window.start, lt: window.end },
      },
      _sum: { amount: true },
    }),
    prisma.payment.aggregate({
      where: {
        status: 'REFUNDED',
        refundedAt: { gte: window.start, lt: window.end },
      },
      _sum: { amount: true },
    }),
    prisma.payment.count({
      where: {
        status: 'COMPLETED',
        paidAt: { gte: window.start, lt: window.end },
      },
    }),
    prisma.payment.count({
      where: {
        status: 'PENDING',
        createdAt: { gte: window.start, lt: window.end },
      },
    }),
    prisma.payment.count({
      where: {
        status: 'FAILED',
        createdAt: { gte: window.start, lt: window.end },
      },
    }),
    prisma.payment.count({
      where: {
        status: 'REFUNDED',
        refundedAt: { gte: window.start, lt: window.end },
      },
    }),
    prisma.$queryRaw<Array<{ month: string; amount: number }>>(Prisma.sql`
      SELECT TO_CHAR(
        date_trunc('month', "paidAt" AT TIME ZONE 'UTC'),
        'YYYY-MM'
      ) AS month,
        COALESCE(SUM("amount"), 0)::float8 AS amount
      FROM "Payment"
      WHERE "status" = 'COMPLETED'
        AND "paidAt" >= ${window.start}
        AND "paidAt" < ${window.end}
      GROUP BY 1
      ORDER BY 1
    `),
    prisma.subscription.groupBy({
      by: ['status'],
      _count: { _all: true },
      orderBy: { status: 'asc' },
    }),
    prisma.subscription.groupBy({
      by: ['plan'],
      _count: { _all: true },
      orderBy: { plan: 'asc' },
    }),
  ]);
  return {
    confirmedRevenue: Number(revenue._sum.amount ?? 0),
    refundedAmount: Number(refunds._sum.amount ?? 0),
    successfulTransactions,
    pendingTransactions,
    failedTransactions,
    refundedTransactions,
    monthlyRevenue,
    subscriptionsByStatus: subscriptionsByStatus.map((row) => ({
      status: row.status,
      count: row._count._all,
    })),
    subscriptionsByPlan: subscriptionsByPlan.map((row) => ({
      status: row.plan,
      count: row._count._all,
    })),
  };
}

async function readAdminPayments(
  prisma: PrismaClient,
  filter: AdminPaymentFilter,
) {
  checkedPagination(filter.limit, filter.offset);
  const where = paymentWhere(resolveDateWindow(filter.date), filter);
  const [records, total] = await Promise.all([
    prisma.payment.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      skip: filter.offset,
      take: filter.limit,
      select: {
        id: true,
        transactionId: true,
        status: true,
        amount: true,
        currency: true,
        method: true,
        createdAt: true,
        paidAt: true,
        refundedAt: true,
        user: { select: { name: true, email: true } },
        subscription: { select: { plan: true } },
      },
    }),
    prisma.payment.count({ where }),
  ]);
  return {
    total,
    rows: records.map((payment) => ({
      id: payment.id,
      transactionId: payment.transactionId,
      status: payment.status,
      amount: Number(payment.amount),
      currency: payment.currency,
      method: payment.method,
      createdAt: payment.createdAt.toISOString(),
      paidAt: payment.paidAt?.toISOString() ?? null,
      refundedAt: payment.refundedAt?.toISOString() ?? null,
      studentName: payment.user.name,
      studentEmail: payment.user.email,
      plan: payment.subscription.plan,
    })),
  };
}

type AdminReportFilter = {
  category: string;
  date: AdminDateFilter;
  courseId?: string | null;
  subject?: string | null;
  examId?: string | null;
  search?: string | null;
  limit: number;
  offset: number;
};

function reportSearchUser(search: string): Prisma.UserWhereInput {
  return {
    OR: [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
    ],
  };
}

async function readAdminReport(
  prisma: PrismaClient,
  filter: AdminReportFilter,
) {
  checkedPagination(filter.limit, filter.offset);
  const window = resolveDateWindow(filter.date);
  const search = checkedSearch(filter.search);
  const courseId = filter.courseId?.trim();
  const examId = filter.examId?.trim();
  const subject = checkedSearch(filter.subject);
  if (courseId && !uuidPattern.test(courseId)) badInput('Course identifier is invalid.');
  if (examId && !uuidPattern.test(examId)) badInput('Examination identifier is invalid.');
  if (
    (courseId &&
      !['COURSE_ENROLLMENTS', 'LEARNING_PROGRESS'].includes(filter.category)) ||
    (examId &&
      !['EXAM_RESULTS', 'ACADEMIC_PERFORMANCE'].includes(filter.category)) ||
    (subject &&
      !['QUESTION_BANK', 'ACADEMIC_PERFORMANCE'].includes(filter.category))
  ) {
    badInput('One or more filters are not supported for this report.');
  }

  switch (filter.category) {
    case 'STUDENT_REGISTRATIONS': {
      const where: Prisma.UserWhereInput = {
        role: 'student',
        createdAt: { gte: window.start, lt: window.end },
        ...(search ? reportSearchUser(search) : {}),
      };
      const [users, total] = await Promise.all([
        prisma.user.findMany({
          where,
          select: { id: true, name: true, email: true, createdAt: true },
          orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
          skip: filter.offset,
          take: filter.limit,
        }),
        prisma.user.count({ where }),
      ]);
      return {
        total,
        rows: users.map((user) => ({
          id: user.id,
          occurredAt: user.createdAt.toISOString(),
          studentName: user.name,
          studentEmail: user.email,
          status: 'REGISTERED',
        })),
      };
    }
    case 'COURSE_ENROLLMENTS': {
      const where: Prisma.EnrollmentWhereInput = {
        enrolledAt: { gte: window.start, lt: window.end },
        ...(courseId ? { courseId } : {}),
        ...(search
          ? {
              OR: [
                { user: { is: reportSearchUser(search) } },
                {
                  course: {
                    is: {
                      title: { contains: search, mode: 'insensitive' },
                    },
                  },
                },
              ],
            }
          : {}),
      };
      const [enrollments, total] = await Promise.all([
        prisma.enrollment.findMany({
          where,
          include: {
            user: { select: { name: true, email: true } },
            course: { select: { title: true } },
          },
          orderBy: [{ enrolledAt: 'desc' }, { id: 'asc' }],
          skip: filter.offset,
          take: filter.limit,
        }),
        prisma.enrollment.count({ where }),
      ]);
      return {
        total,
        rows: enrollments.map((enrollment) => ({
          id: enrollment.id,
          occurredAt: enrollment.enrolledAt.toISOString(),
          studentName: enrollment.user.name,
          studentEmail: enrollment.user.email,
          courseTitle: enrollment.course.title,
          status: enrollment.status,
        })),
      };
    }
    case 'LEARNING_PROGRESS': {
      const where: Prisma.LessonProgressWhereInput = {
        lastAccessedAt: { gte: window.start, lt: window.end },
        ...(courseId
          ? {
              lesson: {
                is: {
                  module: { is: { courseId } },
                },
              },
            }
          : {}),
        ...(search ? { user: { is: reportSearchUser(search) } } : {}),
      };
      const [progress, total] = await Promise.all([
        prisma.lessonProgress.findMany({
          where,
          include: {
            user: { select: { name: true, email: true } },
            lesson: {
              include: { module: { include: { course: { select: { title: true } } } } },
            },
          },
          orderBy: [{ lastAccessedAt: 'desc' }, { id: 'asc' }],
          skip: filter.offset,
          take: filter.limit,
        }),
        prisma.lessonProgress.count({ where }),
      ]);
      return {
        total,
        rows: progress.map((entry) => ({
          id: entry.id,
          occurredAt: entry.lastAccessedAt.toISOString(),
          studentName: entry.user.name,
          studentEmail: entry.user.email,
          courseTitle: entry.lesson.module.course.title,
          status: entry.isCompleted ? 'COMPLETED' : 'IN_PROGRESS',
        })),
      };
    }
    case 'EXAM_RESULTS': {
      const where: Prisma.MockExamAttemptWhereInput = {
        submittedAt: { gte: window.start, lt: window.end },
        ...(examId ? { examId } : {}),
        ...(search
          ? {
              OR: [
                { user: { is: reportSearchUser(search) } },
                {
                  exam: {
                    is: { title: { contains: search, mode: 'insensitive' } },
                  },
                },
              ],
            }
          : {}),
      };
      const [attempts, total] = await Promise.all([
        prisma.mockExamAttempt.findMany({
          where,
          include: {
            user: { select: { name: true, email: true } },
            exam: { select: { title: true } },
          },
          orderBy: [{ submittedAt: 'desc' }, { id: 'asc' }],
          skip: filter.offset,
          take: filter.limit,
        }),
        prisma.mockExamAttempt.count({ where }),
      ]);
      return {
        total,
        rows: attempts.map((attempt) => ({
          id: attempt.id,
          occurredAt: attempt.submittedAt?.toISOString() ?? null,
          studentName: attempt.user.name,
          studentEmail: attempt.user.email,
          examTitle: attempt.exam.title,
          score: attempt.score,
          totalQuestions: attempt.totalQuestions,
          percentage:
            attempt.score != null && attempt.totalQuestions > 0
              ? Math.round((attempt.score / attempt.totalQuestions) * 10000) / 100
              : null,
          status: 'SUBMITTED',
        })),
      };
    }
    case 'PAYMENTS':
    case 'FAILED_PAYMENTS': {
      const paymentFilter: AdminPaymentFilter = {
        date: filter.date,
        status: filter.category === 'FAILED_PAYMENTS' ? 'FAILED' : undefined,
        search,
        limit: filter.limit,
        offset: filter.offset,
      };
      const where = paymentWhere(window, paymentFilter);
      const [payments, total] = await Promise.all([
        prisma.payment.findMany({
          where,
          include: {
            user: { select: { name: true, email: true } },
            subscription: { select: { plan: true } },
          },
          orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
          skip: filter.offset,
          take: filter.limit,
        }),
        prisma.payment.count({ where }),
      ]);
      return {
        total,
        rows: payments.map((payment) => ({
          id: payment.id,
          occurredAt: payment.createdAt.toISOString(),
          studentName: payment.user.name,
          studentEmail: payment.user.email,
          status: payment.status,
          amount: Number(payment.amount),
          currency: payment.currency,
          paymentMethod: payment.method,
          transactionId: payment.transactionId,
          plan: payment.subscription.plan,
        })),
      };
    }
    case 'SUBSCRIPTIONS': {
      const where: Prisma.SubscriptionWhereInput = {
        createdAt: { gte: window.start, lt: window.end },
        ...(search ? { user: { is: reportSearchUser(search) } } : {}),
      };
      const [subscriptions, total] = await Promise.all([
        prisma.subscription.findMany({
          where,
          include: { user: { select: { name: true, email: true } } },
          orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
          skip: filter.offset,
          take: filter.limit,
        }),
        prisma.subscription.count({ where }),
      ]);
      return {
        total,
        rows: subscriptions.map((subscription) => ({
          id: subscription.id,
          occurredAt: subscription.createdAt.toISOString(),
          studentName: subscription.user.name,
          studentEmail: subscription.user.email,
          plan: subscription.plan,
          status: subscription.status,
          amount: Number(subscription.priceNPR),
          currency: subscription.currency,
        })),
      };
    }
    case 'AI_USAGE': {
      const where: Prisma.AIUsageWhereInput = {
        date: { gte: window.start, lt: window.end },
        ...(search ? { user: { is: reportSearchUser(search) } } : {}),
      };
      const [usageRows, total] = await Promise.all([
        prisma.aIUsage.findMany({
          where,
          include: { user: { select: { name: true, email: true } } },
          orderBy: [{ date: 'desc' }, { id: 'asc' }],
          skip: filter.offset,
          take: filter.limit,
        }),
        prisma.aIUsage.count({ where }),
      ]);
      return {
        total,
        rows: usageRows.map((usage) => ({
          id: usage.id,
          occurredAt: usage.date.toISOString(),
          studentName: usage.user.name,
          studentEmail: usage.user.email,
          questionsAsked: usage.questionsAsked,
          tokensUsed: usage.tokensUsed,
        })),
      };
    }
    case 'QUESTION_BANK': {
      const where: Prisma.QuestionWhereInput = {
        createdAt: { gte: window.start, lt: window.end },
        ...(subject
          ? {
              chapterRecord: {
                is: { subject: { equals: subject, mode: 'insensitive' } },
              },
            }
          : {}),
        ...(search
          ? {
              OR: [
                { stem: { contains: search, mode: 'insensitive' } },
                {
                  chapterRecord: {
                    is: {
                      name: { contains: search, mode: 'insensitive' },
                    },
                  },
                },
                {
                  chapterRecord: {
                    is: {
                      subject: { contains: search, mode: 'insensitive' },
                    },
                  },
                },
              ],
            }
          : {}),
      };
      const [questions, total] = await Promise.all([
        prisma.question.findMany({
          where,
          include: { chapterRecord: true },
          orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
          skip: filter.offset,
          take: filter.limit,
        }),
        prisma.question.count({ where }),
      ]);
      return {
        total,
        rows: questions.map((question) => ({
          id: question.id,
          occurredAt: question.createdAt.toISOString(),
          subject: question.chapterRecord.subject,
          chapter: question.chapterRecord.name,
          difficulty: question.difficulty,
          questionStem: question.stem,
          status: question.isArchived ? 'ARCHIVED' : 'AVAILABLE',
        })),
      };
    }
    case 'ACADEMIC_PERFORMANCE': {
      const performanceWhere = Prisma.sql`
        WHERE attempt."createdAt" >= ${window.start}
          AND attempt."createdAt" < ${window.end}
          AND attempt."questionSubject" IS NOT NULL
          AND attempt."questionChapter" IS NOT NULL
          ${subject
            ? Prisma.sql`AND LOWER(attempt."questionSubject") = LOWER(${subject})`
            : Prisma.empty}
          ${examId
            ? Prisma.sql`AND EXISTS (
                SELECT 1
                FROM "MockExamAttempt" exam_attempt
                WHERE exam_attempt."id" = attempt."mockExamAttemptId"
                  AND exam_attempt."examId" = ${examId}::uuid
              )`
            : Prisma.empty}
          ${search
            ? Prisma.sql`AND (
                attempt."questionSubject" ILIKE ${`%${search}%`}
                OR attempt."questionChapter" ILIKE ${`%${search}%`}
              )`
            : Prisma.empty}
      `;
      const [rows, countRows] = await Promise.all([
        prisma.$queryRaw<
          Array<{
            subject: string;
            chapter: string;
            attempts: number;
            correct: number;
            accuracy: number;
          }>
        >(Prisma.sql`
          SELECT
            attempt."questionSubject" AS subject,
            attempt."questionChapter" AS chapter,
            COUNT(*)::int AS attempts,
            COUNT(*) FILTER (WHERE attempt."isCorrect")::int AS correct,
            ROUND(
              COUNT(*) FILTER (WHERE attempt."isCorrect") * 100.0
              / NULLIF(COUNT(*), 0),
              2
            )::float8 AS accuracy
          FROM "Attempt" attempt
          ${performanceWhere}
          GROUP BY attempt."questionSubject", attempt."questionChapter"
          ORDER BY attempts DESC, subject ASC, chapter ASC
          LIMIT ${filter.limit} OFFSET ${filter.offset}
        `),
        prisma.$queryRaw<Array<{ total: number }>>(Prisma.sql`
          SELECT COUNT(*)::int AS total
          FROM (
            SELECT attempt."questionSubject", attempt."questionChapter"
            FROM "Attempt" attempt
            ${performanceWhere}
            GROUP BY attempt."questionSubject", attempt."questionChapter"
          ) grouped_performance
        `),
      ]);
      return {
        total: countRows[0]?.total ?? 0,
        rows: rows.map((row) => ({
          id: `${row.subject}:${row.chapter}`,
          occurredAt: null,
          subject: row.subject,
          chapter: row.chapter,
          attempts: row.attempts,
          correct: row.correct,
          accuracy: row.accuracy,
        })),
      };
    }
    default:
      return badInput('Choose a supported report category.');
  }
}

type AdminPlatformSettings = {
  platformName: string;
  platformDescription: string;
  supportEmail: string;
  contactEmail: string;
  timeZone: string;
  language: string;
};

type AdminPlatformSettingsInput = AdminPlatformSettings;

const defaultPlatformSettings: AdminPlatformSettings = {
  platformName: 'MedPrep AI Nepal',
  platformDescription: 'Medical entrance preparation and learning platform.',
  supportEmail: '',
  contactEmail: '',
  timeZone: 'Asia/Kathmandu',
  language: 'en',
};

function isRecord(value: Prisma.JsonValue): value is Prisma.JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function settingsFromValue(value: Prisma.JsonValue): AdminPlatformSettings {
  if (!isRecord(value)) {
    throw new GraphQLError('Stored platform settings are invalid.', {
      extensions: { code: 'INTERNAL_SERVER_ERROR' },
    });
  }
  const platformName = value.platformName;
  const platformDescription = value.platformDescription;
  const supportEmail = value.supportEmail;
  const contactEmail = value.contactEmail;
  const timeZone = value.timeZone;
  const language = value.language;
  if (
    typeof platformName !== 'string' ||
    typeof platformDescription !== 'string' ||
    typeof supportEmail !== 'string' ||
    typeof contactEmail !== 'string' ||
    typeof timeZone !== 'string' ||
    (language !== 'en' && language !== 'ne')
  ) {
    throw new GraphQLError('Stored platform settings are invalid.', {
      extensions: { code: 'INTERNAL_SERVER_ERROR' },
    });
  }
  return {
    platformName,
    platformDescription,
    supportEmail,
    contactEmail,
    timeZone,
    language,
  };
}

function validatePlatformSettings(
  input: AdminPlatformSettingsInput,
): AdminPlatformSettings {
  const settings = {
    platformName: input.platformName.trim(),
    platformDescription: input.platformDescription.trim(),
    supportEmail: input.supportEmail.trim(),
    contactEmail: input.contactEmail.trim(),
    timeZone: input.timeZone.trim(),
    language: input.language.trim(),
  };
  if (!settings.platformName || settings.platformName.length > 100) {
    badInput('Platform name must be between 1 and 100 characters.');
  }
  if (settings.platformDescription.length > 500) {
    badInput('Platform description must be 500 characters or fewer.');
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (
    [settings.supportEmail, settings.contactEmail].some(
      (email) => email.length > 254 || (email !== '' && !emailPattern.test(email)),
    )
  ) {
    badInput('Enter a valid support or contact email address.');
  }
  if (settings.language !== 'en' && settings.language !== 'ne') {
    badInput('Choose a supported platform language.');
  }
  try {
    new Intl.DateTimeFormat('en', { timeZone: settings.timeZone });
  } catch {
    badInput('Choose a valid IANA time zone.');
  }
  return settings;
}

async function readAdminSettings(prisma: PrismaClient) {
  const record = await prisma.platformSetting.findUnique({
    where: { key: 'platform.general' },
    select: { value: true, updatedAt: true },
  });
  return {
    ...(record ? settingsFromValue(record.value) : defaultPlatformSettings),
    updatedAt: record?.updatedAt.toISOString() ?? null,
    esewaConfigured: Boolean(
      process.env.ESEWA_MERCHANT_CODE && process.env.ESEWA_SECRET_KEY,
    ),
  };
}

async function readPublicSettings(prisma: PrismaClient) {
  const record = await prisma.platformSetting.findUnique({
    where: { key: 'platform.general' },
    select: { value: true },
  });
  const settings = record
    ? settingsFromValue(record.value)
    : defaultPlatformSettings;
  return {
    platformName: settings.platformName,
    platformDescription: settings.platformDescription,
    supportEmail: settings.supportEmail,
    contactEmail: settings.contactEmail,
    language: settings.language,
  };
}

async function updateAdminSettings(
  prisma: PrismaClient,
  actorId: string,
  input: AdminPlatformSettingsInput,
) {
  const settings = validatePlatformSettings(input);
  const value: Prisma.InputJsonObject = { ...settings };
  return prisma.$transaction(async (transaction) => {
    const previous = await transaction.platformSetting.findUnique({
      where: { key: 'platform.general' },
      select: { value: true },
    });
    const previousSettings = previous
      ? settingsFromValue(previous.value)
      : defaultPlatformSettings;
    const changedFields = (
      Object.keys(settings) as Array<keyof AdminPlatformSettings>
    ).filter((key) => settings[key] !== previousSettings[key]);

    const record = await transaction.platformSetting.upsert({
      where: { key: 'platform.general' },
      create: {
        key: 'platform.general',
        value,
        updatedById: actorId,
      },
      update: {
        value,
        updatedById: actorId,
      },
      select: { value: true, updatedAt: true },
    });
    await transaction.adminAuditLog.create({
      data: {
        actorId,
        action: 'PLATFORM_SETTINGS_UPDATED',
        resourceType: 'PlatformSetting',
        resourceId: 'platform.general',
        metadata: { changedFields },
      },
    });
    return {
      ...settingsFromValue(record.value),
      updatedAt: record.updatedAt.toISOString(),
      esewaConfigured: Boolean(
        process.env.ESEWA_MERCHANT_CODE && process.env.ESEWA_SECRET_KEY,
      ),
    };
  });
}

async function readAdminAuditLogs(
  prisma: PrismaClient,
  limit: number,
  offset: number,
) {
  checkedPagination(limit, offset);
  const [records, total] = await Promise.all([
    prisma.adminAuditLog.findMany({
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      skip: offset,
      take: limit,
      include: { actor: { select: { name: true } } },
    }),
    prisma.adminAuditLog.count(),
  ]);
  return {
    total,
    rows: records.map((record) => ({
      id: record.id,
      actorName: record.actor?.name ?? null,
      action: record.action,
      resourceType: record.resourceType,
      resourceId: record.resourceId,
      success: record.success,
      metadata: record.metadata ? JSON.stringify(record.metadata) : null,
      createdAt: record.createdAt.toISOString(),
    })),
  };
}

async function createAdminRole(
  prisma: PrismaClient,
  actorId: string,
  input: { key: string; name: string; description?: string | null },
) {
  const roleData = validateRoleInput(input);
  return prisma.$transaction(async (transaction) => {
    const role = await transaction.role.create({
      data: roleData,
      select: { key: true, name: true, description: true, isSystem: true },
    });
    await transaction.adminAuditLog.create({
      data: {
        actorId,
        action: 'ROLE_CREATED',
        resourceType: 'Role',
        resourceId: role.key,
        metadata: { changedFields: ['name', 'description'] },
      },
    });
    return { ...role, permissions: [], userCount: 0 };
  });
}

async function updateAdminRolePermissions(
  prisma: PrismaClient,
  actor: NonNullable<LearningContext['user']>,
  roleKey: string,
  permissionKeys: string[],
) {
  if (permissionKeys.length > 100 || new Set(permissionKeys).size !== permissionKeys.length) {
    badInput('Permission assignments must be unique and contain at most 100 entries.');
  }
  return prisma.$transaction(async (transaction) => {
    const role = await transaction.role.findUnique({
      where: { key: roleKey },
      include: { permissions: { include: { permission: { select: { key: true } } } } },
    });
    if (!role) badInput('The role does not exist.');
    if (role.key === 'superadmin') {
      throw new GraphQLError('The protected superadmin role cannot be modified.', {
        extensions: { code: 'FORBIDDEN' },
      });
    }

    const permissions = await transaction.permission.findMany({
      where: { key: { in: permissionKeys } },
      select: { id: true, key: true, delegable: true },
    });
    if (permissions.length !== permissionKeys.length) {
      badInput('One or more selected permissions do not exist.');
    }
    const oldKeys = role.permissions.map(({ permission }) => permission.key).sort();
    const newKeys = [...permissionKeys].sort();
    const oldKeySet = new Set(oldKeys);
    for (const permission of permissions) {
      if (!oldKeySet.has(permission.key)) assertCanDelegate(actor, permission);
    }
    await transaction.rolePermission.deleteMany({ where: { roleId: role.id } });
    if (permissions.length) {
      await transaction.rolePermission.createMany({
        data: permissions.map((permission) => ({
          roleId: role.id,
          permissionId: permission.id,
        })),
      });
    }
    await transaction.adminAuditLog.create({
      data: {
        actorId: actor.id,
        action: 'ROLE_PERMISSIONS_UPDATED',
        resourceType: 'Role',
        resourceId: role.key,
        metadata: { previousPermissions: oldKeys, permissions: newKeys },
      },
    });
    const updated = await transaction.role.findUniqueOrThrow({
      where: { id: role.id },
      include: {
        permissions: { include: { permission: { select: { key: true } } } },
        _count: { select: { userAssignments: true } },
      },
    });
    return {
      key: updated.key,
      name: updated.name,
      description: updated.description,
      isSystem: updated.isSystem,
      permissions: updated.permissions.map(({ permission }) => permission.key).sort(),
      userCount: updated._count.userAssignments,
    };
  });
}

async function assignAdminRole(
  prisma: PrismaClient,
  actor: NonNullable<LearningContext['user']>,
  userId: string,
  roleKey: string,
  assigned: boolean,
) {
  if (!userId.trim() || userId.length > 255) badInput('User identifier is invalid.');
  return prisma.$transaction(async (transaction) => {
    const [targetUser, role] = await Promise.all([
      transaction.user.findUnique({
        where: { id: userId },
        select: { id: true, role: true },
      }),
      transaction.role.findUnique({
        where: { key: roleKey },
        include: {
          permissions: { include: { permission: { select: { key: true, delegable: true } } } },
        },
      }),
    ]);
    if (!targetUser) badInput('The selected user does not exist.');
    if (!role) badInput('The selected role does not exist.');
    if (role.key === 'superadmin') {
      throw new GraphQLError('The superadmin role can only be assigned through protected account provisioning.', {
        extensions: { code: 'FORBIDDEN' },
      });
    }
    if (assigned) {
      for (const { permission } of role.permissions) assertCanDelegate(actor, permission);
      await transaction.userRoleAssignment.upsert({
        where: { userId_roleId: { userId, roleId: role.id } },
        create: { userId, roleId: role.id, assignedById: actor.id },
        update: { assignedById: actor.id },
      });
    } else {
      await transaction.userRoleAssignment.deleteMany({
        where: { userId, roleId: role.id },
      });
    }
    await transaction.adminAuditLog.create({
      data: {
        actorId: actor.id,
        action: assigned ? 'USER_ROLE_ASSIGNED' : 'USER_ROLE_REVOKED',
        resourceType: 'UserRoleAssignment',
        resourceId: `${userId}:${role.key}`,
        metadata: { roleKey, userId },
      },
    });
    return true;
  });
}

async function deleteAdminRole(
  prisma: PrismaClient,
  actorId: string,
  roleKey: string,
) {
  return prisma.$transaction(async (transaction) => {
    const role = await transaction.role.findUnique({
      where: { key: roleKey },
      include: { _count: { select: { userAssignments: true } } },
    });
    if (!role) badInput('The role does not exist.');
    if (role.isSystem || role.key === 'superadmin') {
      throw new GraphQLError('Protected system roles cannot be deleted.', {
        extensions: { code: 'FORBIDDEN' },
      });
    }
    if (role._count.userAssignments > 0) {
      badInput('Revoke or change this role assignment before deleting the role.');
    }
    await transaction.role.delete({ where: { id: role.id } });
    await transaction.adminAuditLog.create({
      data: {
        actorId,
        action: 'ROLE_DELETED',
        resourceType: 'Role',
        resourceId: role.key,
      },
    });
    return true;
  });
}

async function createAdminPermission(
  prisma: PrismaClient,
  actor: NonNullable<LearningContext['user']>,
  input: { resource: string; action: string; description?: string | null },
) {
  if (actor.role !== 'superadmin') {
    throw new GraphQLError('Only a superadmin can create permission definitions.', {
      extensions: { code: 'FORBIDDEN' },
    });
  }
  const resource = input.resource.trim();
  const action = input.action.trim();
  const description = input.description?.trim() || null;
  if (
    !permissionPartPattern.test(resource) ||
    !permissionPartPattern.test(action) ||
    (description && description.length > 500)
  ) {
    badInput('Permission resource, action, or description is invalid.');
  }
  const key = `${resource}:${action}`;
  return prisma.$transaction(async (transaction) => {
    const permission = await transaction.permission.create({
      data: {
        key,
        resource,
        action,
        description,
        delegable: false,
      },
      select: { key: true, resource: true, action: true, description: true, delegable: true },
    });
    await transaction.adminAuditLog.create({
      data: {
        actorId: actor.id,
        action: 'PERMISSION_CREATED',
        resourceType: 'Permission',
        resourceId: key,
        metadata: { delegable: false },
      },
    });
    return permission;
  });
}

export const adminResolvers = {
  Query: {
    publicPlatformSettings: (
      _parent: unknown,
      _args: Record<string, never>,
      { prisma }: LearningContext,
    ) => readPublicSettings(prisma),
    adminAnalytics: (
      _parent: unknown,
      { filter }: { filter: AnalyticsFilter },
      { prisma, user }: LearningContext,
    ) => {
      requirePermission(user, PERMISSIONS.viewAnalytics);
      return readAdminAnalytics(prisma, filter);
    },
    adminFinanceOverview: (
      _parent: unknown,
      { date }: { date: AdminDateFilter },
      { prisma, user }: LearningContext,
    ) => {
      requirePermission(user, PERMISSIONS.viewFinance);
      return readFinanceOverview(prisma, date);
    },
    adminPayments: (
      _parent: unknown,
      { filter }: { filter: AdminPaymentFilter },
      { prisma, user }: LearningContext,
    ) => {
      requirePermission(user, PERMISSIONS.viewFinance);
      return readAdminPayments(prisma, filter);
    },
    adminReport: (
      _parent: unknown,
      { filter }: { filter: AdminReportFilter },
      { prisma, user }: LearningContext,
    ) => {
      requirePermission(user, PERMISSIONS.manageReports);
      return readAdminReport(prisma, filter);
    },
    adminPlatformSettings: (
      _parent: unknown,
      _args: Record<string, never>,
      { prisma, user }: LearningContext,
    ) => {
      requirePermission(user, PERMISSIONS.manageSettings);
      return readAdminSettings(prisma);
    },
    adminRolePermissions: async (
      _parent: unknown,
      _args: Record<string, never>,
      { prisma, user }: LearningContext,
    ) => {
      requirePermission(user, PERMISSIONS.manageRoles);
      return (await adminRoleRows(prisma)).map(({ key, permissions }) => ({
        role: key,
        permissions,
      }));
    },
    adminRoles: (
      _parent: unknown,
      _args: Record<string, never>,
      { prisma, user }: LearningContext,
    ) => {
      requirePermission(user, PERMISSIONS.manageRoles);
      return adminRoleRows(prisma);
    },
    adminRoleAssignments: (
      _parent: unknown,
      { limit, offset }: { limit: number; offset: number },
      { prisma, user }: LearningContext,
    ) => {
      requirePermission(user, PERMISSIONS.manageRoles);
      return adminRoleAssignmentPage(prisma, limit, offset);
    },
    adminPermissionCatalog: (
      _parent: unknown,
      _args: Record<string, never>,
      { prisma, user }: LearningContext,
    ) => {
      requirePermission(user, PERMISSIONS.manageRoles);
      return prisma.permission.findMany({
        orderBy: [{ resource: 'asc' }, { action: 'asc' }],
        select: {
          key: true,
          resource: true,
          action: true,
          description: true,
          delegable: true,
        },
      });
    },
    adminAuditLogs: (
      _parent: unknown,
      { limit, offset }: { limit: number; offset: number },
      { prisma, user }: LearningContext,
    ) => {
      requirePermission(user, PERMISSIONS.viewAuditLogs);
      return readAdminAuditLogs(prisma, limit, offset);
    },
  },
  Mutation: {
    updateAdminPlatformSettings: (
      _parent: unknown,
      { input }: { input: AdminPlatformSettingsInput },
      { prisma, user }: LearningContext,
    ) => {
      const actor = requirePermission(user, PERMISSIONS.manageSettings);
      return updateAdminSettings(prisma, actor.id, input);
    },
    createAdminRole: (
      _parent: unknown,
      { input }: { input: { key: string; name: string; description?: string | null } },
      { prisma, user }: LearningContext,
    ) => {
      const actor = requirePermission(user, PERMISSIONS.manageRoles);
      return createAdminRole(prisma, actor.id, input);
    },
    updateAdminRolePermissions: (
      _parent: unknown,
      { roleKey, permissionKeys }: { roleKey: string; permissionKeys: string[] },
      { prisma, user }: LearningContext,
    ) => {
      const actor = requirePermission(user, PERMISSIONS.manageRoles);
      return updateAdminRolePermissions(prisma, actor, roleKey, permissionKeys);
    },
    assignAdminRole: (
      _parent: unknown,
      {
        userId,
        roleKey,
        assigned,
      }: { userId: string; roleKey: string; assigned: boolean },
      { prisma, user }: LearningContext,
    ) => {
      const actor = requirePermission(user, PERMISSIONS.manageRoles);
      return assignAdminRole(prisma, actor, userId, roleKey, assigned);
    },
    deleteAdminRole: (
      _parent: unknown,
      { roleKey }: { roleKey: string },
      { prisma, user }: LearningContext,
    ) => {
      const actor = requirePermission(user, PERMISSIONS.manageRoles);
      return deleteAdminRole(prisma, actor.id, roleKey);
    },
    createAdminPermission: (
      _parent: unknown,
      { input }: { input: { resource: string; action: string; description?: string | null } },
      { prisma, user }: LearningContext,
    ) => {
      const actor = requirePermission(user, PERMISSIONS.manageRoles);
      return createAdminPermission(prisma, actor, input);
    },
  },
};
