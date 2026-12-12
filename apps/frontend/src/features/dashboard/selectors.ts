import type { LearningData } from '@/lib/learning';

export type LearningAttempt = LearningData['attempts'][number];

export type SubjectSummary = {
  subject: string;
  attempts: number;
  correct: number;
  accuracy: number;
  accuracyRatio: number;
};

export type ChapterSummary = {
  subject: string;
  chapter: string;
  attempts: number;
  correct: number;
  accuracy: number;
  accuracyRatio: number;
};

export function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function summarizeSubjects(attempts: LearningAttempt[]): SubjectSummary[] {
  const summaries = new Map<string, SubjectSummary>();

  for (const attempt of attempts) {
    const subject = attempt.question?.subject;
    if (!subject) continue;

    const summary = summaries.get(subject) ?? {
      subject,
      attempts: 0,
      correct: 0,
      accuracy: 0,
      accuracyRatio: 0,
    };
    summary.attempts += 1;
    summary.correct += Number(attempt.is_correct);
    summary.accuracyRatio = summary.correct / summary.attempts;
    summary.accuracy = Math.round(summary.accuracyRatio * 100);
    summaries.set(subject, summary);
  }

  return ['Physics', 'Chemistry', 'Biology'].map(
    (subject) =>
      summaries.get(subject) ?? {
        subject,
        attempts: 0,
        correct: 0,
        accuracy: 0,
        accuracyRatio: 0,
      },
  );
}

export function summarizeChapters(attempts: LearningAttempt[]): ChapterSummary[] {
  const summaries = new Map<string, ChapterSummary>();

  for (const attempt of attempts) {
    const question = attempt.question;
    if (!question) continue;

    const key = `${question.subject}\u0000${question.chapter}`;
    const summary = summaries.get(key) ?? {
      subject: question.subject,
      chapter: question.chapter,
      attempts: 0,
      correct: 0,
      accuracy: 0,
      accuracyRatio: 0,
    };
    summary.attempts += 1;
    summary.correct += Number(attempt.is_correct);
    summary.accuracyRatio = summary.correct / summary.attempts;
    summary.accuracy = Math.round(summary.accuracyRatio * 100);
    summaries.set(key, summary);
  }

  return [...summaries.values()];
}

export function getStudyStreak(
  attempts: LearningAttempt[],
  now = new Date(),
): number {
  const days = new Set(
    attempts.map((attempt) => localDateKey(new Date(attempt.created_at))),
  );
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (!days.has(localDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  while (days.has(localDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function getGreeting(hour = new Date().getHours()): string {
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}
