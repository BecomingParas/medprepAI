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
  SUBMIT_MOCK_EXAM_MUTATION,
  QUESTION_FEEDBACK_QUERY,
  ATTEMPT_HISTORY_QUERY,
} from '@sass-project/contracts';
import { graphqlRequest } from '@/lib/graphql-client';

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

export function optionsOf(question: Question): string[] {
  return question.options;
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
