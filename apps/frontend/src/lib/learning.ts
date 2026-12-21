import { queryOptions } from '@tanstack/react-query';
import {
  LEARNING_DATA_QUERY,
  SAVE_ATTEMPT_MUTATION,
  SUBMIT_PRACTICE_ANSWER_MUTATION,
  DASHBOARD_ANALYTICS_QUERY,
  SET_BOOKMARK_MUTATION,
  SET_DAILY_QUESTION_GOAL_MUTATION,
  ARCHIVE_QUESTION_MUTATION,
  START_STUDY_SESSION_MUTATION,
  TOUCH_STUDY_SESSION_MUTATION,
  END_STUDY_SESSION_MUTATION,
  START_MOCK_EXAM_MUTATION,
  START_MEC_GROUP_I_MOCK_EXAM_MUTATION,
  MEC_LEARNING_MODULE_QUERY,
  ADMIN_MEC_LEARNING_MODULE_QUERY,
  SAVE_MEC_LEARNING_SECTION_MUTATION,
  SET_MEC_LEARNING_MODULE_STATUS_MUTATION,
  SET_MEC_LEARNING_SECTION_STATE_MUTATION,
  MEC_LEARNING_SYLLABUS_QUERY,
  SUBMIT_MOCK_EXAM_MUTATION,
  MEC_GROUP_I_SYLLABUS_QUERY,
  QUESTION_FEEDBACK_QUERY,
  ATTEMPT_HISTORY_QUERY,
} from '@sass-project/contracts';
import { graphqlRequest } from '@/lib/graphql-client';
import type { LearningSyllabusSubject } from '@/features/learning/data/syllabus';

type LearningQuestion = {
  id: string;
  subject: string;
  chapter: string;
  difficulty: string;
  stem: string;
  options: string[];
  correct_index: number | null;
  explanation: string | null;
  is_archived: boolean;
  image_url: string | null;
  provenance: string;
  source_title: string | null;
  source_url: string | null;
  source_year: number | null;
  source_notes: string | null;
  source_exam: string | null;
  source_set: string | null;
  source_question_number: string | null;
  source_origin: string | null;
  cognitive_level: string | null;
  review_status: string;
  mec_topic_code: string | null;
};

export type LearningData = {
  questions: LearningQuestion[];
  attempts: {
    question_id: string | null;
    is_correct: boolean;
    created_at: string;
    subject: string | null;
    chapter: string | null;
    question_stem: string | null;
    question: {
      id: string;
      subject: string;
      chapter: string;
      stem: string;
    } | null;
  }[];
  attemptsTruncated: boolean;
  bookmarks: { question_id: string }[];
  chapters: { id: string; subject: string; name: string; overview: string }[];
  isAdmin: boolean;
  canManageUsers: boolean;
  roleKeys: string[];
  permissions: string[];
  dailyQuestionGoal: number;
};

async function readLearning(): Promise<LearningData> {
  const result = await graphqlRequest<{ learningData: LearningData }>(LEARNING_DATA_QUERY);
  return result.learningData;
}

export const learningOptions = () =>
  queryOptions({
    queryKey: ['learning'],
    queryFn: readLearning,
    staleTime: 30_000,
  });

export type Question = LearningData['questions'][number];

export type MecLearningSectionState = {
  isBookmarked: boolean;
  isCompleted: boolean;
  completedAt: string | null;
  note: string | null;
  lastAccessedAt: string;
};

export type MecLearningResource = {
  id: string;
  type: 'FIGURE' | 'REFERENCE' | 'EXTERNAL_LINK';
  title: string;
  url: string | null;
  citation: string | null;
  caption: string | null;
  altText: string | null;
  attribution: string | null;
  license: string | null;
  isVerified: boolean;
  position: number;
};

