import { GraphQLError } from 'graphql';
import { requireAdmin, requireUser, type LearningContext } from '../../learning.resolvers.js';
import {
  isSafeContentUrl,
  lessonContentDocumentSchema,
} from '@sass-project/shared';

type CourseInput = {
  title: string;
  slug: string;
  description?: string;
  thumbnail?: string;
  instructorId?: string;
  level?: string;
  price?: number;
  currency?: string;
  isFeatured?: boolean;
};

const courseLevels = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const;
type CourseLevel = (typeof courseLevels)[number];
const courseStatuses = ['DRAFT', 'REVIEW', 'PUBLISHED', 'ARCHIVED'] as const;
type AdminCourseStatus = (typeof courseStatuses)[number];

const courseSorts = ['UPDATED_DESC', 'TITLE_ASC'] as const;
type AdminCourseSort = (typeof courseSorts)[number];

type ModuleInput = {
  title: string;
  description?: string;
  position?: number;
  isPublished?: boolean;
};

const lessonTypes = ['VIDEO', 'ARTICLE', 'PDF', 'QUIZ', 'LIVE'] as const;
type LessonType = (typeof lessonTypes)[number];
const lessonResourceTypes = ['PDF', 'IMAGE', 'DOCUMENT', 'LINK', 'VIDEO'] as const;
type LessonResourceType = (typeof lessonResourceTypes)[number];

type LessonInput = {
  title: string;
  slug?: string;
  description?: string;
  type?: string;
  content?: string;
  contentBlocks?: unknown;
  learningObjectives?: string[];
  difficulty?: string;
  seoTitle?: string;
  seoDescription?: string;
  featuredImage?: string;
  expectedUpdatedAt?: string;
  videoUrl?: string;
  duration?: number;
  isFreePreview?: boolean;
  isPublished?: boolean;
};

type LessonResourceInput = {
  title: string;
  type: string;
  url: string;
  mimeType?: string;
};

function isCourseLevel(value: string): value is CourseLevel {
  return courseLevels.some((candidate) => candidate === value);
}

function isLessonType(value: string): value is LessonType {
  return lessonTypes.some((candidate) => candidate === value);
}

function isLessonResourceType(value: string): value is LessonResourceType {
  return (lessonResourceTypes as readonly string[]).includes(value);
}

function isAdminCourseSort(value: string): value is AdminCourseSort {
  return courseSorts.some((candidate) => candidate === value);
}

function isAdminCourseStatus(value: string): value is AdminCourseStatus {
  return courseStatuses.some((candidate) => candidate === value);
}

