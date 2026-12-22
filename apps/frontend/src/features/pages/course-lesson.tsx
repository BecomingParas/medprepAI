'use client';

import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock3, LockKeyhole } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  courseEnrollmentOptions,
  courseDetailOptions,
  enrollInCourse,
  lessonDetailOptions,
  lessonProgressOptions,
  markLessonComplete,
} from '@/lib/courses';

export default function CourseLesson({
  courseSlug,
  lessonSlug,
}: {
  courseSlug: string;
  lessonSlug: string;
}) {
  const { user, loading } = useAuth();
  const queryClient = useQueryClient();
  const lessonQuery = useQuery(lessonDetailOptions(courseSlug, lessonSlug));
  const lesson = lessonQuery.data;
  const courseQuery = useQuery(courseDetailOptions(courseSlug));
  const course = courseQuery.data;
  const progressQuery = useQuery({
    ...lessonProgressOptions(lesson?.id ?? ''),
    enabled: Boolean(lesson?.id),
  });
  const enrollmentQuery = useQuery({
    ...courseEnrollmentOptions(lesson?.module.course.id ?? ''),
    enabled: Boolean(lesson?.module.course.id),
  });

  const completeMutation = useMutation({
    mutationFn: () => markLessonComplete(lesson!.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['lesson-progress', lesson!.id],
      });
    },
  });

  const enrollMutation = useMutation({
    mutationFn: () => enrollInCourse(course!.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['course-enrollment', course!.id],
      });
      await queryClient.invalidateQueries({
        queryKey: ['lessons', 'detail', courseSlug, lessonSlug],
      });
    },
  });

  if (loading || lessonQuery.isPending) {
    return (
      <main className="mx-auto w-full max-w-5xl px-5 py-12">
        <p className="text-sm text-muted-foreground">Loading lesson…</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto w-full max-w-3xl px-5 py-16 text-center">
        <LockKeyhole className="mx-auto size-8 text-muted-foreground" />
        <h1 className="mt-4 text-2xl font-bold">Sign in to study this lesson</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your progress and course access are saved to your account.
        </p>
        <Button asChild className="mt-6">
          <Link href={`/auth/login?next=${encodeURIComponent(`/learn/${courseSlug}/lessons/${lessonSlug}`)}`}>
            Sign in
          </Link>
        </Button>
      </main>
    );
  }

  if (lessonQuery.isError || !lesson) {
    const enrollmentRequired = lessonQuery.error?.message.includes('Enrollment required');
    return (
      <main className="mx-auto w-full max-w-3xl px-5 py-16 text-center">
        <LockKeyhole className="mx-auto size-8 text-muted-foreground" />
        <h1 className="mt-4 text-2xl font-bold">
          {enrollmentRequired ? 'Enrollment required' : 'Lesson unavailable'}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {enrollmentRequired
            ? 'Enroll in this course before opening this lesson.'
            : 'This lesson may be unpublished or the course link is not available.'}
        </p>
        {enrollmentRequired ? (
          <Button
            className="mt-6"
            disabled={
              enrollMutation.isPending ||
              !course ||
              (course.price != null && course.price > 0)
            }
            onClick={() => enrollMutation.mutate()}
          >
            {enrollMutation.isPending
              ? 'Enrolling…'
              : course?.price != null && course.price > 0
                ? 'Payment required'
                : 'Enroll in course'}
          </Button>
        ) : (
          <Button asChild className="mt-6" variant="outline">
            <Link href={`/learn/${courseSlug}`}>Back to course outline</Link>
          </Button>
        )}
      </main>
    );
  }

  const isCompleted = progressQuery.data?.isCompleted ?? false;

  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-10 md:px-8">
      <Link
        href={`/learn/${courseSlug}`}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to course
      </Link>

      <header className="mt-6 border-b pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{lesson.type}</Badge>
          {lesson.isFreePreview ? <Badge variant="outline">Free preview</Badge> : null}
          {isCompleted ? (
            <Badge className="gap-1">
              <CheckCircle2 className="size-3" />
              Completed
            </Badge>
          ) : null}
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-primary">
          {lesson.module.course.title}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">{lesson.title}</h1>
        {lesson.description ? (
          <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">
            {lesson.description}
          </p>
        ) : null}
        {lesson.duration > 0 ? (
          <p className="mt-4 inline-flex items-center gap-2 text-xs text-muted-foreground">
            <Clock3 className="size-4" />
            {lesson.duration} minutes
          </p>
        ) : null}
      </header>

      <article className="mt-6 rounded-xl border bg-card p-6 md:p-8">
        {lesson.videoUrl ? (
          <a
            href={lesson.videoUrl}
            target="_blank"
            rel="noreferrer"
            className="mb-6 inline-flex rounded-lg border px-4 py-3 text-sm font-semibold"
          >
            Open lesson video
          </a>
        ) : null}
        {lesson.content ? (
          <div className="prose prose-neutral max-w-none dark:prose-invert" dangerouslySetInnerHTML={{ __html: lesson.content }} />
        ) : (
          <p className="text-sm text-muted-foreground">Lesson content has not been added yet.</p>
        )}
      </article>

      {lesson.resources.length > 0 ? (
        <section className="mt-6 rounded-xl border p-5">
          <h2 className="font-bold">Lesson resources</h2>
          <ul className="mt-3 space-y-2">
            {lesson.resources.map((resource) => (
              <li key={resource.id}>
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-medium text-primary underline"
                >
                  {resource.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t pt-6">
        {lesson.navigation.prevLesson ? (
          <Button asChild variant="outline">
            <Link href={`/learn/${courseSlug}/lessons/${lesson.navigation.prevLesson.slug}`}>
              <ArrowLeft className="size-4" />
              Previous lesson
            </Link>
          </Button>
        ) : (
          <span />
        )}
        <Button
          disabled={isCompleted || completeMutation.isPending}
          onClick={() => completeMutation.mutate()}
        >
          {isCompleted ? 'Lesson completed' : completeMutation.isPending ? 'Saving…' : 'Mark lesson complete'}
          {!isCompleted ? <CheckCircle2 className="size-4" /> : null}
        </Button>
        {lesson.navigation.nextLesson ? (
          <Button asChild>
            <Link href={`/learn/${courseSlug}/lessons/${lesson.navigation.nextLesson.slug}`}>
              Next lesson
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        ) : null}
      </div>

      {enrollmentQuery.isError ? (
        <p className="mt-4 text-xs text-destructive">
          Enrollment status could not be loaded.
        </p>
      ) : null}
    </main>
  );
}