export type MecLearningModule = {
  id: string;
  title: string;
  introduction: string;
  status: 'DRAFT' | 'IN_REVIEW' | 'PUBLISHED';
  reviewNotes: string | null;
  resources: MecLearningResource[];
  sections: {
    id: string;
    slug: string;
    title: string;
    definition: string;
    studyNotes: string;
    examFocus: string;
    commonMisconceptions: string;
    position: number;
    objectives: {
      id: string;
      code: string;
      statement: string;
      position: number;
      questions: Question[];
    }[];
    resources: MecLearningResource[];
    comparisonTables: {
      id: string;
      title: string;
      leftHeading: string;
      rightHeading: string;
      rows: {
        id: string;
        criterion: string;
        leftValue: string;
        rightValue: string;
        position: number;
      }[];
    }[];
    flashcards: { id: string; front: string; back: string; position: number }[];
    state: MecLearningSectionState | null;
  }[];
};

export function optionsOf(question: Question): string[] {
  return question.options;
}

export type MecGroupISyllabus = {
  revisionCode: string;
  authority: string;
  title: string;
  revisionLabel: string;
  effectiveDate: string;
  questionCount: number;
  durationSeconds: number;
  correctMark: number;
  incorrectMark: number;
  unansweredMark: number;
  recallPercent: number;
  understandingPercent: number;
  applicationPercent: number;
  nodes: {
    nodeCode: string;
    type: string;
    name: string;
    summary: string;
    questionCount: number | null;
    parentCode: string | null;
    position: number;
  }[];
};

export async function readMecGroupISyllabus(): Promise<MecGroupISyllabus | null> {
  const result = await graphqlRequest<{
    mecGroupISyllabus: MecGroupISyllabus | null;
  }>(MEC_GROUP_I_SYLLABUS_QUERY);
  return result.mecGroupISyllabus;
}

export const mecGroupISyllabusOptions = () =>
  queryOptions({
    queryKey: ['mec-group-i-syllabus'],
    queryFn: readMecGroupISyllabus,
    staleTime: 60_000,
  });

export async function readMecLearningSyllabus(): Promise<
  LearningSyllabusSubject[]
> {
  const result = await graphqlRequest<{
    mecLearningSyllabus: LearningSyllabusSubject[];
  }>(MEC_LEARNING_SYLLABUS_QUERY);
  return result.mecLearningSyllabus;
}

export const mecLearningSyllabusOptions = () =>
  queryOptions({
    queryKey: ['mec-learning-syllabus'],
    queryFn: readMecLearningSyllabus,
    staleTime: 60_000,
  });

export async function readMecLearningModule(
  unitNodeCode: string,
  admin = false,
): Promise<MecLearningModule | null> {
  if (admin) {
    const result = await graphqlRequest<{
      adminMecLearningModule: MecLearningModule | null;
    }>(ADMIN_MEC_LEARNING_MODULE_QUERY, { unitNodeCode });
    return result.adminMecLearningModule;
  }
  const result = await graphqlRequest<{
    mecLearningModule: MecLearningModule | null;
  }>(MEC_LEARNING_MODULE_QUERY, { unitNodeCode });
  return result.mecLearningModule;
}

export const mecLearningModuleOptions = (
  unitNodeCode: string,
  admin = false,
) =>
  queryOptions({
    queryKey: ['mec-learning-module', unitNodeCode, admin],
    queryFn: () => readMecLearningModule(unitNodeCode, admin),
    staleTime: 30_000,
  });

export async function saveMecLearningSection(input: {
  id: string;
  title: string;
  definition: string;
  studyNotes: string;
  examFocus: string;
  commonMisconceptions: string;
}): Promise<void> {
  await graphqlRequest<{ saveMecLearningSection: boolean }>(
    SAVE_MEC_LEARNING_SECTION_MUTATION,
    { input },
  );
}

