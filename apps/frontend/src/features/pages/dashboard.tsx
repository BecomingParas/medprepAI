'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  BookOpenCheck,
  Clock3,
  Flame,
  Percent,
  Trophy,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { dashboardAnalyticsOptions } from '@/lib/learning';
import {
  AiTutorCard,
  ContinueLearning,
  LearningGoals,
  RecentActivity,
  SubjectPerformance,
  WeakAreas,
} from '@/features/dashboard/components/DashboardSections';
import { MetricCard } from '@/features/dashboard/components/MetricCard';
import {
  getGreeting,
  type ChapterSummary,
  type SubjectSummary,
} from '@/features/dashboard/selectors';

function formatStudyTime(milliseconds: number): string {
  const minutes = Math.floor(milliseconds / 60_000);
  const hours = Math.floor(minutes / 60);
  return hours ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}

export default function Dashboard() {
  const { data: analytics } = useSuspenseQuery(dashboardAnalyticsOptions('all'));
  const { user } = useAuth();
  const [todayLabel, setTodayLabel] = useState('');
  const [greeting, setGreeting] = useState('Welcome back');

  useEffect(() => {
    const now = new Date();
    setTodayLabel(
      new Intl.DateTimeFormat(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }).format(now),
    );
    setGreeting(getGreeting(now.getHours()));
  }, []);

  const subjects: SubjectSummary[] = useMemo(
    () =>
      [...new Set([
        'Physics',
        'Chemistry',
        'Biology',
        ...analytics.subjectAccuracy.map((entry) => entry.name),
      ])].map((subject) => {
        const summary = analytics.subjectAccuracy.find(
          (entry) => entry.name === subject,
        );
        const attempts = summary?.attempts ?? 0;
        const correct = summary?.correct ?? 0;
        return {
          subject,
          attempts,
          correct,
          accuracy: summary?.accuracy ?? 0,
          accuracyRatio: attempts ? correct / attempts : 0,
        };
      }),
    [analytics.subjectAccuracy],
  );
  const chapters: ChapterSummary[] = useMemo(
    () =>
      analytics.chapterAccuracy.map((chapter) => ({
        subject: chapter.subject,
        chapter: chapter.chapter,
        attempts: chapter.attempts,
        correct: chapter.correct,
        accuracy: chapter.accuracy,
        accuracyRatio: chapter.attempts
          ? chapter.correct / chapter.attempts
          : 0,
      })),
    [analytics.chapterAccuracy],
  );
  const latestAttempt = analytics.recentActivity[0];
  const lastChapterProgress = latestAttempt
    ? chapters.find(
        (chapter) =>
          chapter.subject === (latestAttempt.question?.subject ?? latestAttempt.subject) &&
          chapter.chapter === (latestAttempt.question?.chapter ?? latestAttempt.chapter),
      )
    : undefined;
  const firstName = user?.name.trim().split(/\s+/)[0] || 'there';
  const metrics = [
    {
      icon: BookOpenCheck,
      label: 'Questions attempted',
      value: analytics.totalQuestionsAttempted.toLocaleString(),
      description: 'Complete recorded history',
    },
    {
      icon: Percent,
      label: 'Overall accuracy',
      value:
        analytics.overallAccuracy === null
          ? '—'
          : `${analytics.overallAccuracy}%`,
      description: `${analytics.correctAnswers.toLocaleString()} correct answers`,
    },
    {
      icon: Trophy,
      label: 'Chapters mastered',
      value: analytics.chaptersMastered,
      description: 'At least 3 attempts and 80% accuracy',
    },
    {
      icon: Flame,
      label: 'Study streak',
      value: `${analytics.studyStreak} ${analytics.studyStreak === 1 ? 'day' : 'days'}`,
      description: 'Consecutive days with recorded study activity',
    },
    {
      icon: Clock3,
      label: 'Tracked study time',
      value: formatStudyTime(analytics.studyTimeMs),
      description: 'Based on active study sessions',
    },
  ];

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <header className="flex flex-col justify-between gap-5 border-b pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="study-eyebrow" suppressHydrationWarning>
            {todayLabel || 'Your study overview'}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            {greeting}, {firstName}.
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Your next medical entrance milestone starts with today’s progress.
          </p>
        </div>
        <Button asChild size="lg" className="shrink-0">
          <Link href="/practice">
            Continue learning <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </header>

      <section
        aria-label="Learning overview"
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5"
      >
        {metrics.map((metric) => (
          <MetricCard key={metric.label} {...metric} />
        ))}
      </section>

      <ContinueLearning
        attempt={latestAttempt}
        progress={lastChapterProgress}
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(18rem,0.7fr)]">
        <SubjectPerformance subjects={subjects} />
        <WeakAreas chapters={chapters} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(18rem,0.7fr)]">
        <RecentActivity
          attempts={analytics.recentActivity}
          showAllLink
        />
        <div className="space-y-5">
          <LearningGoals
            target={analytics.dailyQuestionGoal}
            completed={analytics.dailyQuestionsCompleted}
            accuracy={analytics.dailyAccuracy}
          />
          <AiTutorCard />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border bg-card p-6 shadow-card">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase text-muted-foreground">
                Your learning plan
              </p>
              <h2 className="mt-1 text-lg font-bold">Enrolled courses</h2>
            </div>
            <span className="text-xs text-muted-foreground">
              {analytics.enrollments.length} enrolled
            </span>
          </div>
          {analytics.enrollments.length ? (
            <ul className="mt-4 space-y-3">
              {analytics.enrollments.map((course) => (
                <li key={course.courseId} className="rounded-lg border p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-sm font-semibold">
                      {course.title}
                    </p>
                    <span className="shrink-0 text-xs font-medium">
                      {course.completion}%
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {course.completedLessons} of {course.totalLessons} lessons complete
                  </p>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${course.completion}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
              Enroll in a course to see lesson completion here.
            </p>
          )}
        </section>

        <section className="rounded-xl border bg-card p-6 shadow-card">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase text-muted-foreground">
                Timed practice
              </p>
              <h2 className="mt-1 text-lg font-bold">Mock exam history</h2>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/mock">Start a mock</Link>
            </Button>
          </div>
          {analytics.mockExams.length ? (
            <ul className="mt-4 divide-y">
              {analytics.mockExams.map((exam) => (
                <li
                  key={exam.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{exam.title}</p>
                    <time
                      className="mt-1 block text-xs text-muted-foreground"
                      dateTime={exam.startedAt}
                    >
                      {new Intl.DateTimeFormat(undefined, {
                        dateStyle: 'medium',
                      }).format(new Date(exam.startedAt))}
                    </time>
                  </div>
                  <span className="shrink-0 text-sm font-semibold">
                    {exam.blueprintCode
                      ? `${exam.scoreValue.toFixed(2)} marks`
                      : `${exam.score ?? 0}/${exam.totalQuestions}`}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
              Submitted mock exams will appear here.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
