'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, BookOpen, GraduationCap } from 'lucide-react';
import { courseCatalogSeedPrograms } from '@sass-project/shared/course-catalog-data';
import {
  EntranceSyllabusContent,
  UnmappedEntranceSyllabus,
} from '@/features/courses/entrance-syllabus';
import { catalogProgramOptions, entranceSyllabusGroupsOptions } from '@/lib/catalog';
import type { CatalogProgramCategory } from '@/lib/catalog';
import { courseDetailOptions } from '@/lib/courses';

const categoryLabels: Record<CatalogProgramCategory, string> = {
  MEDICAL: 'Medical',
  PARAMEDICAL: 'Paramedical',
  APPLIED_SCIENCE_TECHNOLOGY: 'Applied Science & Technology',
};

export default function PublicCatalogProgram({ slug }: { slug: string }) {
  const programQuery = useQuery(catalogProgramOptions(slug));
  const courseSlug = `${slug}-entrance-preparation`;
  const courseQuery = useQuery(courseDetailOptions(courseSlug));
  const entranceGroup = courseCatalogSeedPrograms.find(
    (program) => program.slug === slug,
  )?.entranceGroup;
  const groupsQuery = useQuery(entranceSyllabusGroupsOptions());
  const syllabusGroup = groupsQuery.data?.find(
    (group) => group.groupNumber === entranceGroup,
  );
  const program = programQuery.data;

  if (programQuery.isPending) {
    return (
      <main className="landing-page min-h-screen">
        <p className="landing-container py-20 text-sm text-muted-foreground">
          Loading program...
        </p>
      </main>
    );
  }

  if (programQuery.isError) {
    return (
      <main className="landing-page min-h-screen">
        <div className="landing-container py-20">
          <p role="alert" className="text-sm text-destructive">
            Could not load this program: {programQuery.error.message}
          </p>
          <Link
            href="/courses"
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary"
          >
            <ArrowLeft className="size-4" />
            Browse all programs
          </Link>
        </div>
      </main>
    );
  }

  if (!program) {
    return (
      <main className="landing-page min-h-screen">
        <div className="landing-container py-20">
          <h1 className="text-2xl font-bold">Program not found</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This program may have been unpublished or removed.
          </p>
          <Link
            href="/courses"
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary"
          >
            <ArrowLeft className="size-4" />
            Browse all programs
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="landing-page min-h-screen">
      <section className="relative isolate overflow-hidden bg-[#160d16] text-white">
        <div className="absolute inset-0 -z-20">
          <img
            src={program.image}
            alt=""
            className="size-full object-cover opacity-35"
          />
        </div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#160d16] via-[#25121e]/90 to-[#25121e]/55" />
        <div className="landing-container py-16 sm:py-24">
          <Link
            href="/courses"
            className="inline-flex items-center gap-2 text-sm font-semibold text-white/75 transition-colors hover:text-white"
          >
            <ArrowLeft className="size-4" />
            All programs
          </Link>
          <div className="mt-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/20 px-4 py-2 text-xs font-semibold backdrop-blur">
              <GraduationCap className="size-4" />
              {categoryLabels[program.category]}
            </div>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-6xl">
              {program.name}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-white/75 sm:text-lg">
              {program.description}
            </p>
          </div>
        </div>
      </section>

      <section className="landing-container grid gap-8 py-14 sm:py-20 lg:grid-cols-[1fr_20rem]">
        <div className="rounded-2xl border bg-card p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
              <BookOpen className="size-5" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Program overview
              </p>
              <h2 className="mt-1 text-xl font-bold">{program.name}</h2>
            </div>
          </div>
          <p className="mt-5 text-sm leading-7 text-muted-foreground">
            {program.description}
          </p>
        </div>

        <aside className="rounded-2xl border bg-muted/30 p-6">
          <h2 className="text-lg font-bold">Courses and syllabus</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Courses are the structured learning track. The syllabus is the
            MEC-defined exam scope and question pattern.
          </p>
          <Link
            href={`/learn/${courseSlug}`}
            className="mt-5 inline-flex min-h-11 w-full items-center justify-between rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground"
          >
            Open learning course
            <ArrowRight className="size-4" />
          </Link>
          {entranceGroup === 1 && (
            <>
              <Link
                href="/learn/pcb-entrance-preparation"
                className="mt-3 inline-flex min-h-11 w-full items-center justify-between rounded-xl border bg-background px-4 py-3 text-sm font-semibold"
              >
                Open PCB preparation
                <ArrowRight className="size-4" />
              </Link>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                If it is not available yet, run <code>npm run db:seed</code>{' '}
                against this app’s database.
              </p>
            </>
          )}
          <Link
            href="/syllabus"
            className="mt-3 inline-flex min-h-11 w-full items-center justify-between rounded-xl border bg-background px-4 py-3 text-sm font-semibold"
          >
            View all MEC syllabus groups
            <ArrowRight className="size-4" />
          </Link>
        </aside>
      </section>

      <section
        aria-labelledby="program-course-heading"
        className="landing-container pb-14 sm:pb-20"
      >
        <div className="mb-6 max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-wider text-primary">
            Courses · learning materials
          </p>
          <h2 id="program-course-heading" className="mt-2 text-2xl font-bold">
            {program.name} entrance preparation
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Study the course modules and topic outlines here. These are learning
            resources; they are separate from the official MEC exam syllabus below.
          </p>
        </div>

        {courseQuery.isPending ? (
          <p className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">
            Loading course outline…
          </p>
        ) : courseQuery.isError ? (
          <div role="alert" className="rounded-xl border bg-card p-5">
            <p className="text-sm text-muted-foreground">
              This course outline is not available yet. Run the course seed on
              the database used by this app, or add and publish its modules in
              course management.
            </p>
          </div>
        ) : courseQuery.data.modules.length === 0 ? (
          <div className="rounded-xl border bg-card p-5">
            <p className="text-sm text-muted-foreground">
              This course has been created, but its learning modules have not
              been added yet.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-5">
              <div>
                <h3 className="font-bold">
                  {program.name} entrance preparation course
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {courseQuery.data.modules.length} modules ·{' '}
                  {courseQuery.data.modules.reduce(
                    (total, module) => total + module.lessons.length,
                    0,
                  )}{' '}
                  topic lessons
                </p>
              </div>
              <Link
                href={`/learn/${courseQuery.data.slug}`}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
              >
                View course
                <ArrowRight className="size-4" />
              </Link>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {courseQuery.data.modules.map((module) => (
                <article key={module.id} className="rounded-xl border bg-card p-5">
                  <h3 className="font-semibold">{module.title}</h3>
                  {module.description && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {module.description}
                    </p>
                  )}
                  <ul className="mt-4 space-y-3">
                    {module.lessons.map((lesson) => (
                      <li key={lesson.id} className="border-t pt-3">
                        <Link
                          href={`/learn/${courseQuery.data.slug}/lessons/${lesson.slug}`}
                          className="text-sm font-medium hover:text-primary"
                        >
                          {lesson.title}
                        </Link>
                        {lesson.description && (
                          <p className="mt-1 text-xs leading-5 text-muted-foreground">
                            {lesson.description}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
            <p className="text-xs leading-5 text-muted-foreground">
              Seeded lessons currently provide syllabus topic coverage, not
              full textbook chapters. Admins can expand and edit lesson content
              in course management.
            </p>
          </div>
        )}
      </section>

      {entranceGroup === undefined ? (
        <UnmappedEntranceSyllabus />
      ) : groupsQuery.isPending ? (
        <section className="landing-container pb-14 sm:pb-20">
          <p className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">
            Loading MEC entrance syllabus…
          </p>
        </section>
      ) : groupsQuery.isError ? (
        <section className="landing-container pb-14 sm:pb-20">
          <p role="alert" className="rounded-xl border bg-card p-5 text-sm text-destructive">
            Could not load the MEC entrance syllabus. Visit the{' '}
            <Link href="/syllabus" className="font-semibold underline">
              syllabus page
            </Link>{' '}
            to try again.
          </p>
        </section>
      ) : syllabusGroup ? (
        <EntranceSyllabusContent
          syllabus={syllabusGroup}
          headingId={`program-syllabus-${slug}`}
        />
      ) : (
        <section className="landing-container pb-14 sm:pb-20">
          <p className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">
            This program has an MEC group mapping, but that syllabus has not
            been seeded yet. Seed the MEC syllabus data or visit the{' '}
            <Link href="/syllabus" className="font-semibold underline">
              full syllabus page
            </Link>
            .
          </p>
        </section>
      )}
    </main>
  );
}
