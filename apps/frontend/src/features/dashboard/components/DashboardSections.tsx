'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowRight,
  BookOpen,
  Check,
  CircleHelp,
  Clock3,
  ListChecks,
  Sparkles,
  Target,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { setDailyQuestionGoal } from '@/lib/learning';
import type {
  ChapterSummary,
  LearningAttempt,
  SubjectSummary,
} from '../selectors';

const subjectColor: Record<string, string> = {
  Physics: 'bg-phy',
  Chemistry: 'bg-chem',
  Biology: 'bg-bio',
};

export function ContinueLearning({
  attempt,
  progress,
}: {
  attempt: LearningAttempt | undefined;
  progress?: ChapterSummary;
}) {
  const question = attempt?.question;
  const subject = question?.subject ?? attempt?.subject;
  const chapter = question?.chapter ?? attempt?.chapter;
  const stem = question?.stem ?? attempt?.question_stem;

  if (!attempt || !subject || !chapter) {
    return (
      <section className="flex flex-col justify-between gap-6 rounded-xl border bg-card p-6 shadow-card sm:flex-row sm:items-center">
        <div className="flex items-start gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <BookOpen aria-hidden="true" className="size-5" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase text-muted-foreground">
              Pick up where you left off
            </p>
            <h2 className="mt-1 text-lg font-bold">Start a learning session</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Explore a lesson or begin your first question practice.
            </p>
          </div>
        </div>
        <Button asChild>
          <Link href="/lessons">
            Start learning <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </section>
    );
  }

  const resumeHref = question
    ? `/practice?question=${encodeURIComponent(question.id)}&subject=${encodeURIComponent(subject)}&chapter=${encodeURIComponent(chapter)}`
    : `/practice?subject=${encodeURIComponent(subject)}&chapter=${encodeURIComponent(chapter)}`;

  return (
    <section className="flex flex-col justify-between gap-6 rounded-xl border bg-card p-6 shadow-card sm:flex-row sm:items-center">
      <div className="flex min-w-0 items-start gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
          <BookOpen aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase text-muted-foreground">
            Continue learning
          </p>
          <h2 className="mt-1 truncate text-lg font-bold">{chapter}</h2>
          {stem && (
            <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
              {stem}
            </p>
          )}
          <p className="mt-1 text-sm text-muted-foreground">
            {subject}
            {progress &&
              ` · ${progress.attempts} ${progress.attempts === 1 ? 'attempt' : 'attempts'} · ${progress.accuracy}% accuracy`}
            {' · Last answered '}
            {new Intl.DateTimeFormat(undefined, {
              dateStyle: 'medium',
              timeStyle: 'short',
            }).format(new Date(attempt.created_at))}
          </p>
        </div>
      </div>
      <Button asChild className="shrink-0">
        <Link href={resumeHref}>
          Resume practice <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    </section>
  );
}

