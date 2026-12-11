import { getDashboardAnalytics } from './analytics.service.js';
import { requireUser, type LearningContext } from '../../learning.resolvers.js';

export const analyticsResolvers = {
  Query: {
    dashboardAnalytics: async (
      _parent: unknown,
      {
        range = 'all',
        timeZone = 'UTC',
      }: { range?: string; timeZone?: string },
      context: LearningContext,
    ) => {
      const user = requireUser(context.user);
      return getDashboardAnalytics(context, user, range, timeZone);
    },
  },
};