function checkedAdminCoursePagination(limit: number, offset: number): void {
  if (
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100 ||
    !Number.isInteger(offset) ||
    offset < 0 ||
    offset > 100_000
  ) {
    throw new GraphQLError('Pagination values are invalid.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
}

function parseCourseLevel(value: string | undefined): CourseLevel {
  const level = value ?? 'BEGINNER';
  if (!isCourseLevel(level)) {
    throw new GraphQLError('Choose a valid course level.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
  return level;
}

function parseLessonType(value: string | undefined): LessonType {
  const type = value ?? 'ARTICLE';
  if (!isLessonType(type)) {
    throw new GraphQLError('Choose a valid lesson type.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
  return type;
}

function parseLessonContent(value: unknown) {
  const result = lessonContentDocumentSchema.safeParse(value);
  if (!result.success) {
    const issue = result.error.issues[0];
    throw new GraphQLError(
      `Lesson content is invalid${issue?.message ? `: ${issue.message}` : '.'}`,
      { extensions: { code: 'BAD_USER_INPUT' } },
    );
  }
  return result.data;
}

function parseLessonDifficulty(value: string | undefined): CourseLevel | undefined {
  if (value === undefined) return undefined;
  if (!isCourseLevel(value)) {
    throw new GraphQLError('Choose a valid lesson difficulty.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
  return value;
}

function hasLessonMaterials(
  content: string | null | undefined,
  blocks: unknown,
  videoUrl: string | null | undefined,
  resourceCount = 0,
  questionCount = 0,
): boolean {
  const hasBlocks =
    typeof blocks === 'object' &&
    blocks !== null &&
    !Array.isArray(blocks) &&
    'blocks' in blocks &&
    Array.isArray(blocks.blocks) &&
    blocks.blocks.length > 0;
  return Boolean(
    content?.trim() ||
      hasBlocks ||
      videoUrl?.trim() ||
      resourceCount ||
      questionCount,
  );
}

function parseLearningObjectives(values: string[] | undefined): string[] | undefined {
  if (values === undefined) return undefined;
  const objectives = values.map((value) => value.trim());
  if (
    objectives.length > 20 ||
    objectives.some((value) => !value || value.length > 300) ||
    new Set(objectives).size !== objectives.length
  ) {
    throw new GraphQLError(
      'Provide no more than 20 unique learning objectives, each 1–300 characters.',
      { extensions: { code: 'BAD_USER_INPUT' } },
    );
  }
  return objectives;
}

function validateLessonMetadata(input: LessonInput): void {
  if (!input.title.trim() || input.title.trim().length > 200) {
    throw new GraphQLError('Lesson title must contain 1–200 characters.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
  if (input.seoTitle && input.seoTitle.length > 200) {
    throw new GraphQLError('SEO title must be 200 characters or fewer.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
  if (input.seoDescription && input.seoDescription.length > 320) {
    throw new GraphQLError('SEO description must be 320 characters or fewer.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
  if (input.featuredImage && !isSafeContentUrl(input.featuredImage)) {
    throw new GraphQLError('Featured images must use a safe HTTPS or local URL.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
}

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

async function validateInstructorId(
  instructorId: string,
  context: LearningContext,
): Promise<string> {
  const instructor = await context.prisma.user.findFirst({
    where: {
      id: instructorId,
      role: { in: ['teacher', 'admin', 'superadmin'] },
    },
    select: { id: true },
  });
  if (!instructor) {
    throw new GraphQLError('Choose an active teacher or administrator.', {
      extensions: { code: 'BAD_USER_INPUT' },
    });
  }
  return instructor.id;
}

async function validateLessonAccess(
  lessonId: string,
  userId: string,
  context: LearningContext,
): Promise<void> {
  const lesson = await context.prisma.lesson.findFirst({
    where: {
      id: lessonId,
      isPublished: true,
      module: {
        isPublished: true,
        course: { status: 'PUBLISHED' },
      },
    },
    select: {
      isFreePreview: true,
      module: {
        select: {
          courseId: true,
        },
      },
    },
  });
  if (!lesson) {
    throw new GraphQLError('Lesson not found', {
      extensions: { code: 'NOT_FOUND' },
    });
  }
  if (lesson.isFreePreview) return;
  const enrollment = await context.prisma.enrollment.findUnique({
    where: {
      userId_courseId: {
        userId,
        courseId: lesson.module.courseId,
      },
    },
    select: { status: true },
  });
  if (
    !enrollment ||
    (enrollment.status !== 'ACTIVE' && enrollment.status !== 'COMPLETED')
  ) {
    throw new GraphQLError('Enrollment required', {
      extensions: { code: 'FORBIDDEN' },
    });
  }
}

export const courseResolvers = {
  Query: {
    // Student queries
    publishedCourses: (_parent: unknown, _args: unknown, context: LearningContext) =>
      context.prisma.course.findMany({
        where: { status: 'PUBLISHED' },
        include: { instructor: true },
        orderBy: [{ isFeatured: 'desc' }, { publishedAt: 'desc' }],
      }),

    courseBySlug: async (
      _parent: unknown,
      { slug }: { slug: string },
      context: LearningContext,
    ) => {
      const course = await context.prisma.course.findFirst({
        where: { slug, status: 'PUBLISHED' },
        include: {
          instructor: true,
          modules: {
            where: { isPublished: true },
            orderBy: { position: 'asc' },
            include: {
              lessons: {
                where: { isPublished: true },
                orderBy: { position: 'asc' },
              },
            },
          },
        },
      });

      if (!course) {
        throw new GraphQLError('Course not found', {
          extensions: { code: 'NOT_FOUND' },
        });
      }

      return course;
    },

    lessonBySlug: async (
      _parent: unknown,
      { courseSlug, lessonSlug }: { courseSlug: string; lessonSlug: string },
      context: LearningContext,
    ) => {
      const user = requireUser(context.user);

      const lesson = await context.prisma.lesson.findFirst({
        where: {
          slug: lessonSlug,
          module: {
            course: {
              slug: courseSlug,
              status: 'PUBLISHED',
            },
          },
        },
        include: {
          module: {
            include: {
              course: true,
              lessons: {
                where: { isPublished: true },
                orderBy: { position: 'asc' },
                select: { id: true, title: true, slug: true, position: true },
              },
            },
          },
          resources: true,
          lessonQuestions: {
            take: 10,
            include: {
              question: {
                include: {
                  chapterRecord: true,
                },
              },
            },
          },
        },
      });

      if (!lesson || !lesson.isPublished) {
        throw new GraphQLError('Lesson not found', {
          extensions: { code: 'NOT_FOUND' },
        });
      }

      // Check if user is enrolled or lesson is free preview
      if (!lesson.isFreePreview) {
        const enrollment = await context.prisma.enrollment.findUnique({
          where: {
            userId_courseId: {
              userId: user.id,
              courseId: lesson.module.course.id,
            },
          },
          select: { status: true },
        });
        if (
          !enrollment ||
          (enrollment.status !== 'ACTIVE' && enrollment.status !== 'COMPLETED')
        ) {
          throw new GraphQLError('Enrollment required', {
            extensions: { code: 'FORBIDDEN' },
          });
        }
      }

      // Find prev/next lessons
      const siblings = lesson.module.lessons;
      const currentIndex = siblings.findIndex((l) => l.id === lesson.id);

      return {
        ...lesson,
        relatedQuestions: lesson.lessonQuestions.map((lq) => lq.question),
        navigation: {
          prevLesson: currentIndex > 0 ? siblings[currentIndex - 1] : null,
          nextLesson: currentIndex < siblings.length - 1 ? siblings[currentIndex + 1] : null,
        },
      };
    },

    myLessonProgress: async (
      _parent: unknown,
      { lessonId }: { lessonId: string },
      context: LearningContext,
    ) => {
      const user = requireUser(context.user);
      return context.prisma.lessonProgress.findUnique({
        where: {
          userId_lessonId: {
            userId: user.id,
            lessonId,
          },
        },
      });
    },

    myCourseEnrollment: async (
      _parent: unknown,
      { courseId }: { courseId: string },
      context: LearningContext,
    ) => {
      const user = requireUser(context.user);
      const enrollment = await context.prisma.enrollment.findUnique({
        where: {
          userId_courseId: {
            userId: user.id,
            courseId,
          },
        },
        select: { status: true },
      });
      return enrollment?.status === 'ACTIVE' || enrollment?.status === 'COMPLETED';
    },

    // Admin queries
    adminCourses: (_parent: unknown, _args: unknown, context: LearningContext) => {
      requireAdmin(context.user);
      return context.prisma.course.findMany({
        include: {
          instructor: true,
          _count: {
            select: { modules: true, enrollments: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
    },

    adminCoursesPage: async (
      _parent: unknown,
      {
        limit,
        offset,
        search,
        status,
        level,
        featured,
        sortBy = 'UPDATED_DESC',
      }: {
        limit: number;
        offset: number;
        search?: string | null;
        status?: string | null;
        level?: string | null;
        featured?: boolean | null;
        sortBy?: string | null;
      },
      context: LearningContext,
    ) => {
      requireAdmin(context.user);
      checkedAdminCoursePagination(limit, offset);

      const term = search?.trim();
      if (term && term.length > 100) {
        throw new GraphQLError('Search text must be 100 characters or fewer.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }
      if (status && !isAdminCourseStatus(status)) {
        throw new GraphQLError('Choose a valid course status.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }
      if (level && !isCourseLevel(level)) {
        throw new GraphQLError('Choose a valid course level.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }
      const courseStatus = status
        ? courseStatuses.find((candidate) => candidate === status)
        : undefined;
      const courseLevel = level ? parseCourseLevel(level) : undefined;
      const sort = sortBy ?? 'UPDATED_DESC';
      if (!isAdminCourseSort(sort)) {
        throw new GraphQLError('Choose a valid course sort order.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }

      const where = {
        ...(courseStatus ? { status: courseStatus } : {}),
        ...(courseLevel ? { level: courseLevel } : {}),
        ...(featured === null || featured === undefined
          ? {}
          : { isFeatured: featured }),
        ...(term
          ? {
              OR: [
                { title: { contains: term, mode: 'insensitive' as const } },
                { slug: { contains: term, mode: 'insensitive' as const } },
                {
                  description: {
                    contains: term,
                    mode: 'insensitive' as const,
                  },
                },
                {
                  instructor: {
                    is: {
                      name: { contains: term, mode: 'insensitive' as const },
                    },
                  },
                },
              ],
            }
          : {}),
      };
      const orderBy =
        sort === 'TITLE_ASC'
          ? [{ title: 'asc' as const }, { id: 'asc' as const }]
          : [{ updatedAt: 'desc' as const }, { id: 'asc' as const }];

      const [rows, total] = await Promise.all([
        context.prisma.course.findMany({
          where,
          skip: offset,
          take: limit,
          include: {
            instructor: true,
            _count: { select: { modules: true, enrollments: true } },
          },
          orderBy,
        }),
        context.prisma.course.count({ where }),
      ]);

      return { rows, total, limit, offset };
    },

    adminInstructors: (
      _parent: unknown,
      _args: Record<string, never>,
      context: LearningContext,
    ) => {
      requireAdmin(context.user);
      return context.prisma.user.findMany({
        where: { role: { in: ['teacher', 'admin', 'superadmin'] } },
        select: { id: true, name: true, image: true },
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
      });
    },

    adminCourseQuestions: (
      _parent: unknown,
      { search }: { search?: string | null },
      context: LearningContext,
    ) => {
      requireAdmin(context.user);
      const term = search?.trim();
      if (term && term.length > 100) {
        throw new GraphQLError('Question search must be 100 characters or fewer.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }
      return context.prisma.question.findMany({
        where: {
          isArchived: false,
          ...(term
            ? {
                OR: [
                  { stem: { contains: term, mode: 'insensitive' as const } },
                  {
                    chapterRecord: {
                      is: {
                        name: { contains: term, mode: 'insensitive' as const },
                      },
                    },
                  },
                  {
                    chapterRecord: {
                      is: {
                        subject: {
                          contains: term,
                          mode: 'insensitive' as const,
                        },
                      },
                    },
                  },
                ],
              }
            : {}),
        },
        include: { chapterRecord: true },
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
        take: 100,
      });
    },

    adminCourseDetail: async (
      _parent: unknown,
      { id }: { id: string },
      context: LearningContext,
    ) => {
      requireAdmin(context.user);
      const course = await context.prisma.course.findUnique({
        where: { id },
        include: {
          instructor: true,
          modules: {
            orderBy: { position: 'asc' },
            include: {
              lessons: {
                orderBy: { position: 'asc' },
                include: {
                  lessonQuestions: {
                    orderBy: { position: 'asc' },
                    include: {
                      question: {
                        include: { chapterRecord: true },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      });

      if (!course) {
        throw new GraphQLError('Course not found', {
          extensions: { code: 'NOT_FOUND' },
        });
      }

      return course;
    },

    adminLessonDetail: async (
      _parent: unknown,
      { id }: { id: string },
      context: LearningContext,
    ) => {
      requireAdmin(context.user);
      const lesson = await context.prisma.lesson.findUnique({
        where: { id },
        include: {
          module: {
            include: {
              course: true,
            },
          },
          resources: true,
          lessonQuestions: {
            include: {
              question: {
                include: {
                  chapterRecord: true,
                },
              },
            },
            orderBy: { position: 'asc' },
          },
        },
      });

      if (!lesson) {
        throw new GraphQLError('Lesson not found', {
          extensions: { code: 'NOT_FOUND' },
        });
      }

      return lesson;
    },

    // Legacy
    courseCurriculum: (
      _parent: unknown,
      { slug }: { slug: string },
      context: LearningContext,
    ) =>
      context.prisma.course.findFirst({
        where: { slug, status: 'PUBLISHED' },
        include: {
          modules: {
            where: { isPublished: true },
            orderBy: { position: 'asc' },
            include: {
              lessons: {
                where: { isPublished: true },
                orderBy: { position: 'asc' },
              },
            },
          },
        },
      }),
    adminCourseCurriculum: (
      _parent: unknown,
      { slug }: { slug: string },
      context: LearningContext,
    ) => {
      requireAdmin(context.user);
      return context.prisma.course.findUnique({
        where: { slug },
        include: {
          modules: {
            orderBy: { position: 'asc' },
            include: { lessons: { orderBy: { position: 'asc' } } },
          },
        },
      });
    },
  },

  Mutation: {
    enrollInCourse: async (
      _parent: unknown,
      { courseId }: { courseId: string },
      context: LearningContext,
    ) => {
      const user = requireUser(context.user);
      const course = await context.prisma.course.findFirst({
        where: { id: courseId, status: 'PUBLISHED' },
        select: { id: true, price: true },
      });
      if (!course) {
        throw new GraphQLError('Course not found', {
          extensions: { code: 'NOT_FOUND' },
        });
      }
      if (Number(course.price) > 0) {
        throw new GraphQLError('This course requires payment before enrollment.', {
          extensions: { code: 'FORBIDDEN' },
        });
      }
      await context.prisma.enrollment.upsert({
        where: {
          userId_courseId: {
            userId: user.id,
            courseId: course.id,
          },
        },
        create: {
          userId: user.id,
          courseId: course.id,
          status: 'ACTIVE',
        },
        update: {
          status: 'ACTIVE',
          completedAt: null,
        },
      });
      return true;
    },
    // Progress tracking
    markLessonComplete: async (
      _parent: unknown,
      { lessonId }: { lessonId: string },
      context: LearningContext,
    ) => {
      const user = requireUser(context.user);
      await validateLessonAccess(lessonId, user.id, context);
      return context.prisma.lessonProgress.upsert({
        where: {
          userId_lessonId: {
            userId: user.id,
            lessonId,
          },
        },
        create: {
          userId: user.id,
          lessonId,
          isCompleted: true,
          completedAt: new Date(),
          lastAccessedAt: new Date(),
        },
        update: {
          isCompleted: true,
          completedAt: new Date(),
          lastAccessedAt: new Date(),
        },
      });
    },

    updateLessonProgress: async (
      _parent: unknown,
      { lessonId, position }: { lessonId: string; position: number },
      context: LearningContext,
    ) => {
      const user = requireUser(context.user);
      await validateLessonAccess(lessonId, user.id, context);
      return context.prisma.lessonProgress.upsert({
        where: {
          userId_lessonId: {
            userId: user.id,
            lessonId,
          },
        },
        create: {
          userId: user.id,
          lessonId,
          lastPosition: position,
          lastAccessedAt: new Date(),
        },
        update: {
          lastPosition: position,
          lastAccessedAt: new Date(),
        },
      });
    },

    // Course management
    createCourse: async (
      _parent: unknown,
      { input }: { input: CourseInput },
      context: LearningContext,
    ) => {
      const user = requireAdmin(context.user);
      const instructorId = input.instructorId?.trim()
        ? await validateInstructorId(input.instructorId.trim(), context)
        : user.id;
      return context.prisma.course.create({
        data: {
          title: input.title,
          slug: input.slug || generateSlug(input.title),
          description: input.description,
          thumbnail: input.thumbnail,
          level: parseCourseLevel(input.level),
          price: input.price || 0,
          currency: input.currency || 'NPR',
          isFeatured: input.isFeatured || false,
          instructorId,
        },
      });
    },

    updateCourse: async (
      _parent: unknown,
      { id, input }: { id: string; input: CourseInput },
      context: LearningContext,
    ) => {
      requireAdmin(context.user);
      const instructorId = input.instructorId?.trim()
        ? await validateInstructorId(input.instructorId.trim(), context)
        : undefined;
      return context.prisma.course.update({
        where: { id },
        data: {
          title: input.title,
          slug: input.slug,
          description: input.description,
          thumbnail: input.thumbnail,
          level:
            input.level === undefined
              ? undefined
              : parseCourseLevel(input.level),
          price: input.price,
          currency: input.currency,
          isFeatured: input.isFeatured,
          ...(instructorId ? { instructorId } : {}),
        },
      });
    },

    deleteCourse: async (
      _parent: unknown,
      { id }: { id: string },
      context: LearningContext,
    ) => {
      requireAdmin(context.user);
      await context.prisma.course.delete({ where: { id } });
      return true;
    },

    publishCourse: async (
      _parent: unknown,
      { id }: { id: string },
      context: LearningContext,
    ) => {
      requireAdmin(context.user);
      return context.prisma.course.update({
        where: { id },
        data: {
          status: 'PUBLISHED',
          publishedAt: new Date(),
        },
      });
    },

    setLessonQuestions: async (
      _parent: unknown,
      { lessonId, questionIds }: { lessonId: string; questionIds: string[] },
      context: LearningContext,
    ) => {
      requireAdmin(context.user);
      if (
        !isUuid(lessonId) ||
        questionIds.length > 200 ||
        questionIds.some((questionId) => !isUuid(questionId)) ||
        new Set(questionIds).size !== questionIds.length
      ) {
        throw new GraphQLError(
          'Use valid identifiers and choose no more than 200 unique questions for a lesson.',
          { extensions: { code: 'BAD_USER_INPUT' } },
        );
      }

      await context.prisma.$transaction(async (transaction) => {
        const lesson = await transaction.lesson.findUnique({
          where: { id: lessonId },
          select: { id: true },
        });
        if (!lesson) {
          throw new GraphQLError('Lesson not found.', {
            extensions: { code: 'NOT_FOUND' },
          });
        }

        const existing = await transaction.lessonQuestion.findMany({
          where: { lessonId },
          select: { questionId: true },
        });
        const existingQuestionIds = new Set(
          existing.map(({ questionId }) => questionId),
        );
        const addedQuestionIds = questionIds.filter(
          (questionId) => !existingQuestionIds.has(questionId),
        );
        if (addedQuestionIds.length) {
          const activeQuestions = await transaction.question.findMany({
            where: {
              id: { in: addedQuestionIds },
              isArchived: false,
            },
            select: { id: true },
          });
          if (activeQuestions.length !== addedQuestionIds.length) {
            throw new GraphQLError(
              'One or more selected questions are unavailable.',
              { extensions: { code: 'BAD_USER_INPUT' } },
            );
          }
        }

        await transaction.lessonQuestion.deleteMany({ where: { lessonId } });
        if (questionIds.length) {
          await transaction.lessonQuestion.createMany({
            data: questionIds.map((questionId, position) => ({
              lessonId,
              questionId,
              position,
            })),
          });
        }
      });
      return true;
    },

    unpublishCourse: async (
      _parent: unknown,
      { id }: { id: string },
      context: LearningContext,
    ) => {
      requireAdmin(context.user);
      return context.prisma.course.update({
        where: { id },
        data: {
          status: 'DRAFT',
          publishedAt: null,
        },
      });
    },

    // Module management
    createModule: async (
      _parent: unknown,
      { courseId, input }: { courseId: string; input: ModuleInput },
      context: LearningContext,
    ) => {
      requireAdmin(context.user);

      // Get max position
      const maxPosition = await context.prisma.courseModule.aggregate({
        where: { courseId },
        _max: { position: true },
      });

      return context.prisma.courseModule.create({
        data: {
          courseId,
          title: input.title,
          description: input.description,
          position: input.position ?? (maxPosition._max.position ?? -1) + 1,
          isPublished: input.isPublished ?? false,
        },
      });
    },

    updateModule: async (
      _parent: unknown,
      { id, input }: { id: string; input: ModuleInput },
      context: LearningContext,
    ) => {
      requireAdmin(context.user);
      return context.prisma.courseModule.update({
        where: { id },
        data: {
          title: input.title,
          description: input.description,
          isPublished: input.isPublished,
        },
      });
    },

    deleteModule: async (
      _parent: unknown,
      { id }: { id: string },
      context: LearningContext,
    ) => {
      requireAdmin(context.user);
      await context.prisma.courseModule.delete({ where: { id } });
      return true;
    },

    reorderModules: async (
      _parent: unknown,
      { courseId, moduleIds }: { courseId: string; moduleIds: string[] },
      context: LearningContext,
    ) => {
      requireAdmin(context.user);

      await context.prisma.$transaction(
        moduleIds.map((moduleId, index) =>
          context.prisma.courseModule.update({
            where: { id: moduleId },
            data: { position: index },
          }),
        ),
      );

      return true;
    },

    // Lesson management
    createLesson: async (
      _parent: unknown,
      { moduleId, input }: { moduleId: string; input: LessonInput },
      context: LearningContext,
    ) => {
      requireAdmin(context.user);
      validateLessonMetadata(input);
      const contentBlocks =
        input.contentBlocks === undefined
          ? undefined
          : parseLessonContent(input.contentBlocks);
      const isPublished = input.isPublished ?? false;
      if (
        isPublished &&
        !hasLessonMaterials(input.content, contentBlocks, input.videoUrl)
      ) {
        throw new GraphQLError(
          'Add lesson content or learning materials before publishing.',
          { extensions: { code: 'BAD_USER_INPUT' } },
        );
      }

      // Get max position
      const maxPosition = await context.prisma.lesson.aggregate({
        where: { moduleId },
        _max: { position: true },
      });

      return context.prisma.lesson.create({
        data: {
          moduleId,
          title: input.title,
          slug: input.slug || generateSlug(input.title),
          description: input.description?.trim() || null,
          type: parseLessonType(input.type),
          content: input.content,
          contentBlocks,
          ...(isPublished && contentBlocks
            ? { publishedContentBlocks: contentBlocks }
            : {}),
          learningObjectives: parseLearningObjectives(input.learningObjectives),
          difficulty: parseLessonDifficulty(input.difficulty),
          seoTitle: input.seoTitle?.trim() || null,
          seoDescription: input.seoDescription?.trim() || null,
          featuredImage:
            input.featuredImage === undefined
              ? undefined
              : input.featuredImage.trim() || null,
          videoUrl:
            input.videoUrl === undefined
              ? undefined
              : input.videoUrl.trim() || null,
          duration: input.duration ?? 0,
          position: (maxPosition._max.position ?? -1) + 1,
          isFreePreview: input.isFreePreview ?? false,
          isPublished,
        },
      });
    },

    updateLesson: async (
      _parent: unknown,
      { id, input }: { id: string; input: LessonInput },
      context: LearningContext,
    ) => {
      requireAdmin(context.user);
      validateLessonMetadata(input);
      const current = await context.prisma.lesson.findUnique({
        where: { id },
        include: { resources: true, lessonQuestions: true },
      });
      if (!current) {
        throw new GraphQLError('Lesson not found.', {
          extensions: { code: 'NOT_FOUND' },
        });
      }
      if (
        input.expectedUpdatedAt &&
        current.updatedAt.toISOString() !== input.expectedUpdatedAt
      ) {
        throw new GraphQLError(
          'This lesson changed in another session. Reload before saving to avoid overwriting newer edits.',
          { extensions: { code: 'CONFLICT' } },
        );
      }

      const contentBlocks =
        input.contentBlocks === undefined
          ? undefined
          : parseLessonContent(input.contentBlocks);
      const isPublishing = input.isPublished === true;
      const draftContentBlocks =
        contentBlocks ??
        (current.contentBlocks
          ? parseLessonContent(current.contentBlocks)
          : null);
      if (
        isPublishing &&
        !hasLessonMaterials(
          input.content ?? current.content,
          draftContentBlocks,
          input.videoUrl ?? current.videoUrl,
          current.resources.length,
          current.lessonQuestions.length,
        )
      ) {
        throw new GraphQLError(
          'Add lesson content or learning materials before publishing.',
          { extensions: { code: 'BAD_USER_INPUT' } },
        );
      }

      return context.prisma.lesson.update({
        where: { id },
        data: {
          title: input.title.trim(),
          slug: input.slug?.trim() || undefined,
          description:
            input.description === undefined
              ? undefined
              : input.description.trim() || null,
          type:
            input.type === undefined ? undefined : parseLessonType(input.type),
          content: input.content,
          contentBlocks,
          ...(isPublishing && draftContentBlocks
            ? { publishedContentBlocks: draftContentBlocks }
            : {}),
          learningObjectives: parseLearningObjectives(input.learningObjectives),
          difficulty: parseLessonDifficulty(input.difficulty),
          seoTitle:
            input.seoTitle === undefined
              ? undefined
              : input.seoTitle.trim() || null,
          seoDescription:
            input.seoDescription === undefined
              ? undefined
              : input.seoDescription.trim() || null,
          featuredImage:
            input.featuredImage === undefined
              ? undefined
              : input.featuredImage.trim() || null,
          videoUrl:
            input.videoUrl === undefined
              ? undefined
              : input.videoUrl.trim() || null,
          duration: input.duration,
          isFreePreview: input.isFreePreview,
          isPublished: input.isPublished,
        },
      });
    },

    createLessonResource: async (
      _parent: unknown,
      { lessonId, input }: { lessonId: string; input: LessonResourceInput },
      context: LearningContext,
    ) => {
      requireAdmin(context.user);
      if (
        !isUuid(lessonId) ||
        !input.title.trim() ||
        input.title.trim().length > 200 ||
        !isSafeContentUrl(input.url) ||
        !isLessonResourceType(input.type)
      ) {
        throw new GraphQLError(
          'Provide a valid resource type, title, and safe HTTPS or local URL.',
          { extensions: { code: 'BAD_USER_INPUT' } },
        );
      }
      const lesson = await context.prisma.lesson.findUnique({
        where: { id: lessonId },
        select: { id: true },
      });
      if (!lesson) {
        throw new GraphQLError('Lesson not found.', {
          extensions: { code: 'NOT_FOUND' },
        });
      }
      return context.prisma.lessonResource.create({
        data: {
          lessonId,
          title: input.title.trim(),
          type: input.type,
          url: input.url,
          mimeType: input.mimeType?.trim() || null,
        },
      });
    },

    deleteLessonResource: async (
      _parent: unknown,
      { id }: { id: string },
      context: LearningContext,
    ) => {
      requireAdmin(context.user);
      await context.prisma.lessonResource.delete({ where: { id } });
      return true;
    },

    deleteLesson: async (
      _parent: unknown,
      { id }: { id: string },
      context: LearningContext,
    ) => {
      requireAdmin(context.user);
      await context.prisma.lesson.delete({ where: { id } });
      return true;
    },

    reorderLessons: async (
      _parent: unknown,
      { moduleId, lessonIds }: { moduleId: string; lessonIds: string[] },
      context: LearningContext,
    ) => {
      requireAdmin(context.user);

      await context.prisma.$transaction(
        lessonIds.map((lessonId, index) =>
          context.prisma.lesson.update({
            where: { id: lessonId },
            data: { position: index },
          }),
        ),
      );

      return true;
    },

    publishLesson: async (
      _parent: unknown,
      { id }: { id: string },
      context: LearningContext,
    ) => {
      requireAdmin(context.user);
      const lesson = await context.prisma.lesson.findUnique({
        where: { id },
        include: { resources: true, lessonQuestions: true },
      });
      if (!lesson) {
        throw new GraphQLError('Lesson not found.', {
          extensions: { code: 'NOT_FOUND' },
        });
      }

      const draftContentBlocks = lesson.contentBlocks
        ? parseLessonContent(lesson.contentBlocks)
        : null;
      if (
        !hasLessonMaterials(
          lesson.content,
          draftContentBlocks,
          lesson.videoUrl,
          lesson.resources.length,
          lesson.lessonQuestions.length,
        )
      ) {
        throw new GraphQLError('Add lesson content or learning materials before publishing.', {
          extensions: { code: 'BAD_USER_INPUT' },
        });
      }

      return context.prisma.lesson.update({
        where: { id },
        data: {
          isPublished: true,
          ...(draftContentBlocks
            ? { publishedContentBlocks: draftContentBlocks }
            : {}),
        },
      });
    },
  },
  LessonDetail: {
    relatedQuestions: (lesson: {
      relatedQuestions?: unknown;
      lessonQuestions?: Array<{ question: unknown }>;
    }) =>
      Array.isArray(lesson.relatedQuestions)
        ? lesson.relatedQuestions
        : (lesson.lessonQuestions?.map(({ question }) => question) ?? []),
    contentBlocks: (lesson: {
      publishedContentBlocks: unknown;
    }) =>
      lesson.publishedContentBlocks === null ||
      lesson.publishedContentBlocks === undefined
        ? null
        : parseLessonContent(lesson.publishedContentBlocks),
    adminContentVersions: (
      lesson: { contentBlocks: unknown; publishedContentBlocks: unknown },
      _args: Record<string, never>,
      context: LearningContext,
    ) => {
      requireAdmin(context.user);
      return {
        draft: lesson.contentBlocks,
        published: lesson.publishedContentBlocks,
      };
    },
  },
};