export async function setMecLearningModuleStatus(
  unitNodeCode: string,
  status: MecLearningModule['status'],
): Promise<void> {
  await graphqlRequest<{ setMecLearningModuleStatus: boolean }>(
    SET_MEC_LEARNING_MODULE_STATUS_MUTATION,
    { unitNodeCode, status },
  );
}

export async function setMecLearningSectionState(input: {
  sectionId: string;
  isBookmarked?: boolean;
  isCompleted?: boolean;
  note?: string;
}): Promise<MecLearningSectionState> {
  const result = await graphqlRequest<{
    setMecLearningSectionState: MecLearningSectionState;
  }>(SET_MEC_LEARNING_SECTION_STATE_MUTATION, input);
  return result.setMecLearningSectionState;
}

export type DashboardAnalytics = {
  totalQuestionsAttempted: number;
  correctAnswers: number;
  overallAccuracy: number | null;
  subjectAccuracy: { name: string; attempts: number; correct: number; accuracy: number }[];
  chapterAccuracy: {
    subject: string;
    chapter: string;
    attempts: number;
    correct: number;
    accuracy: number;
    mastered: boolean;
  }[];
  mecTopicAccuracy: {
    topicCode: string;
    attempts: number;
    correct: number;
    accuracy: number;
  }[];
  cognitiveLevelAccuracy: {
    level: string;
    attempts: number;
    correct: number;
    accuracy: number;
  }[];
  chaptersMastered: number;
  dailyQuestionGoal: number;
  dailyQuestionsCompleted: number;
  dailyCorrectAnswers: number;
  dailyAccuracy: number | null;
  studyStreak: number;
  studyTimeMs: number;
  dailyTrend: { date: string; attempts: number; correct: number; accuracy: number }[];
  recentActivity: LearningData['attempts'];
  bookmarkedQuestionCount: number;
  enrollments: {
    courseId: string;
    title: string;
    slug: string;
    completedLessons: number;
    totalLessons: number;
    completion: number;
  }[];
  mockExams: {
    id: string;
    title: string;
    score: number | null;
    scoreValue: number;
    blueprintCode: string | null;
    totalQuestions: number;
    startedAt: string;
    submittedAt: string | null;
    timeSpentMs: number | null;
  }[];
};

export async function readDashboardAnalytics(
  range: '7d' | '30d' | 'all' = 'all',
): Promise<DashboardAnalytics> {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const result = await graphqlRequest<{
    dashboardAnalytics: DashboardAnalytics;
  }>(DASHBOARD_ANALYTICS_QUERY, { range, timeZone });
  return result.dashboardAnalytics;
}

export const dashboardAnalyticsOptions = (
  range: '7d' | '30d' | 'all' = 'all',
) =>
  queryOptions({
    queryKey: ['dashboard-analytics', range],
    queryFn: () => readDashboardAnalytics(range),
    staleTime: 30_000,
  });

export async function saveAttempt(questionId: string, selectedIndex: number): Promise<void> {
  await graphqlRequest<{ saveAttempt: boolean }>(SAVE_ATTEMPT_MUTATION, { questionId, selectedIndex });
}

export async function submitPracticeAnswer(
  questionId: string,
  selectedIndex: number,
  timeSpentMs: number,
): Promise<{ is_correct: boolean; correct_index: number; explanation: string }> {
  const result = await graphqlRequest<{
    submitPracticeAnswer: {
      is_correct: boolean;
      correct_index: number;
      explanation: string;
    };
  }>(SUBMIT_PRACTICE_ANSWER_MUTATION, { questionId, selectedIndex, timeSpentMs });
  return result.submitPracticeAnswer;
}

export type AnswerFeedback = {
  is_correct: boolean;
  correct_index: number;
  explanation: string;
};

export async function readAttemptHistory(
  limit: number,
  offset: number,
): Promise<{ attempts: LearningData['attempts']; hasMore: boolean }> {
  const result = await graphqlRequest<{
    attemptHistory: { attempts: LearningData['attempts']; hasMore: boolean };
  }>(ATTEMPT_HISTORY_QUERY, { limit, offset });
  return result.attemptHistory;
}

