'use client';

import Link from 'next/link';
import { ArrowLeft, ArrowRight, BookOpen, Clock3, GraduationCap, LockKeyhole } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import {
  courseDetailOptions,
  courseEnrollmentOptions,
  enrollInCourse,
  type CourseLevel,
} from '@/lib/courses';

const levelLabels: Record<CourseLevel, string> = {
  BEGINNER: 'Beginner',
  INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced',
};

export default function LearningCourseOutline({ slug }: { slug: string }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const courseQuery = useQuery(courseDetailOptions(slug));
  const course = courseQuery.data;
  const enrollmentQuery = useQuery({
    ...courseEnrollmentOptions(course?.id ?? ''),
    enabled: Boolean(user && course?.id && course.price === 0),
  });
  const lessons = course?.modules.flatMap((module) => module.lessons) ?? [];
  const durationMinutes = Math.ceil(
    lessons.reduce((total, lesson) => total + lesson.duration, 0) / 60,
  );
  const firstLesson = course?.modules
    .flatMap((module) => module.lessons)
    .find((lesson) => lesson.isPublished);
  const enrollMutation = useMutation({
    mutationFn: () => enrollInCourse(course!.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['course-enrollment', course!.id],
      });
    },
  });

  if (courseQuery.isPending) {
    return (
      <main className="mx-auto w-full max-w-5xl animate-pulse px-5 py-12">
        <div className="h-4 w-32 rounded bg-muted" />
        <div className="mt-5 h-10 max-w-xl rounded bg-muted" />
        <div className="mt-4 h-5 max-w-2xl rounded bg-muted" />
        <div className="mt-8 h-48 rounded-xl bg-muted" />
      </main>
    );
  }

  if (courseQuery.isError || !course) {
    return (
      <main className="mx-auto w-full max-w-3xl px-5 py-16 text-center">
        <h1 className="font-display text-2xl font-bold">Course unavailable</h1>
        <p role="alert" className="mt-2 text-sm text-muted-foreground">
          This course may have been unpublished or is temporarily unavailable.
        </p>
        <Button asChild className="mt-6" variant="outline">
          <Link href="/learn">Browse published courses</Link>
        </Button>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-10 md:px-8">
      <Link
        href="/learn"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        All courses
      </Link>

      <header className="mt-6 rounded-2xl border bg-card p-6 sm:p-9">
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">{levelLabels[course.level]}</Badge>
          <Badge variant="outline">
            {course.price === 0
              ? 'Free'
              : `${course.currency} ${course.price.toLocaleString()}`}
          </Badge>
          {course.isFeatured && <Badge>Featured</Badge>}
        </div>
        <h1 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">
          {course.title}
        </h1>
        {course.description && (
          <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">
            {course.description}
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-5 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <BookOpen aria-hidden="true" className="size-4" />
            {course.modules.length} modules · {lessons.length} lessons
          </span>
          {durationMinutes > 0 && (
            <span className="inline-flex items-center gap-2">
              <Clock3 aria-hidden="true" className="size-4" />
              About {durationMinutes} minutes
            </span>
          )}
          <span>Instructor: {course.instructor.name}</span>
        </div>
        {firstLesson && course.price === 0 && enrollmentQuery.data ? (
          <Button asChild className="mt-6">
            <Link href={`/learn/${course.slug}/lessons/${firstLesson.slug}`}>
              Continue learning
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        ) : firstLesson && course.price === 0 && user ? (
          <Button
            className="mt-6"
            disabled={enrollMutation.isPending || enrollmentQuery.isPending}
            onClick={() => enrollMutation.mutate()}
          >
            {enrollMutation.isPending ? 'Enrolling…' : 'Enroll for free'}
            <ArrowRight className="size-4" />
          </Button>
        ) : firstLesson && course.price === 0 ? (
          <Button asChild className="mt-6">
            <Link
              href={`/auth/login?next=${encodeURIComponent(`/learn/${course.slug}`)}`}
            >
              Sign in to start learning
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        ) : firstLesson && firstLesson.isFreePreview ? (
          <Button asChild className="mt-6">
            <Link href={`/learn/${course.slug}/lessons/${firstLesson.slug}`}>
              Start free preview
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        ) : firstLesson ? (
          <Button asChild className="mt-6" variant="outline">
            <Link
              href={`/contact?topic=course-enrollment&course=${encodeURIComponent(course.title)}`}
            >
              Ask about course enrollment
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        ) : (
          <Button className="mt-6" disabled>
            Lessons are being prepared
          </Button>
        )}
        {enrollMutation.isError ? (
          <p role="alert" className="mt-3 text-sm text-destructive">
            Could not enroll in this course: {enrollMutation.error.message}
          </p>
        ) : null}
        {enrollmentQuery.isError ? (
          <p role="alert" className="mt-3 text-sm text-destructive">
            Could not load your enrollment status: {enrollmentQuery.error.message}
          </p>
        ) : null}
      </header>

      <section aria-labelledby="course-curriculum-heading" className="mt-10">
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            Published learning content
          </p>
          <h2
            id="course-curriculum-heading"
            className="mt-2 font-display text-2xl font-bold"
          >
            Course outline
          </h2>
        </div>

        {course.modules.length === 0 ? (
          <div className="rounded-xl border border-dashed p-8 text-center">
            <GraduationCap
              aria-hidden="true"
              className="mx-auto size-8 text-muted-foreground"
            />
            <p className="mt-3 font-semibold">Course content is being prepared</p>
            <p className="mt-1 text-sm text-muted-foreground">
              The educator has published this course and is adding its modules.
            </p>
          </div>
        ) : (
          <ol className="space-y-4">
            {course.modules.map((module, index) => (
              <li key={module.id}>
                <Card>
                  <CardHeader>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Module {index + 1}
                    </p>
                    <CardTitle>{module.title}</CardTitle>
                    {module.description && (
                      <p className="text-sm leading-6 text-muted-foreground">
                        {module.description}
                      </p>
                    )}
                  </CardHeader>
                  {module.lessons.length > 0 && (
                    <CardContent>
                      <ul className="divide-y">
                        {module.lessons.map((lesson) => (
                          <li
                            key={lesson.id}
                            className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                          >
                            <Link
                              href={`/learn/${course.slug}/lessons/${lesson.slug}`}
                              className="flex min-w-0 items-center gap-3 text-sm font-medium hover:text-primary"
                            >
                              <BookOpen
                                aria-hidden="true"
                                className="size-4 shrink-0 text-muted-foreground"
                              />
                              <span className="truncate">{lesson.title}</span>
                            </Link>
                            {lesson.isFreePreview ? (
                              <Badge variant="outline">Free preview</Badge>
                            ) : (
                              <LockKeyhole
                                aria-label="Enrolled learners only"
                                className="size-4 shrink-0 text-muted-foreground"
                              />
                            )}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  )}
                </Card>
              </li>
            ))}
          </ol>
        )}
      </section>

      <div className="mt-8">
        <Button asChild variant="outline">
          <Link href="/learn">Browse more courses</Link>
        </Button>
      </div>
    </main>
  );
}
