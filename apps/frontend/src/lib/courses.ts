import { queryOptions, useQuery } from '@tanstack/react-query';
import {
  ADMIN_COURSES_QUERY,
  ADMIN_COURSES_PAGE_QUERY,
  ADMIN_INSTRUCTORS_QUERY,
  ADMIN_COURSE_QUESTIONS_QUERY,
  ADMIN_COURSE_DETAIL_QUERY,
  ADMIN_LESSON_DETAIL_QUERY,
  CREATE_COURSE_MUTATION,
  UPDATE_COURSE_MUTATION,
  DELETE_COURSE_MUTATION,
  PUBLISH_COURSE_MUTATION,
  UNPUBLISH_COURSE_MUTATION,
  SET_LESSON_QUESTIONS_MUTATION,
  CREATE_MODULE_MUTATION,
  UPDATE_MODULE_MUTATION,
  DELETE_MODULE_MUTATION,
  REORDER_MODULES_MUTATION,
  CREATE_LESSON_MUTATION,
  UPDATE_LESSON_MUTATION,
  DELETE_LESSON_MUTATION,
  REORDER_LESSONS_MUTATION,
  PUBLISH_LESSON_MUTATION,
  CREATE_LESSON_RESOURCE_MUTATION,
  DELETE_LESSON_RESOURCE_MUTATION,
  PUBLISHED_COURSES_QUERY,
  COURSE_DETAIL_QUERY,
  LESSON_DETAIL_QUERY,
  MY_LESSON_PROGRESS_QUERY,
  MY_COURSE_ENROLLMENT_QUERY,
  ENROLL_IN_COURSE_MUTATION,
  MARK_LESSON_COMPLETE_MUTATION,
  UPDATE_LESSON_PROGRESS_MUTATION,
} from '@sass-project/contracts';
import { graphqlRequest } from '@/lib/graphql-client';
import type { LessonContentDocument } from '@sass-project/shared';

// Types
export type CourseLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
export type CourseStatus = 'DRAFT' | 'REVIEW' | 'PUBLISHED' | 'ARCHIVED';
export type LessonType = 'VIDEO' | 'ARTICLE' | 'PDF' | 'QUIZ' | 'LIVE';

export type Course = {
  id: string;
  title: string;
  slug: string;
  description?: string;
  thumbnail?: string;
  level: CourseLevel;
  status: CourseStatus;
  price: number;
  currency: string;
  isFeatured: boolean;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
  instructor: {
    id: string;
    name: string;
    image?: string;
  };
  _count?: {
    modules: number;
    enrollments: number;
  };
};

export type AdminCoursePage = {
  rows: Course[];
  total: number;
  limit: number;
  offset: number;
};

export type AdminCoursePageParams = {
  limit: number;
  offset: number;
  search?: string;
  status?: CourseStatus;
  level?: CourseLevel;
  featured?: boolean;
  sortBy?: 'UPDATED_DESC' | 'TITLE_ASC';
};

