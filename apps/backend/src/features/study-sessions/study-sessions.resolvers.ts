import { GraphQLError } from 'graphql';
import { requireUser, type LearningContext } from '../../learning.resolvers.js';

const sessionTypes = ['LEARNING', 'PRACTICE', 'LESSON', 'MOCK_EXAM'] as const;
const maxTrackedIntervalMs = 120_000;

function trackedInterval(lastActivityAt: Date, now: Date): number {
  const elapsed = now.getTime() - lastActivityAt.getTime();
  return elapsed > 0 && elapsed <= maxTrackedIntervalMs ? elapsed : 0;
}

function sessionState(session: {
  id: string;
  startedAt: Date;
  durationMs: number;
}) {
  return {
    id: session.id,
    startedAt: session.startedAt.toISOString(),
    durationMs: session.durationMs,
  };
}

async function ownedActiveSession(
  context: LearningContext,
  sessionId: string,
) {
  const user = requireUser(context.user);
  const session = await context.prisma.studySession.findFirst({
    where: { id: sessionId, userId: user.id, endedAt: null },
  });
  if (!session) {
    throw new GraphQLError('Active study session not found.', {
      extensions: { code: 'NOT_FOUND' },
    });
  }
  return session;
}

export const studySessionResolvers = {
  Mutation: {
    startStudySession: async (
      _parent: unknown,
      { sessionType = 'LEARNING' }: { sessionType?: string },
      context: LearningContext,
    ) => {
      const user = requireUser(context.user);
      if (!sessionTypes.includes(sessionType as (typeof sessionTypes)[number])) {
        throw new GraphQLError('Choose a valid study session type.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }

      const now = new Date();
      const active = await context.prisma.studySession.findFirst({
        where: { userId: user.id, endedAt: null },
        orderBy: { startedAt: 'desc' },
      });
      if (
        active &&
        now.getTime() - active.lastActivityAt.getTime() <= 86_400_000
      ) {
        return sessionState(active);
      }
      if (active) {
        await context.prisma.studySession.update({
          where: { id: active.id },
          data: { endedAt: active.lastActivityAt },
        });
      }

      const created = await context.prisma.studySession.create({
        data: {
          userId: user.id,
          sessionType: sessionType as
            | 'LEARNING'
            | 'PRACTICE'
            | 'LESSON'
            | 'MOCK_EXAM',
        },
      });
      return sessionState(created);
    },
    touchStudySession: async (
      _parent: unknown,
      { sessionId }: { sessionId: string },
      context: LearningContext,
    ) => {
      const session = await ownedActiveSession(context, sessionId);
      const now = new Date();
      const elapsed = trackedInterval(session.lastActivityAt, now);
      const updated = await context.prisma.studySession.updateMany({
        where: {
          id: session.id,
          userId: session.userId,
          endedAt: null,
          lastActivityAt: session.lastActivityAt,
        },
        data: {
          durationMs: { increment: elapsed },
          lastActivityAt: now,
        },
      });
      if (updated.count !== 1) {
        const current = await context.prisma.studySession.findFirst({
          where: { id: session.id, userId: session.userId },
        });
        if (!current) {
          throw new GraphQLError('Study session not found.', {
            extensions: { code: 'NOT_FOUND' },
          });
        }
        return sessionState(current);
      }
      const refreshed = await context.prisma.studySession.findUniqueOrThrow({
        where: { id: session.id },
      });
      return sessionState(refreshed);
    },
    endStudySession: async (
      _parent: unknown,
      { sessionId }: { sessionId: string },
      context: LearningContext,
    ) => {
      const session = await ownedActiveSession(context, sessionId);
      const now = new Date();
      const elapsed = trackedInterval(session.lastActivityAt, now);
      const updated = await context.prisma.studySession.updateMany({
        where: {
          id: session.id,
          userId: session.userId,
          endedAt: null,
          lastActivityAt: session.lastActivityAt,
        },
        data: {
          durationMs: { increment: elapsed },
          lastActivityAt: now,
          endedAt: now,
        },
      });
      if (updated.count !== 1) {
        const current = await context.prisma.studySession.findFirst({
          where: { id: session.id, userId: session.userId },
          select: { endedAt: true },
        });
        if (current?.endedAt) return true;
        throw new GraphQLError('Study session changed; retry the update.', {
          extensions: { code: 'CONFLICT' },
        });
      }
      return true;
    },
  },
};
