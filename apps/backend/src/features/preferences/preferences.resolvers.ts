import { GraphQLError } from 'graphql';
import { requireUser, type LearningContext } from '../../learning.resolvers.js';

export const preferencesResolvers = {
  Mutation: {
    setDailyQuestionGoal: async (
      _parent: unknown,
      { target }: { target: number },
      context: LearningContext,
    ) => {
      const user = requireUser(context.user);
      if (!Number.isInteger(target) || target < 1 || target > 200) {
        throw new GraphQLError(
          'Daily question target must be a whole number between 1 and 200.',
          { extensions: { code: 'BAD_USER_INPUT' } },
        );
      }
      await context.prisma.learningPreference.upsert({
        where: { userId: user.id },
        create: { userId: user.id, dailyQuestionGoal: target },
        update: { dailyQuestionGoal: target },
      });
      return true;
    },
  },
};
