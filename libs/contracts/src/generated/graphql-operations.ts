export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = {
  [K in keyof T]: T[K];
};
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]?: Maybe<T[SubKey]>;
};
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]: Maybe<T[SubKey]>;
};
export type MakeEmpty<
  T extends { [key: string]: unknown },
  K extends keyof T,
> = { [_ in K]?: never };
export type Incremental<T> =
  | T
  | {
      [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never;
    };
/** All built-in and custom scalars, mapped to their actual values */
export interface Scalars {
  ID: { input: string; output: string };
  String: { input: string; output: string };
  Boolean: { input: boolean; output: boolean };
  Int: { input: number; output: number };
  Float: { input: number; output: number };
  BigInt: { input: any; output: any };
  DateTime: { input: string; output: string };
}

export interface AccuracySummary {
  __typename?: 'AccuracySummary';
  accuracy: Scalars['Int']['output'];
  attempts: Scalars['Int']['output'];
  correct: Scalars['Int']['output'];
  name: Scalars['String']['output'];
}

export interface AnswerFeedback {
  __typename?: 'AnswerFeedback';
  correct_index: Scalars['Int']['output'];
  explanation: Scalars['String']['output'];
  is_correct: Scalars['Boolean']['output'];
}

export interface AttemptHistoryPage {
  __typename?: 'AttemptHistoryPage';
  attempts: Array<LearningAttempt>;
  hasMore: Scalars['Boolean']['output'];
}

export interface CatalogProgram {
  __typename?: 'CatalogProgram';
  category: Scalars['String']['output'];
  description: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  image: Scalars['String']['output'];
  isPublished: Scalars['Boolean']['output'];
  name: Scalars['String']['output'];
  position: Scalars['Int']['output'];
  slug: Scalars['String']['output'];
}

export interface CatalogProgramInput {
  category: Scalars['String']['input'];
  description: Scalars['String']['input'];
  id?: InputMaybe<Scalars['ID']['input']>;
  image: Scalars['String']['input'];
  isPublished: Scalars['Boolean']['input'];
  name: Scalars['String']['input'];
  position: Scalars['Int']['input'];
  slug: Scalars['String']['input'];
}

export interface ChapterAccuracySummary {
  __typename?: 'ChapterAccuracySummary';
  accuracy: Scalars['Int']['output'];
  attempts: Scalars['Int']['output'];
  chapter: Scalars['String']['output'];
  correct: Scalars['Int']['output'];
  mastered: Scalars['Boolean']['output'];
  subject: Scalars['String']['output'];
}

export interface ChapterInput {
  id?: InputMaybe<Scalars['ID']['input']>;
  name: Scalars['String']['input'];
  overview: Scalars['String']['input'];
  subject: Scalars['String']['input'];
}

export interface Course {
  __typename?: 'Course';
  _count: Maybe<CourseCount>;
  createdAt: Scalars['DateTime']['output'];
  currency: Scalars['String']['output'];
  description: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  instructor: User;
  isFeatured: Scalars['Boolean']['output'];
  level: CourseLevel;
  modules: Array<CourseModule>;
  price: Scalars['Float']['output'];
  publishedAt: Maybe<Scalars['DateTime']['output']>;
  slug: Scalars['String']['output'];
  status: CourseStatus;
  thumbnail: Maybe<Scalars['String']['output']>;
  title: Scalars['String']['output'];
  updatedAt: Scalars['DateTime']['output'];
}

export interface CourseCount {
  __typename?: 'CourseCount';
  enrollments: Scalars['Int']['output'];
  modules: Scalars['Int']['output'];
}

export interface CourseCurriculum {
  __typename?: 'CourseCurriculum';
  id: Scalars['ID']['output'];
  modules: Array<CourseCurriculumModule>;
  title: Scalars['String']['output'];
}

export interface CourseCurriculumLesson {
  __typename?: 'CourseCurriculumLesson';
  content: Maybe<Scalars['String']['output']>;
  description: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  isPublished: Scalars['Boolean']['output'];
  title: Scalars['String']['output'];
}

export interface CourseCurriculumModule {
  __typename?: 'CourseCurriculumModule';
  id: Scalars['ID']['output'];
  lessons: Array<CourseCurriculumLesson>;
  title: Scalars['String']['output'];
}

export interface CourseInput {
  currency?: InputMaybe<Scalars['String']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  isFeatured?: InputMaybe<Scalars['Boolean']['input']>;
  level?: InputMaybe<CourseLevel>;
  price?: InputMaybe<Scalars['Float']['input']>;
  slug?: InputMaybe<Scalars['String']['input']>;
  thumbnail?: InputMaybe<Scalars['String']['input']>;
  title: Scalars['String']['input'];
}

export interface CourseLessonInput {
  content: Scalars['String']['input'];
  description?: InputMaybe<Scalars['String']['input']>;
  id: Scalars['ID']['input'];
  isPublished: Scalars['Boolean']['input'];
  title: Scalars['String']['input'];
}

export type CourseLevel = 'ADVANCED' | 'BEGINNER' | 'INTERMEDIATE';

export interface CourseModule {
  __typename?: 'CourseModule';
  course: Course;
  createdAt: Scalars['DateTime']['output'];
  description: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  isPublished: Scalars['Boolean']['output'];
  lessons: Array<Lesson>;
  position: Scalars['Int']['output'];
  title: Scalars['String']['output'];
  updatedAt: Scalars['DateTime']['output'];
}

export interface CourseProgressSummary {
  __typename?: 'CourseProgressSummary';
  completedLessons: Scalars['Int']['output'];
  completion: Scalars['Int']['output'];
  courseId: Scalars['ID']['output'];
  slug: Scalars['String']['output'];
  title: Scalars['String']['output'];
  totalLessons: Scalars['Int']['output'];
}

export type CourseStatus = 'ARCHIVED' | 'DRAFT' | 'PUBLISHED' | 'REVIEW';

export interface DailyAccuracySummary {
  __typename?: 'DailyAccuracySummary';
  accuracy: Scalars['Int']['output'];
  attempts: Scalars['Int']['output'];
  correct: Scalars['Int']['output'];
  date: Scalars['String']['output'];
}

export interface DashboardAnalytics {
  __typename?: 'DashboardAnalytics';
  bookmarkedQuestionCount: Scalars['Int']['output'];
  chapterAccuracy: Array<ChapterAccuracySummary>;
  chaptersMastered: Scalars['Int']['output'];
  correctAnswers: Scalars['Int']['output'];
  dailyAccuracy: Maybe<Scalars['Int']['output']>;
  dailyCorrectAnswers: Scalars['Int']['output'];
  dailyQuestionGoal: Scalars['Int']['output'];
  dailyQuestionsCompleted: Scalars['Int']['output'];
  dailyTrend: Array<DailyAccuracySummary>;
  enrollments: Array<CourseProgressSummary>;
  mockExams: Array<MockExamHistorySummary>;
  overallAccuracy: Maybe<Scalars['Int']['output']>;
  recentActivity: Array<LearningAttempt>;
  studyStreak: Scalars['Int']['output'];
  studyTimeMs: Scalars['Int']['output'];
  subjectAccuracy: Array<AccuracySummary>;
  totalQuestionsAttempted: Scalars['Int']['output'];
}

export interface EntranceSyllabusGroup {
  __typename?: 'EntranceSyllabusGroup';
  description: Scalars['String']['output'];
  groupNumber: Scalars['Int']['output'];
  id: Scalars['ID']['output'];
  image: Scalars['String']['output'];
  isPublished: Scalars['Boolean']['output'];
  position: Scalars['Int']['output'];
  programs: Scalars['String']['output'];
  subjects: Array<EntranceSyllabusSubject>;
  title: Scalars['String']['output'];
}

export interface EntranceSyllabusGroupInput {
  description: Scalars['String']['input'];
  groupNumber: Scalars['Int']['input'];
  image: Scalars['String']['input'];
  id?: InputMaybe<Scalars['ID']['input']>;
  isPublished: Scalars['Boolean']['input'];
  position: Scalars['Int']['input'];
  programs: Scalars['String']['input'];
  subjects: Array<EntranceSyllabusSubjectInput>;
  title: Scalars['String']['input'];
}

export interface EntranceSyllabusSubject {
  __typename?: 'EntranceSyllabusSubject';
  color: Scalars['String']['output'];
  name: Scalars['String']['output'];
  questions: Scalars['Int']['output'];
  topics: Array<EntranceSyllabusTopic>;
}

export interface EntranceSyllabusSubjectInput {
  color: Scalars['String']['input'];
  name: Scalars['String']['input'];
  questions: Scalars['Int']['input'];
  topics: Array<EntranceSyllabusTopicInput>;
}

export interface EntranceSyllabusTopic {
  __typename?: 'EntranceSyllabusTopic';
  coverage: Scalars['String']['output'];
  name: Scalars['String']['output'];
  questions: Maybe<Scalars['Int']['output']>;
}

export interface EntranceSyllabusTopicInput {
  coverage: Scalars['String']['input'];
  name: Scalars['String']['input'];
  questions?: InputMaybe<Scalars['Int']['input']>;
}

export interface LearningAttempt {
  __typename?: 'LearningAttempt';
  chapter: Maybe<Scalars['String']['output']>;
  created_at: Scalars['String']['output'];
  is_correct: Scalars['Boolean']['output'];
  question: Maybe<LearningQuestion>;
  question_id: Maybe<Scalars['ID']['output']>;
  question_stem: Maybe<Scalars['String']['output']>;
  subject: Maybe<Scalars['String']['output']>;
}

export interface LearningBookmark {
  __typename?: 'LearningBookmark';
  question_id: Scalars['ID']['output'];
}

export interface LearningChapter {
  __typename?: 'LearningChapter';
  id: Scalars['ID']['output'];
  name: Scalars['String']['output'];
  overview: Scalars['String']['output'];
  subject: Scalars['String']['output'];
}

export interface LearningData {
  __typename?: 'LearningData';
  attempts: Array<LearningAttempt>;
  attemptsTruncated: Scalars['Boolean']['output'];
  bookmarks: Array<LearningBookmark>;
  chapters: Array<LearningChapter>;
  dailyQuestionGoal: Scalars['Int']['output'];
  isAdmin: Scalars['Boolean']['output'];
  questions: Array<LearningQuestion>;
}

export interface LearningQuestion {
  __typename?: 'LearningQuestion';
  chapter: Scalars['String']['output'];
  correct_index: Maybe<Scalars['Int']['output']>;
  difficulty: Scalars['String']['output'];
  explanation: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  image_url: Maybe<Scalars['String']['output']>;
  is_archived: Scalars['Boolean']['output'];
  options: Array<Scalars['String']['output']>;
  provenance: Scalars['String']['output'];
  source_notes: Maybe<Scalars['String']['output']>;
  source_title: Maybe<Scalars['String']['output']>;
  source_url: Maybe<Scalars['String']['output']>;
  source_year: Maybe<Scalars['Int']['output']>;
  stem: Scalars['String']['output'];
  subject: Scalars['String']['output'];
  visual_prompt: Scalars['String']['output'];
}

export interface Lesson {
  __typename?: 'Lesson';
  content: Maybe<Scalars['String']['output']>;
  createdAt: Scalars['DateTime']['output'];
  description: Maybe<Scalars['String']['output']>;
  duration: Scalars['Int']['output'];
  id: Scalars['ID']['output'];
  isFreePreview: Scalars['Boolean']['output'];
  isPublished: Scalars['Boolean']['output'];
  lessonQuestions: Array<LessonQuestion>;
  module: CourseModule;
  position: Scalars['Int']['output'];
  resources: Array<LessonResource>;
  slug: Scalars['String']['output'];
  title: Scalars['String']['output'];
  type: LessonType;
  updatedAt: Scalars['DateTime']['output'];
  videoUrl: Maybe<Scalars['String']['output']>;
}

export interface LessonDetail {
  __typename?: 'LessonDetail';
  content: Maybe<Scalars['String']['output']>;
  description: Maybe<Scalars['String']['output']>;
  duration: Scalars['Int']['output'];
  id: Scalars['ID']['output'];
  isFreePreview: Scalars['Boolean']['output'];
  isPublished: Scalars['Boolean']['output'];
  module: CourseModule;
  navigation: LessonNavigation;
  relatedQuestions: Array<LearningQuestion>;
  resources: Array<LessonResource>;
  slug: Scalars['String']['output'];
  title: Scalars['String']['output'];
  type: LessonType;
  videoUrl: Maybe<Scalars['String']['output']>;
}

export interface LessonInput {
  content?: InputMaybe<Scalars['String']['input']>;
  description?: InputMaybe<Scalars['String']['input']>;
  duration?: InputMaybe<Scalars['Int']['input']>;
  isFreePreview?: InputMaybe<Scalars['Boolean']['input']>;
  isPublished?: InputMaybe<Scalars['Boolean']['input']>;
  slug?: InputMaybe<Scalars['String']['input']>;
  title: Scalars['String']['input'];
  type?: InputMaybe<LessonType>;
  videoUrl?: InputMaybe<Scalars['String']['input']>;
}

export interface LessonNavigation {
  __typename?: 'LessonNavigation';
  nextLesson: Maybe<LessonSummary>;
  prevLesson: Maybe<LessonSummary>;
}

export interface LessonProgress {
  __typename?: 'LessonProgress';
  completedAt: Maybe<Scalars['DateTime']['output']>;
  id: Scalars['ID']['output'];
  isCompleted: Scalars['Boolean']['output'];
  lastAccessedAt: Scalars['DateTime']['output'];
  lastPosition: Scalars['Int']['output'];
}

export interface LessonQuestion {
  __typename?: 'LessonQuestion';
  createdAt: Scalars['DateTime']['output'];
  id: Scalars['ID']['output'];
  position: Scalars['Int']['output'];
  question: LearningQuestion;
}

export interface LessonResource {
  __typename?: 'LessonResource';
  createdAt: Scalars['DateTime']['output'];
  fileSize: Maybe<Scalars['BigInt']['output']>;
  id: Scalars['ID']['output'];
  mimeType: Maybe<Scalars['String']['output']>;
  title: Scalars['String']['output'];
  type: ResourceType;
  url: Scalars['String']['output'];
}

export interface LessonSummary {
  __typename?: 'LessonSummary';
  id: Scalars['ID']['output'];
  slug: Scalars['String']['output'];
  title: Scalars['String']['output'];
}

export type LessonType = 'ARTICLE' | 'LIVE' | 'PDF' | 'QUIZ' | 'VIDEO';

export interface MockExamAnswerInput {
  examQuestionId: Scalars['ID']['input'];
  selectedIndex: Scalars['Int']['input'];
}

export interface MockExamAnswerResult {
  __typename?: 'MockExamAnswerResult';
  correctIndex: Scalars['Int']['output'];
  examQuestionId: Scalars['ID']['output'];
  explanation: Scalars['String']['output'];
  isCorrect: Maybe<Scalars['Boolean']['output']>;
  questionId: Maybe<Scalars['ID']['output']>;
  selectedIndex: Maybe<Scalars['Int']['output']>;
}

export interface MockExamHistorySummary {
  __typename?: 'MockExamHistorySummary';
  id: Scalars['ID']['output'];
  score: Maybe<Scalars['Int']['output']>;
  startedAt: Scalars['String']['output'];
  submittedAt: Maybe<Scalars['String']['output']>;
  timeSpentMs: Maybe<Scalars['Int']['output']>;
  title: Scalars['String']['output'];
  totalQuestions: Scalars['Int']['output'];
}

export interface MockExamQuestionView {
  __typename?: 'MockExamQuestionView';
  chapter: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  options: Array<Scalars['String']['output']>;
  questionId: Maybe<Scalars['ID']['output']>;
  stem: Scalars['String']['output'];
  subject: Scalars['String']['output'];
}

export interface MockExamResult {
  __typename?: 'MockExamResult';
  attemptId: Scalars['ID']['output'];
  questions: Array<MockExamAnswerResult>;
  score: Scalars['Int']['output'];
  submittedAt: Scalars['String']['output'];
  timeSpentMs: Maybe<Scalars['Int']['output']>;
  totalQuestions: Scalars['Int']['output'];
}

export interface ModuleInput {
  description?: InputMaybe<Scalars['String']['input']>;
  isPublished?: InputMaybe<Scalars['Boolean']['input']>;
  position?: InputMaybe<Scalars['Int']['input']>;
  title: Scalars['String']['input'];
}

export interface Mutation {
  __typename?: 'Mutation';
  archiveQuestion: Scalars['Boolean']['output'];
  createCourse: Course;
  createLesson: Lesson;
  createModule: CourseModule;
  createTodo: Todo;
  deleteCatalogProgram: Scalars['Boolean']['output'];
  deleteChapter: Scalars['Boolean']['output'];
  deleteCourse: Scalars['Boolean']['output'];
  deleteEntranceSyllabusGroup: Scalars['Boolean']['output'];
  deleteLesson: Scalars['Boolean']['output'];
  deleteModule: Scalars['Boolean']['output'];
  deleteQuestion: Scalars['Boolean']['output'];
  deleteTodo: Scalars['ID']['output'];
  endStudySession: Scalars['Boolean']['output'];
  markLessonComplete: LessonProgress;
  publishCourse: Course;
  publishLesson: Lesson;
  reorderLessons: Scalars['Boolean']['output'];
  reorderModules: Scalars['Boolean']['output'];
  saveAttempt: Scalars['Boolean']['output'];
  saveCatalogProgram: Scalars['Boolean']['output'];
  saveChapter: Scalars['Boolean']['output'];
  saveCourseLesson: Scalars['Boolean']['output'];
  saveEntranceSyllabusGroup: Scalars['Boolean']['output'];
  saveQuestion: Scalars['Boolean']['output'];
  setBookmark: Scalars['Boolean']['output'];
  setDailyQuestionGoal: Scalars['Boolean']['output'];
  startMockExam: StartedMockExam;
  startStudySession: StudySessionState;
  submitMockExam: MockExamResult;
  submitPracticeAnswer: AnswerFeedback;
  touchStudySession: StudySessionState;
  updateCourse: Course;
  updateLesson: Lesson;
  updateLessonProgress: LessonProgress;
  updateModule: CourseModule;
  updateTodo: Todo;
}

export interface MutationArchiveQuestionArgs {
  archived: Scalars['Boolean']['input'];
  id: Scalars['ID']['input'];
}

export interface MutationCreateCourseArgs {
  input: CourseInput;
}

export interface MutationCreateLessonArgs {
  input: LessonInput;
  moduleId: Scalars['ID']['input'];
}

export interface MutationCreateModuleArgs {
  courseId: Scalars['ID']['input'];
  input: ModuleInput;
}

export interface MutationCreateTodoArgs {
  title: Scalars['String']['input'];
}

export interface MutationDeleteCatalogProgramArgs {
  id: Scalars['ID']['input'];
}

export interface MutationDeleteChapterArgs {
  id: Scalars['ID']['input'];
}

export interface MutationDeleteCourseArgs {
  id: Scalars['ID']['input'];
}

export interface MutationDeleteEntranceSyllabusGroupArgs {
  id: Scalars['ID']['input'];
}

export interface MutationDeleteLessonArgs {
  id: Scalars['ID']['input'];
}

export interface MutationDeleteModuleArgs {
  id: Scalars['ID']['input'];
}

export interface MutationDeleteQuestionArgs {
  id: Scalars['ID']['input'];
}

export interface MutationDeleteTodoArgs {
  id: Scalars['ID']['input'];
}

export interface MutationEndStudySessionArgs {
  sessionId: Scalars['ID']['input'];
}

export interface MutationMarkLessonCompleteArgs {
  lessonId: Scalars['ID']['input'];
}

export interface MutationPublishCourseArgs {
  id: Scalars['ID']['input'];
}

export interface MutationPublishLessonArgs {
  id: Scalars['ID']['input'];
}

export interface MutationReorderLessonsArgs {
  lessonIds: Array<Scalars['ID']['input']>;
  moduleId: Scalars['ID']['input'];
}

export interface MutationReorderModulesArgs {
  courseId: Scalars['ID']['input'];
  moduleIds: Array<Scalars['ID']['input']>;
}

export interface MutationSaveAttemptArgs {
  questionId: Scalars['ID']['input'];
  selectedIndex: Scalars['Int']['input'];
}

export interface MutationSaveCatalogProgramArgs {
  input: CatalogProgramInput;
}

export interface MutationSaveChapterArgs {
  input: ChapterInput;
}

export interface MutationSaveCourseLessonArgs {
  input: CourseLessonInput;
}

export interface MutationSaveEntranceSyllabusGroupArgs {
  input: EntranceSyllabusGroupInput;
}

export interface MutationSaveQuestionArgs {
  input: QuestionInput;
}

export interface MutationSetBookmarkArgs {
  questionId: Scalars['ID']['input'];
  saved: Scalars['Boolean']['input'];
}

export interface MutationSetDailyQuestionGoalArgs {
  target: Scalars['Int']['input'];
}

export interface MutationStartMockExamArgs {
  questionCount: Scalars['Int']['input'];
}

export interface MutationStartStudySessionArgs {
  sessionType?: InputMaybe<StudySessionKind>;
}

export interface MutationSubmitMockExamArgs {
  answers: Array<MockExamAnswerInput>;
  attemptId: Scalars['ID']['input'];
}

export interface MutationSubmitPracticeAnswerArgs {
  questionId: Scalars['ID']['input'];
  selectedIndex: Scalars['Int']['input'];
  timeSpentMs?: InputMaybe<Scalars['Int']['input']>;
}

export interface MutationTouchStudySessionArgs {
  sessionId: Scalars['ID']['input'];
}

export interface MutationUpdateCourseArgs {
  id: Scalars['ID']['input'];
  input: CourseInput;
}

export interface MutationUpdateLessonArgs {
  id: Scalars['ID']['input'];
  input: LessonInput;
}

export interface MutationUpdateLessonProgressArgs {
  lessonId: Scalars['ID']['input'];
  position: Scalars['Int']['input'];
}

export interface MutationUpdateModuleArgs {
  id: Scalars['ID']['input'];
  input: ModuleInput;
}

export interface MutationUpdateTodoArgs {
  completed?: InputMaybe<Scalars['Boolean']['input']>;
  id: Scalars['ID']['input'];
  title?: InputMaybe<Scalars['String']['input']>;
}

export interface Query {
  __typename?: 'Query';
  adminCatalogPrograms: Array<CatalogProgram>;
  adminCourseCurriculum: Maybe<CourseCurriculum>;
  adminCourseDetail: Maybe<Course>;
  adminCourses: Array<Course>;
  adminEntranceSyllabusGroups: Array<EntranceSyllabusGroup>;
  adminLessonDetail: Maybe<LessonDetail>;
  attemptHistory: AttemptHistoryPage;
  catalogProgram: Maybe<CatalogProgram>;
  catalogPrograms: Array<CatalogProgram>;
  courseBySlug: Maybe<Course>;
  courseCurriculum: Maybe<CourseCurriculum>;
  dashboardAnalytics: DashboardAnalytics;
  entranceSyllabusGroups: Array<EntranceSyllabusGroup>;
  learningData: LearningData;
  lessonBySlug: Maybe<LessonDetail>;
  myLessonProgress: Maybe<LessonProgress>;
  publishedCourses: Array<Course>;
  questionFeedback: Maybe<AnswerFeedback>;
  todos: Array<Todo>;
}

export interface QueryAdminCourseCurriculumArgs {
  slug: Scalars['String']['input'];
}

export interface QueryAdminCourseDetailArgs {
  id: Scalars['ID']['input'];
}

export interface QueryAdminLessonDetailArgs {
  id: Scalars['ID']['input'];
}

export interface QueryAttemptHistoryArgs {
  limit: Scalars['Int']['input'];
  offset: Scalars['Int']['input'];
}

export interface QueryCatalogProgramArgs {
  slug: Scalars['String']['input'];
}

export interface QueryCourseBySlugArgs {
  slug: Scalars['String']['input'];
}

export interface QueryCourseCurriculumArgs {
  slug: Scalars['String']['input'];
}

export interface QueryDashboardAnalyticsArgs {
  range?: InputMaybe<Scalars['String']['input']>;
  timeZone?: InputMaybe<Scalars['String']['input']>;
}

export interface QueryLessonBySlugArgs {
  courseSlug: Scalars['String']['input'];
  lessonSlug: Scalars['String']['input'];
}

export interface QueryMyLessonProgressArgs {
  lessonId: Scalars['ID']['input'];
}

export interface QueryQuestionFeedbackArgs {
  questionId: Scalars['ID']['input'];
}

export interface QuestionInput {
  chapter: Scalars['String']['input'];
  correct_index: Scalars['Int']['input'];
  difficulty: Scalars['String']['input'];
  explanation: Scalars['String']['input'];
  id?: InputMaybe<Scalars['ID']['input']>;
  options: Array<Scalars['String']['input']>;
  provenance: Scalars['String']['input'];
  source_notes?: InputMaybe<Scalars['String']['input']>;
  source_title?: InputMaybe<Scalars['String']['input']>;
  source_url?: InputMaybe<Scalars['String']['input']>;
  source_year?: InputMaybe<Scalars['Int']['input']>;
  stem: Scalars['String']['input'];
  subject: Scalars['String']['input'];
  visual_prompt?: InputMaybe<Scalars['String']['input']>;
}

export type ResourceType = 'DOCUMENT' | 'IMAGE' | 'LINK' | 'PDF' | 'VIDEO';

export interface StartedMockExam {
  __typename?: 'StartedMockExam';
  attemptId: Scalars['ID']['output'];
  durationSeconds: Scalars['Int']['output'];
  examId: Scalars['ID']['output'];
  questions: Array<MockExamQuestionView>;
  startedAt: Scalars['String']['output'];
  title: Scalars['String']['output'];
}

export type StudySessionKind = 'LEARNING' | 'LESSON' | 'MOCK_EXAM' | 'PRACTICE';

export interface StudySessionState {
  __typename?: 'StudySessionState';
  durationMs: Scalars['Int']['output'];
  id: Scalars['ID']['output'];
  startedAt: Scalars['String']['output'];
}

export interface Todo {
  __typename?: 'Todo';
  completed: Scalars['Boolean']['output'];
  createdAt: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  title: Scalars['String']['output'];
  updatedAt: Scalars['String']['output'];
}

export interface User {
  __typename?: 'User';
  id: Scalars['ID']['output'];
  image: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
}

export type PublishedCoursesQueryVariables = Exact<{ [key: string]: never }>;

export type PublishedCoursesQueryResult = {
  __typename?: 'Query';
  publishedCourses: Array<{
    __typename?: 'Course';
    id: string;
    title: string;
    slug: string;
    description: string | null;
    thumbnail: string | null;
    level: CourseLevel;
    status: CourseStatus;
    isFeatured: boolean;
    publishedAt: string | null;
    instructor: {
      __typename?: 'User';
      id: string;
      name: string;
      image: string | null;
    };
  }>;
};

export type CourseDetailQueryVariables = Exact<{
  slug: Scalars['String']['input'];
}>;

export type CourseDetailQueryResult = {
  __typename?: 'Query';
  courseBySlug: {
    __typename?: 'Course';
    id: string;
    title: string;
    slug: string;
    description: string | null;
    thumbnail: string | null;
    level: CourseLevel;
    status: CourseStatus;
    price: number;
    currency: string;
    isFeatured: boolean;
    publishedAt: string | null;
    instructor: {
      __typename?: 'User';
      id: string;
      name: string;
      image: string | null;
    };
    modules: Array<{
      __typename?: 'CourseModule';
      id: string;
      title: string;
      description: string | null;
      position: number;
      isPublished: boolean;
      lessons: Array<{
        __typename?: 'Lesson';
        id: string;
        title: string;
        slug: string;
        type: LessonType;
        duration: number;
        position: number;
        isPublished: boolean;
        isFreePreview: boolean;
      }>;
    }>;
  } | null;
};

export type LessonDetailQueryVariables = Exact<{
  courseSlug: Scalars['String']['input'];
  lessonSlug: Scalars['String']['input'];
}>;

export type LessonDetailQueryResult = {
  __typename?: 'Query';
  lessonBySlug: {
    __typename?: 'LessonDetail';
    id: string;
    title: string;
    slug: string;
    description: string | null;
    type: LessonType;
    content: string | null;
    videoUrl: string | null;
    duration: number;
    isPublished: boolean;
    isFreePreview: boolean;
    module: {
      __typename?: 'CourseModule';
      id: string;
      title: string;
      course: {
        __typename?: 'Course';
        id: string;
        title: string;
        slug: string;
      };
    };
    resources: Array<{
      __typename?: 'LessonResource';
      id: string;
      title: string;
      type: ResourceType;
      url: string;
      fileSize: any | null;
      mimeType: string | null;
    }>;
    relatedQuestions: Array<{
      __typename?: 'LearningQuestion';
      id: string;
      stem: string;
      options: Array<string>;
      difficulty: string;
      subject: string;
      chapter: string;
    }>;
    navigation: {
      __typename?: 'LessonNavigation';
      prevLesson: {
        __typename?: 'LessonSummary';
        id: string;
        title: string;
        slug: string;
      } | null;
      nextLesson: {
        __typename?: 'LessonSummary';
        id: string;
        title: string;
        slug: string;
      } | null;
    };
  } | null;
};

export type MyLessonProgressQueryVariables = Exact<{
  lessonId: Scalars['ID']['input'];
}>;

export type MyLessonProgressQueryResult = {
  __typename?: 'Query';
  myLessonProgress: {
    __typename?: 'LessonProgress';
    id: string;
    isCompleted: boolean;
    completedAt: string | null;
    lastPosition: number;
    lastAccessedAt: string;
  } | null;
};

export type MarkLessonCompleteMutationVariables = Exact<{
  lessonId: Scalars['ID']['input'];
}>;

export type MarkLessonCompleteMutationResult = {
  __typename?: 'Mutation';
  markLessonComplete: {
    __typename?: 'LessonProgress';
    id: string;
    isCompleted: boolean;
    completedAt: string | null;
  };
};

export type UpdateLessonProgressMutationVariables = Exact<{
  lessonId: Scalars['ID']['input'];
  position: Scalars['Int']['input'];
}>;

export type UpdateLessonProgressMutationResult = {
  __typename?: 'Mutation';
  updateLessonProgress: {
    __typename?: 'LessonProgress';
    id: string;
    lastPosition: number;
    lastAccessedAt: string;
  };
};

export type AdminCoursesQueryVariables = Exact<{ [key: string]: never }>;

export type AdminCoursesQueryResult = {
  __typename?: 'Query';
  adminCourses: Array<{
    __typename?: 'Course';
    id: string;
    title: string;
    slug: string;
    description: string | null;
    thumbnail: string | null;
    level: CourseLevel;
    status: CourseStatus;
    isFeatured: boolean;
    publishedAt: string | null;
    createdAt: string;
    updatedAt: string;
    instructor: { __typename?: 'User'; id: string; name: string };
    _count: {
      __typename?: 'CourseCount';
      modules: number;
      enrollments: number;
    } | null;
  }>;
};

export type AdminCourseDetailQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;

export type AdminCourseDetailQueryResult = {
  __typename?: 'Query';
  adminCourseDetail: {
    __typename?: 'Course';
    id: string;
    title: string;
    slug: string;
    description: string | null;
    thumbnail: string | null;
    level: CourseLevel;
    status: CourseStatus;
    price: number;
    currency: string;
    isFeatured: boolean;
    publishedAt: string | null;
    createdAt: string;
    updatedAt: string;
    instructor: { __typename?: 'User'; id: string; name: string };
    modules: Array<{
      __typename?: 'CourseModule';
      id: string;
      title: string;
      description: string | null;
      position: number;
      isPublished: boolean;
      createdAt: string;
      updatedAt: string;
      lessons: Array<{
        __typename?: 'Lesson';
        id: string;
        title: string;
        slug: string;
        type: LessonType;
        duration: number;
        position: number;
        isPublished: boolean;
        isFreePreview: boolean;
        createdAt: string;
        updatedAt: string;
      }>;
    }>;
  } | null;
};

export type AdminLessonDetailQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;

export type AdminLessonDetailQueryResult = {
  __typename?: 'Query';
  adminLessonDetail: {
    __typename?: 'LessonDetail';
    id: string;
    title: string;
    slug: string;
    description: string | null;
    type: LessonType;
    content: string | null;
    videoUrl: string | null;
    duration: number;
    isPublished: boolean;
    isFreePreview: boolean;
    module: {
      __typename?: 'CourseModule';
      id: string;
      title: string;
      course: {
        __typename?: 'Course';
        id: string;
        title: string;
        slug: string;
      };
    };
    resources: Array<{
      __typename?: 'LessonResource';
      id: string;
      title: string;
      type: ResourceType;
      url: string;
      fileSize: any | null;
      mimeType: string | null;
    }>;
    relatedQuestions: Array<{
      __typename?: 'LearningQuestion';
      id: string;
      stem: string;
      difficulty: string;
      subject: string;
      chapter: string;
    }>;
  } | null;
};

export type CreateCourseMutationVariables = Exact<{
  input: CourseInput;
}>;

export type CreateCourseMutationResult = {
  __typename?: 'Mutation';
  createCourse: {
    __typename?: 'Course';
    id: string;
    title: string;
    slug: string;
  };
};

export type UpdateCourseMutationVariables = Exact<{
  id: Scalars['ID']['input'];
  input: CourseInput;
}>;

export type UpdateCourseMutationResult = {
  __typename?: 'Mutation';
  updateCourse: {
    __typename?: 'Course';
    id: string;
    title: string;
    slug: string;
    updatedAt: string;
  };
};

export type DeleteCourseMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;

export type DeleteCourseMutationResult = {
  __typename?: 'Mutation';
  deleteCourse: boolean;
};

export type PublishCourseMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;

export type PublishCourseMutationResult = {
  __typename?: 'Mutation';
  publishCourse: {
    __typename?: 'Course';
    id: string;
    status: CourseStatus;
    publishedAt: string | null;
  };
};

export type CreateModuleMutationVariables = Exact<{
  courseId: Scalars['ID']['input'];
  input: ModuleInput;
}>;

export type CreateModuleMutationResult = {
  __typename?: 'Mutation';
  createModule: {
    __typename?: 'CourseModule';
    id: string;
    title: string;
    position: number;
  };
};

export type UpdateModuleMutationVariables = Exact<{
  id: Scalars['ID']['input'];
  input: ModuleInput;
}>;

export type UpdateModuleMutationResult = {
  __typename?: 'Mutation';
  updateModule: {
    __typename?: 'CourseModule';
    id: string;
    title: string;
    updatedAt: string;
  };
};

export type DeleteModuleMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;

export type DeleteModuleMutationResult = {
  __typename?: 'Mutation';
  deleteModule: boolean;
};

export type ReorderModulesMutationVariables = Exact<{
  courseId: Scalars['ID']['input'];
  moduleIds: Array<Scalars['ID']['input']> | Scalars['ID']['input'];
}>;

export type ReorderModulesMutationResult = {
  __typename?: 'Mutation';
  reorderModules: boolean;
};

export type CreateLessonMutationVariables = Exact<{
  moduleId: Scalars['ID']['input'];
  input: LessonInput;
}>;

export type CreateLessonMutationResult = {
  __typename?: 'Mutation';
  createLesson: {
    __typename?: 'Lesson';
    id: string;
    title: string;
    slug: string;
  };
};

export type UpdateLessonMutationVariables = Exact<{
  id: Scalars['ID']['input'];
  input: LessonInput;
}>;

export type UpdateLessonMutationResult = {
  __typename?: 'Mutation';
  updateLesson: {
    __typename?: 'Lesson';
    id: string;
    title: string;
    updatedAt: string;
  };
};

export type DeleteLessonMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;

export type DeleteLessonMutationResult = {
  __typename?: 'Mutation';
  deleteLesson: boolean;
};

export type ReorderLessonsMutationVariables = Exact<{
  moduleId: Scalars['ID']['input'];
  lessonIds: Array<Scalars['ID']['input']> | Scalars['ID']['input'];
}>;

export type ReorderLessonsMutationResult = {
  __typename?: 'Mutation';
  reorderLessons: boolean;
};

export type PublishLessonMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;

export type PublishLessonMutationResult = {
  __typename?: 'Mutation';
  publishLesson: {
    __typename?: 'Lesson';
    id: string;
    isPublished: boolean;
    updatedAt: string;
  };
};
