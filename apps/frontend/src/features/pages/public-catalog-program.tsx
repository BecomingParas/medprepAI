'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, BookOpen, GraduationCap } from 'lucide-react';
import { catalogProgramOptions } from '@/lib/catalog';
import type { CatalogProgramCategory } from '@/lib/catalog';

const categoryLabels: Record<CatalogProgramCategory, string> = {
  MEDICAL: 'Medical',
  PARAMEDICAL: 'Paramedical',
  APPLIED_SCIENCE_TECHNOLOGY: 'Applied Science & Technology',
};

export default function PublicCatalogProgram({ slug }: { slug: string }) {
  const programQuery = useQuery(catalogProgramOptions(slug));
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
          <h2 className="text-lg font-bold">Prepare with MedPrep AI</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Explore the entrance syllabus and find structured learning resources
            for your next academic step.
          </p>
          <Link
            href="/syllabus"
            className="mt-5 inline-flex min-h-11 w-full items-center justify-between rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground"
          >
            Explore syllabus
            <ArrowRight className="size-4" />
          </Link>
        </aside>
      </section>
    </main>
  );
}
