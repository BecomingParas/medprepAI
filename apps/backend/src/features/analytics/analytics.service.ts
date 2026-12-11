import { GraphQLError } from 'graphql';
import { readAnalytics, type AnalyticsRange } from './analytics.repository.js';
import type { LearningContext, LearningUser } from '../../learning.resolvers.js';

const ranges = new Set<AnalyticsRange>(['7d', '30d', 'all']);

export function getDashboardAnalytics(
  context: LearningContext,
  user: LearningUser,
  range: string,
  timeZone: string,
) {
  if (!ranges.has(range as AnalyticsRange)) {
    throw new GraphQLError('Choose a supported analytics period.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
  try {
    new Intl.DateTimeFormat('en', { timeZone });
  } catch {
    throw new GraphQLError('Provide a valid time zone.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
  return readAnalytics(
    context.prisma,
    user.id,
    range as AnalyticsRange,
    timeZone,
  );
}
