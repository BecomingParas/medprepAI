import { GraphQLError } from 'graphql';
import { requireAdmin, type LearningContext } from '../../learning.resolvers.js';

type CourseLessonInput = {
  id: string;
  title: string;
  description?: string | null;
  content: string;
  isPublished: boolean;
};

export const lessonResolvers = {
  Mutation: {
    saveCourseLesson: async (
      _parent: unknown,
      { input }: { input: CourseLessonInput },
      context: LearningContext,
    ) => {
      requireAdmin(context.user);
      if (!input.title.trim()) {
        throw new GraphQLError('Lesson title is required.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }
      if (input.isPublished && !input.content.trim()) {
        throw new GraphQLError('Add lesson content before publishing it.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }
      const lesson = await context.prisma.lesson.findUnique({
        where: { id: input.id },
        select: { id: true },
      });
      if (!lesson) {
        throw new GraphQLError('Lesson not found.', {
          extensions: { code: 'NOT_FOUND' },
        });
      }
      await context.prisma.lesson.update({
        where: { id: input.id },
        data: {
          title: input.title.trim(),
          description: input.description?.trim() || null,
          content: input.content,
          isPublished: input.isPublished,
        },
      });
      return true;
    },
  },
};