export async function readQuestionFeedback(
  questionId: string,
): Promise<AnswerFeedback | null> {
  const result = await graphqlRequest<{
    questionFeedback: AnswerFeedback | null;
  }>(QUESTION_FEEDBACK_QUERY, { questionId });
  return result.questionFeedback;
}

export async function archiveQuestion(id: string, archived: boolean): Promise<void> {
  await graphqlRequest<{ archiveQuestion: boolean }>(
    ARCHIVE_QUESTION_MUTATION,
    { id, archived },
  );
}

export type StudySessionState = {
  id: string;
  startedAt: string;
  durationMs: number;
};

export async function startStudySession(
  sessionType: 'LEARNING' | 'PRACTICE' | 'LESSON' | 'MOCK_EXAM',
): Promise<StudySessionState> {
  const result = await graphqlRequest<{
    startStudySession: StudySessionState;
  }>(START_STUDY_SESSION_MUTATION, { sessionType });
  return result.startStudySession;
}

export async function touchStudySession(
  sessionId: string,
): Promise<StudySessionState> {
  const result = await graphqlRequest<{
    touchStudySession: StudySessionState;
  }>(TOUCH_STUDY_SESSION_MUTATION, { sessionId });
  return result.touchStudySession;
}

export async function endStudySession(sessionId: string): Promise<void> {
  await graphqlRequest<{ endStudySession: boolean }>(
    END_STUDY_SESSION_MUTATION,
    { sessionId },
  );
}

export type StartedMockExam = {
  attemptId: string;
  examId: string;
  title: string;
  durationSeconds: number;
  startedAt: string;
  blueprintCode: string | null;
  syllabusRevisionCode: string | null;
  correctMark: number | null;
  incorrectMark: number | null;
  unansweredMark: number | null;
  recallPercent: number | null;
  understandingPercent: number | null;
  applicationPercent: number | null;
  questions: {
    id: string;
    questionId: string | null;
    subject: string;
    chapter: string;
    stem: string;
    options: string[];
  }[];
};

export type MockExamResult = {
  attemptId: string;
  score: number;
  scoreValue: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  totalQuestions: number;
  submittedAt: string;
  timeSpentMs: number | null;
  questions: {
    examQuestionId: string;
    questionId: string | null;
    selectedIndex: number | null;
    isCorrect: boolean | null;
    correctIndex: number;
    explanation: string;
  }[];
};

export async function startMockExam(
  questionCount: number,
): Promise<StartedMockExam> {
  const result = await graphqlRequest<{ startMockExam: StartedMockExam }>(
    START_MOCK_EXAM_MUTATION,
    { questionCount },
  );
  return result.startMockExam;
}

export async function startMecGroupIMockExam(): Promise<StartedMockExam> {
  const result = await graphqlRequest<{
    startMecGroupIMockExam: StartedMockExam;
  }>(START_MEC_GROUP_I_MOCK_EXAM_MUTATION);
  return result.startMecGroupIMockExam;
}

export async function submitMockExam(
  attemptId: string,
  answers: { examQuestionId: string; selectedIndex: number }[],
): Promise<MockExamResult> {
  const result = await graphqlRequest<{ submitMockExam: MockExamResult }>(
    SUBMIT_MOCK_EXAM_MUTATION,
    { attemptId, answers },
  );
  return result.submitMockExam;
}

export async function setBookmark(questionId: string, saved: boolean): Promise<void> {
  await graphqlRequest<{ setBookmark: boolean }>(SET_BOOKMARK_MUTATION, { questionId, saved });
}

export async function setDailyQuestionGoal(target: number): Promise<void> {
  await graphqlRequest<{ setDailyQuestionGoal: boolean }>(
    SET_DAILY_QUESTION_GOAL_MUTATION,
    { target },
  );
}
