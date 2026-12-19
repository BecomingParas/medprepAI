'use client';

import Link from 'next/link';
import { ArrowRight, BookOpen, GraduationCap } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { publishedCoursesOptions } from '@/lib/courses';

const levelLabels = {
  BEGINNER: 'Beginner',
  INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced',
} as const;

export default function PublicLearningCourses() {
  const coursesQuery = useQuery(publishedCoursesOptions());
  const courses = coursesQuery.data ?? [];

  return (
    <section
      aria-labelledby="published-courses-heading"
      className="border-y bg-muted/20"
    >
      <div className="landing-container py-16 sm:py-20">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-rose-800 dark:text-rose-300">
              Learn with MedPrep AI
            </p>
            <h2
              id="published-courses-heading"
              className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl"
            >
              Courses created by our educators.
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
              Explore published courses and course outlines. New courses appear
              here after the admin team publishes them.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/learn">
              Browse all learning courses
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </Button>
        </div>

        {coursesQuery.isPending && (
          <p className="mt-8 text-sm text-muted-foreground">
            Loading published courses…
          </p>
        )}
        {coursesQuery.isError && (
          <p role="alert" className="mt-8 text-sm text-destructive">
            Published courses are temporarily unavailable.
          </p>
        )}
        {coursesQuery.isSuccess && courses.length === 0 && (
          <div className="mt-8 rounded-xl border border-dashed bg-card p-8 text-center">
            <BookOpen
              aria-hidden="true"
              className="mx-auto size-8 text-muted-foreground"
            />
            <p className="mt-3 font-semibold">More courses are on the way</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Check back soon for new learning content.
            </p>
          </div>
        )}
        {coursesQuery.isSuccess && courses.length > 0 && (
          <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {courses.slice(0, 3).map((course) => (
              <li key={course.id}>
                <Link
                  href={`/learn/${encodeURIComponent(course.slug)}`}
                  className="group flex h-full flex-col overflow-hidden rounded-xl border bg-card transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="relative grid h-40 place-items-center overflow-hidden bg-muted">
                    {course.thumbnail ? (
                      <img
                        src={course.thumbnail}
                        alt=""
                        loading="lazy"
                        className="size-full object-cover transition-transform group-hover:scale-105"
                      />
                    ) : (
                      <GraduationCap
                        aria-hidden="true"
                        className="size-12 text-primary/50"
                      />
                    )}
                    {course.isFeatured && (
                      <Badge className="absolute right-3 top-3">Featured</Badge>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary">
                        {levelLabels[course.level]}
                      </Badge>
                      <Badge variant="outline">
                        {course.price === 0
                          ? 'Free'
                          : `${course.currency} ${course.price.toLocaleString()}`}
                      </Badge>
                    </div>
                    <h3 className="mt-3 text-lg font-bold group-hover:text-primary">
                      {course.title}
                    </h3>
                    {course.description && (
                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">
                        {course.description}
                      </p>
                    )}
                    <span className="mt-auto flex items-center gap-2 pt-5 text-sm font-semibold text-primary">
                      View course outline
                      <ArrowRight
                        aria-hidden="true"
                        className="size-4 transition-transform group-hover:translate-x-1"
                      />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