export type CourseModule = {
  id: string;
  title: string;
  description?: string;
  position: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Lesson = {
  id: string;
  title: string;
  slug: string;
  description?: string;
  type: LessonType;
  content?: string;
  contentBlocks?: LessonContentDocument | null;
  videoUrl?: string;
  duration: number;
  position: number;
  isPublished: boolean;
  isFreePreview: boolean;
  lessonQuestions?: CourseLessonQuestion[];
  createdAt: string;
  updatedAt: string;
};

export type CourseQuestion = {
  id: string;
  subject: string;
  chapter: string;
  difficulty: string;
  stem: string;
  is_archived?: boolean;
};

export type CourseLessonQuestion = {
  id: string;
  position: number;
  question: CourseQuestion;
};

export type CourseWithModules = Course & {
  modules: (CourseModule & {
    lessons: Lesson[];
  })[];
};

export type LessonDetail = Lesson & {
  adminContentVersions?: {
    draft?: LessonContentDocument | null;
    published?: LessonContentDocument | null;
  };
  learningObjectives: string[];
  difficulty?: CourseLevel | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  featuredImage?: string | null;
  module: CourseModule & {
    course: {
      id: string;
      title: string;
      slug: string;
    };
  };
  resources: Array<{
    id: string;
    title: string;
    type: string;
    url: string;
    fileSize?: number;
    mimeType?: string;
  }>;
  relatedQuestions: Array<{
    id: string;
    stem: string;
    options: string[];
    difficulty: string;
    subject: string;
    chapter: string;
  }>;
  navigation: {
    prevLesson?: { id: string; title: string; slug: string } | null;
    nextLesson?: { id: string; title: string; slug: string } | null;
  };
};

export type LessonProgress = {
  id: string;
  isCompleted: boolean;
  completedAt?: string;
  lastPosition: number;
  lastAccessedAt: string;
};

export type CourseInput = {
  title: string;
  slug?: string;
  description?: string;
  thumbnail?: string;
  instructorId?: string;
  level?: CourseLevel;
  price?: number;
  currency?: string;
  isFeatured?: boolean;
};

export type ModuleInput = {
  title: string;
  description?: string;
  position?: number;
  isPublished?: boolean;
};

export type LessonInput = {
  title: string;
  slug?: string;
  description?: string;
  type?: LessonType;
  content?: string;
  contentBlocks?: LessonContentDocument;
  learningObjectives?: string[];
  difficulty?: CourseLevel;
  seoTitle?: string;
  seoDescription?: string;
  featuredImage?: string;
  expectedUpdatedAt?: string;
  videoUrl?: string;
  duration?: number;
  isFreePreview?: boolean;
  isPublished?: boolean;
};

export type LessonResourceInput = {
  title: string;
  type: 'PDF' | 'IMAGE' | 'DOCUMENT' | 'LINK' | 'VIDEO';
  url: string;
  fileSize?: number;
  mimeType?: string;
};

// Student queries
export async function getPublishedCourses(): Promise<Course[]> {
  const result = await graphqlRequest<{ publishedCourses: Course[] }>(PUBLISHED_COURSES_QUERY);
  return result.publishedCourses;
}

export const publishedCoursesOptions = () =>
  queryOptions({
    queryKey: ['courses', 'published'],
    queryFn: getPublishedCourses,
    staleTime: 60_000,
  });

export async function getCourseBySlug(slug: string): Promise<CourseWithModules> {
  const result = await graphqlRequest<{ courseBySlug: CourseWithModules }>(
    COURSE_DETAIL_QUERY,
    { slug },
  );
  return result.courseBySlug;
}

export const courseDetailOptions = (slug: string) =>
  queryOptions({
    queryKey: ['courses', 'detail', slug],
    queryFn: () => getCourseBySlug(slug),
    staleTime: 60_000,
  });

export async function getLessonBySlug(
  courseSlug: string,
  lessonSlug: string,
): Promise<LessonDetail> {
  const result = await graphqlRequest<{ lessonBySlug: LessonDetail }>(
    LESSON_DETAIL_QUERY,
    { courseSlug, lessonSlug },
  );
  return result.lessonBySlug;
}

export const lessonDetailOptions = (courseSlug: string, lessonSlug: string) =>
  queryOptions({
    queryKey: ['lessons', 'detail', courseSlug, lessonSlug],
    queryFn: () => getLessonBySlug(courseSlug, lessonSlug),
    staleTime: 30_000,
  });

export async function getMyLessonProgress(lessonId: string): Promise<LessonProgress | null> {
  const result = await graphqlRequest<{ myLessonProgress: LessonProgress | null }>(
    MY_LESSON_PROGRESS_QUERY,
    { lessonId },
  );
  return result.myLessonProgress;
}

export const lessonProgressOptions = (lessonId: string) =>
  queryOptions({
    queryKey: ['lesson-progress', lessonId],
    queryFn: () => getMyLessonProgress(lessonId),
    staleTime: 30_000,
  });

export async function getMyCourseEnrollment(courseId: string): Promise<boolean> {
  const result = await graphqlRequest<{ myCourseEnrollment: boolean }>(
    MY_COURSE_ENROLLMENT_QUERY,
    { courseId },
  );
  return result.myCourseEnrollment;
}

export const courseEnrollmentOptions = (courseId: string) =>
  queryOptions({
    queryKey: ['course-enrollment', courseId],
    queryFn: () => getMyCourseEnrollment(courseId),
    staleTime: 30_000,
  });

export async function enrollInCourse(courseId: string): Promise<boolean> {
  const result = await graphqlRequest<{ enrollInCourse: boolean }>(
    ENROLL_IN_COURSE_MUTATION,
    { courseId },
  );
  return result.enrollInCourse;
}

export async function markLessonComplete(lessonId: string): Promise<LessonProgress> {
  const result = await graphqlRequest<{ markLessonComplete: LessonProgress }>(
    MARK_LESSON_COMPLETE_MUTATION,
    { lessonId },
  );
  return result.markLessonComplete;
}

export async function updateLessonProgress(
  lessonId: string,
  position: number,
): Promise<LessonProgress> {
  const result = await graphqlRequest<{ updateLessonProgress: LessonProgress }>(
    UPDATE_LESSON_PROGRESS_MUTATION,
    { lessonId, position },
  );
  return result.updateLessonProgress;
}

// Admin queries
export async function getAdminCourses(): Promise<Course[]> {
  const result = await graphqlRequest<{ adminCourses: Course[] }>(ADMIN_COURSES_QUERY);
  return result.adminCourses;
}

export const adminCoursesOptions = () =>
  queryOptions({
    queryKey: ['admin', 'courses'],
    queryFn: getAdminCourses,
    staleTime: 30_000,
  });

export const adminCoursesPageOptions = (params: AdminCoursePageParams) =>
  queryOptions({
    queryKey: ['admin', 'courses-page', params],
    queryFn: async () => {
      const result = await graphqlRequest<{
        adminCoursesPage: AdminCoursePage;
      }>(ADMIN_COURSES_PAGE_QUERY, params);
      return result.adminCoursesPage;
    },
    staleTime: 30_000,
  });

export type CourseInstructor = {
  id: string;
  name: string;
  image?: string;
};

async function getAdminInstructors(): Promise<CourseInstructor[]> {
  const result = await graphqlRequest<{
    adminInstructors: CourseInstructor[];
  }>(ADMIN_INSTRUCTORS_QUERY);
  return result.adminInstructors;
}

export const adminInstructorsOptions = () =>
  queryOptions({
    queryKey: ['admin', 'instructors'],
    queryFn: getAdminInstructors,
    staleTime: 60_000,
  });

async function getAdminCourseQuestions(search: string): Promise<CourseQuestion[]> {
  const result = await graphqlRequest<{
    adminCourseQuestions: CourseQuestion[];
  }>(ADMIN_COURSE_QUESTIONS_QUERY, { search: search.trim() || undefined });
  return result.adminCourseQuestions;
}

export const adminCourseQuestionsOptions = (search: string) =>
  queryOptions({
    queryKey: ['admin', 'course-questions', search.trim()],
    queryFn: () => getAdminCourseQuestions(search),
    staleTime: 30_000,
  });

export async function getAdminCourseDetail(id: string): Promise<CourseWithModules> {
  const result = await graphqlRequest<{ adminCourseDetail: CourseWithModules }>(
    ADMIN_COURSE_DETAIL_QUERY,
    { id },
  );
  return result.adminCourseDetail;
}

export const adminCourseDetailOptions = (id: string) =>
  queryOptions({
    queryKey: ['admin', 'courses', id],
    queryFn: () => getAdminCourseDetail(id),
    staleTime: 30_000,
  });

// Hook for course detail
export function useCourse(id: string) {
  return useQuery(adminCourseDetailOptions(id));
}

export async function getAdminLessonDetail(id: string): Promise<LessonDetail> {
  const result = await graphqlRequest<{ adminLessonDetail: LessonDetail }>(
    ADMIN_LESSON_DETAIL_QUERY,
    { id },
  );
  return result.adminLessonDetail;
}

export const adminLessonDetailOptions = (id: string) =>
  queryOptions({
    queryKey: ['admin', 'lessons', id],
    queryFn: () => getAdminLessonDetail(id),
    staleTime: 30_000,
  });

// Admin mutations - Course
export async function createCourse(input: CourseInput): Promise<Course> {
  const result = await graphqlRequest<{ createCourse: Course }>(
    CREATE_COURSE_MUTATION,
    { input },
  );
  return result.createCourse;
}

export async function updateCourse(id: string, input: CourseInput): Promise<Course> {
  const result = await graphqlRequest<{ updateCourse: Course }>(
    UPDATE_COURSE_MUTATION,
    { id, input },
  );
  return result.updateCourse;
}

export async function deleteCourse(id: string): Promise<boolean> {
  const result = await graphqlRequest<{ deleteCourse: boolean }>(
    DELETE_COURSE_MUTATION,
    { id },
  );
  return result.deleteCourse;
}

export async function publishCourse(id: string): Promise<Course> {
  const result = await graphqlRequest<{ publishCourse: Course }>(
    PUBLISH_COURSE_MUTATION,
    { id },
  );
  return result.publishCourse;
}

export async function unpublishCourse(id: string): Promise<Course> {
  const result = await graphqlRequest<{ unpublishCourse: Course }>(
    UNPUBLISH_COURSE_MUTATION,
    { id },
  );
  return result.unpublishCourse;
}

export async function setLessonQuestions(
  lessonId: string,
  questionIds: string[],
): Promise<boolean> {
  const result = await graphqlRequest<{ setLessonQuestions: boolean }>(
    SET_LESSON_QUESTIONS_MUTATION,
    { lessonId, questionIds },
  );
  return result.setLessonQuestions;
}

// Admin mutations - Module
export async function createModule(courseId: string, input: ModuleInput): Promise<CourseModule> {
  const result = await graphqlRequest<{ createModule: CourseModule }>(
    CREATE_MODULE_MUTATION,
    { courseId, input },
  );
  return result.createModule;
}

export async function updateModule(id: string, input: ModuleInput): Promise<CourseModule> {
  const result = await graphqlRequest<{ updateModule: CourseModule }>(
    UPDATE_MODULE_MUTATION,
    { id, input },
  );
  return result.updateModule;
}

export async function deleteModule(id: string): Promise<boolean> {
  const result = await graphqlRequest<{ deleteModule: boolean }>(
    DELETE_MODULE_MUTATION,
    { id },
  );
  return result.deleteModule;
}

export async function reorderModules(courseId: string, moduleIds: string[]): Promise<boolean> {
  const result = await graphqlRequest<{ reorderModules: boolean }>(
    REORDER_MODULES_MUTATION,
    { courseId, moduleIds },
  );
  return result.reorderModules;
}

// Admin mutations - Lesson
export async function createLesson(moduleId: string, input: LessonInput): Promise<Lesson> {
  const result = await graphqlRequest<{ createLesson: Lesson }>(
    CREATE_LESSON_MUTATION,
    { moduleId, input },
  );
  return result.createLesson;
}

export async function updateLesson(
  id: string,
  input: LessonInput,
): Promise<Pick<Lesson, 'id' | 'updatedAt' | 'isPublished'>> {
  const result = await graphqlRequest<{
    updateLesson: Pick<Lesson, 'id' | 'updatedAt' | 'isPublished'>;
  }>(
    UPDATE_LESSON_MUTATION,
    { id, input },
  );
  return result.updateLesson;
}

export async function createLessonResource(
  lessonId: string,
  input: LessonResourceInput,
): Promise<LessonDetail['resources'][number]> {
  const result = await graphqlRequest<{
    createLessonResource: LessonDetail['resources'][number];
  }>(CREATE_LESSON_RESOURCE_MUTATION, { lessonId, input });
  return result.createLessonResource;
}

export async function deleteLessonResource(id: string): Promise<boolean> {
  const result = await graphqlRequest<{ deleteLessonResource: boolean }>(
    DELETE_LESSON_RESOURCE_MUTATION,
    { id },
  );
  return result.deleteLessonResource;
}

export async function deleteLesson(id: string): Promise<boolean> {
  const result = await graphqlRequest<{ deleteLesson: boolean }>(
    DELETE_LESSON_MUTATION,
    { id },
  );
  return result.deleteLesson;
}

export async function reorderLessons(moduleId: string, lessonIds: string[]): Promise<boolean> {
  const result = await graphqlRequest<{ reorderLessons: boolean }>(
    REORDER_LESSONS_MUTATION,
    { moduleId, lessonIds },
  );
  return result.reorderLessons;
}

export async function publishLesson(
  id: string,
): Promise<Pick<Lesson, 'id' | 'updatedAt' | 'isPublished'>> {
  const result = await graphqlRequest<{
    publishLesson: Pick<Lesson, 'id' | 'updatedAt' | 'isPublished'>;
  }>(
    PUBLISH_LESSON_MUTATION,
    { id },
  );
  return result.publishLesson;
}