export function SubjectPerformance({
  subjects,
}: {
  subjects: SubjectSummary[];
}) {
  return (
    <section className="rounded-xl border bg-card p-6 shadow-card">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase text-muted-foreground">
            Your practice
          </p>
          <h2 className="mt-1 text-lg font-bold">Subject performance</h2>
        </div>
        <Link
          href="/progress"
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
        >
          View analytics <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
      </div>
      <div className="mt-6 space-y-5">
        {subjects.map((subject) => {
          const category =
            subject.attempts === 0
              ? 'Not started'
              : subject.attempts < 3
                ? 'Building a sample'
                : subject.accuracyRatio >= 0.8
                ? 'Excellent'
                : subject.accuracyRatio >= 0.6
                  ? 'Good'
                  : 'Needs improvement';

          return (
            <div key={subject.subject}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold">{subject.subject}</h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {subject.attempts
                      ? `${subject.correct} correct of ${subject.attempts} attempted`
                      : 'Answer questions to see your progress'}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold">
                    {subject.attempts ? `${subject.accuracy}%` : '—'}
                  </span>
                  <span className="ml-2 text-[11px] text-muted-foreground">
                    {category}
                  </span>
                </div>
              </div>
              <div
                className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
                role="progressbar"
                aria-label={`${subject.subject} accuracy`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={subject.accuracy}
              >
                <div
                  className={`h-full rounded-full transition-[width] duration-500 ${subjectColor[subject.subject] ?? 'bg-primary'}`}
                  style={{ width: `${subject.accuracy}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function LearningGoals({
  target,
  completed,
  accuracy,
}: {
  target: number;
  completed: number;
  accuracy: number | null;
}) {
  const [goal, setGoal] = useState(String(target));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const queryClient = useQueryClient();
  const safeTarget = target > 0 ? target : 20;
  const progress = Math.min(100, Math.round((completed / safeTarget) * 100));

  useEffect(() => {
    setGoal(String(safeTarget));
  }, [safeTarget]);

  async function saveGoal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextTarget = Number(goal);
    if (!Number.isInteger(nextTarget) || nextTarget < 1 || nextTarget > 200) {
      setError('Choose a whole number between 1 and 200.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await setDailyQuestionGoal(nextTarget);
      await queryClient.invalidateQueries({ queryKey: ['learning'] });
      toast.success('Daily question goal saved.');
    } catch (cause) {
      const message =
        cause instanceof Error ? cause.message : 'Could not save your goal.';
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-xl border bg-card p-6 shadow-card">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase text-muted-foreground">
            Today
          </p>
          <h2 className="mt-1 text-lg font-bold">Daily question goal</h2>
        </div>
        <span className="grid size-10 place-items-center rounded-lg bg-accent/10 text-accent">
          <Target aria-hidden="true" className="size-5" />
        </span>
      </div>
      <div className="mt-5 flex items-end gap-2">
        <span className="font-display text-3xl font-bold">{completed}</span>
        <span className="pb-1 text-sm text-muted-foreground">of {safeTarget} questions</span>
      </div>
      <div
        className="mt-3 h-2 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-label="Daily question goal progress"
        aria-valuemin={0}
        aria-valuemax={safeTarget}
        aria-valuenow={Math.min(completed, safeTarget)}
      >
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        {accuracy === null
          ? 'Daily accuracy will appear after your first answer.'
          : `Today’s accuracy: ${accuracy}%`}
      </p>
      <form className="mt-5 flex items-end gap-2" onSubmit={saveGoal}>
        <label className="min-w-0 flex-1 text-xs font-medium" htmlFor="daily-goal">
          Set your daily target
          <Input
            id="daily-goal"
            className="mt-1"
            type="number"
            min={1}
            max={200}
            step={1}
            value={goal}
            onChange={(event) => setGoal(event.target.value)}
            aria-describedby={error ? 'daily-goal-error' : 'daily-goal-help'}
          />
        </label>
        <Button type="submit" variant="outline" disabled={saving}>
          {saving ? 'Saving…' : 'Save goal'}
        </Button>
      </form>
      {error ? (
        <p id="daily-goal-error" className="mt-2 text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : (
        <p id="daily-goal-help" className="mt-2 text-[11px] text-muted-foreground">
          Choose a target from 1 to 200 questions.
        </p>
      )}
    </section>
  );
}

export function WeakAreas({ chapters }: { chapters: ChapterSummary[] }) {
  const weak = chapters
    .filter((chapter) => chapter.attempts >= 3 && chapter.accuracyRatio < 0.6)
    .sort((left, right) => left.accuracyRatio - right.accuracyRatio)
    .slice(0, 4);

  return (
    <section className="rounded-xl border bg-card p-6 shadow-card">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase text-muted-foreground">
            A focused next step
          </p>
          <h2 className="mt-1 text-lg font-bold">Revision priorities</h2>
        </div>
        <span className="grid size-10 place-items-center rounded-lg bg-warning/10 text-warning">
          <Target aria-hidden="true" className="size-5" />
        </span>
      </div>
      {weak.length ? (
        <ul className="mt-4 space-y-3">
          {weak.map((chapter) => (
            <li
              key={`${chapter.subject}-${chapter.chapter}`}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{chapter.chapter}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {chapter.subject} · {chapter.correct}/{chapter.attempts} correct ·{' '}
                  {chapter.accuracy}%
                </p>
              </div>
              <Button asChild size="sm" variant="outline">
                <Link
                  href={`/practice?subject=${encodeURIComponent(chapter.subject)}&chapter=${encodeURIComponent(chapter.chapter)}`}
                  aria-label={`Practice ${chapter.chapter}`}
                >
                  Practice <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-5 rounded-lg border border-dashed p-4">
          <p className="text-sm font-medium">No revision priorities yet</p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            A chapter appears here after at least three attempts below 60%
            accuracy.
          </p>
        </div>
      )}
      <Button asChild variant="ghost" className="mt-3 w-full">
        <Link href="/tutor">
          <Sparkles aria-hidden="true" /> Ask the AI tutor
        </Link>
      </Button>
    </section>
  );
}

export function RecentActivity({
  attempts,
  showAllLink = true,
}: {
  attempts: LearningAttempt[];
  showAllLink?: boolean;
}) {
  return (
    <section className="rounded-xl border bg-card p-6 shadow-card">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase text-muted-foreground">
            Your latest answers
          </p>
          <h2 className="mt-1 text-lg font-bold">Recent activity</h2>
        </div>
        {showAllLink && (
          <Link
            href="/dashboard/activity"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            View all <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        )}
      </div>
      {attempts.length ? (
        <ul className="mt-4 divide-y">
          {attempts.map((attempt, index) => (
            <li
              key={`${attempt.question_id ?? 'removed'}-${attempt.created_at}-${index}`}
              className="flex items-start gap-3 py-3"
            >
              <span
                className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full ${
                  attempt.is_correct
                    ? 'bg-success/10 text-success'
                    : 'bg-destructive/10 text-destructive'
                }`}
              >
                {attempt.is_correct ? (
                  <Check aria-hidden="true" className="size-4" />
                ) : (
                  <CircleHelp aria-hidden="true" className="size-4" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                {attempt.question && attempt.question_id ? (
                  <Link
                    href={`/practice?question=${encodeURIComponent(attempt.question_id)}&subject=${encodeURIComponent(attempt.question.subject)}&chapter=${encodeURIComponent(attempt.question.chapter)}`}
                    className="line-clamp-2 text-sm font-medium hover:text-primary hover:underline"
                  >
                    {attempt.question.stem}
                  </Link>
                ) : (
                  <p className="line-clamp-2 text-sm font-medium">
                    {attempt.question_stem ?? 'Question no longer available'}
                  </p>
                )}
                <p className="mt-1 text-xs text-muted-foreground">
                  {attempt.question?.subject ?? attempt.subject
                    ? `${attempt.question?.subject ?? attempt.subject} · ${attempt.question?.chapter ?? attempt.chapter}`
                    : 'Question details unavailable'}
                </p>
              </div>
              <span
                className={`shrink-0 pt-0.5 text-[11px] font-semibold ${
                  attempt.is_correct ? 'text-success' : 'text-destructive'
                }`}
              >
                {attempt.is_correct ? 'Correct' : 'Incorrect'}
              </span>
              <time
                className="shrink-0 pt-0.5 text-[11px] text-muted-foreground"
                dateTime={attempt.created_at}
                title={new Date(attempt.created_at).toLocaleString()}
              >
                {new Intl.DateTimeFormat(undefined, {
                  month: 'short',
                  day: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                }).format(new Date(attempt.created_at))}
              </time>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-4 rounded-lg border border-dashed p-5 text-center">
          <Clock3 aria-hidden="true" className="mx-auto size-5 text-muted-foreground" />
          <p className="mt-2 text-sm font-medium">No recent attempts</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Your answer history will appear here after practice.
          </p>
        </div>
      )}
    </section>
  );
}

export function AiTutorCard() {
  return (
    <section className="flex items-start gap-4 rounded-xl border bg-primary p-5 text-primary-foreground shadow-card">
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-white/10">
        <Sparkles aria-hidden="true" className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="font-display text-base font-bold">Study with your AI tutor</h2>
        <p className="mt-1 text-xs leading-5 text-primary-foreground/80">
          Ask for an explanation or work through a difficult concept.
        </p>
        <Button
          asChild
          variant="secondary"
          size="sm"
          className="mt-4 bg-white text-foreground hover:bg-white/90"
        >
          <Link href="/tutor">
            Start a conversation <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
      <ListChecks aria-hidden="true" className="hidden size-6 shrink-0 opacity-60 sm:block" />
    </section>
  );
}
