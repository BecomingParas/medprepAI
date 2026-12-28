'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Atom, BookOpen, Search, Stethoscope } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  catalogProgramsOptions,
  type CatalogProgramCategory,
} from '@/lib/catalog';

const categoryLabels: Record<CatalogProgramCategory, string> = {
  MEDICAL: 'Medical',
  PARAMEDICAL: 'Paramedical',
  APPLIED_SCIENCE_TECHNOLOGY: 'Applied Science & Technology',
};

const categoryIcons: Record<CatalogProgramCategory, typeof Stethoscope> = {
  MEDICAL: Stethoscope,
  PARAMEDICAL: BookOpen,
  APPLIED_SCIENCE_TECHNOLOGY: Atom,
};

const categories: Array<'ALL' | CatalogProgramCategory> = [
  'ALL',
  'MEDICAL',
  'PARAMEDICAL',
  'APPLIED_SCIENCE_TECHNOLOGY',
];

export default function DashboardCourseCatalog() {
  const programsQuery = useQuery(catalogProgramsOptions());
  const [category, setCategory] =
    useState<(typeof categories)[number]>('ALL');
  const [search, setSearch] = useState('');
  const programs = useMemo(() => {
    const query = search.trim().toLowerCase();
    return (programsQuery.data ?? []).filter((program) => {
      const matchesCategory =
        category === 'ALL' || program.category === category;
      const matchesSearch =
        !query ||
        `${program.name} ${program.description}`
          .toLowerCase()
          .includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [category, programsQuery.data, search]);

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-8 md:px-8">
      <header className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
          Learning workspace
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold">
          Course catalog
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Browse entrance programs and find the pathway that fits your goals.
        </p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" aria-label="Filter by category">
          {categories.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setCategory(value)}
              aria-pressed={category === value}
              className={`min-h-10 rounded-full border px-4 text-sm font-medium transition-colors ${
                category === value
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'bg-card text-muted-foreground hover:bg-muted'
              }`}
            >
              {value === 'ALL' ? 'All programs' : categoryLabels[value]}
            </button>
          ))}
        </div>
        <label className="relative block w-full sm:max-w-xs">
          <Search
            aria-hidden="true"
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search programs"
            className="pl-9"
            aria-label="Search programs"
          />
        </label>
      </div>

      {programsQuery.isPending && (
        <p className="mt-8 text-sm text-muted-foreground">
          Loading published programs…
        </p>
      )}
      {programsQuery.isError && (
        <p role="alert" className="mt-8 text-sm text-destructive">
          Could not load the course catalog: {programsQuery.error.message}
        </p>
      )}
      {programsQuery.isSuccess && programs.length === 0 && (
        <div className="mt-8 rounded-xl border border-dashed bg-card p-10 text-center">
          <BookOpen
            aria-hidden="true"
            className="mx-auto size-8 text-muted-foreground"
          />
          <p className="mt-3 text-sm font-semibold">No programs found</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try a different search or category.
          </p>
        </div>
      )}

      {programsQuery.isSuccess && programs.length > 0 && (
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {programs.map((program) => {
            const Icon = categoryIcons[program.category];
            return (
              <li
                key={program.id}
                className="overflow-hidden rounded-xl border bg-card"
              >
                <Link
                  href={`/courses/${program.slug}`}
                  className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                <div className="relative h-44 overflow-hidden bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={program.image}
                    alt=""
                    loading="lazy"
                    className="size-full object-cover"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                        <Icon aria-hidden="true" className="size-5" />
                      </span>
                      <h2 className="font-display text-lg font-bold">
                        {program.name}
                      </h2>
                    </div>
                    <Badge variant="secondary">
                      {categoryLabels[program.category]}
                    </Badge>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    {program.description}
                  </p>
                  <span className="mt-4 inline-flex text-sm font-semibold text-primary">
                    View program
                  </span>
                </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
