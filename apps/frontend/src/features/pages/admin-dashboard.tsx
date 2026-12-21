'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  Activity,
  ArrowRight,
  BookOpen,
  ChartNoAxesCombined,
  CreditCard,
  FileText,
  GraduationCap,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  adminOverviewOptions,
  type AdminOverviewRange,
} from '@/lib/admin';
import { adminCoursesOptions } from '@/lib/courses';
import {
  adminCatalogProgramsOptions,
  adminEntranceSyllabusGroupsOptions,
} from '@/lib/catalog';
import { learningOptions } from '@/lib/learning';

const managementAreas = [
  {
    href: '/admin/content-courses',
    title: 'Courses & lessons',
    description:
      'Create courses, build modules, write lessons, and publish learning content.',
    icon: BookOpen,
  },
  {
    href: '/admin/courses',
    title: 'Program catalog',
    description:
      'Manage the medical, paramedical, and applied science pathways on the public catalog.',
    icon: GraduationCap,
  },
  {
    href: '/admin/questions',
    title: 'Questions & chapters',
    description:
      'Maintain the practice question bank, chapter lists, and source records.',
    icon: ChartNoAxesCombined,
  },
  {
    href: '/admin/syllabus',
    title: 'Entrance syllabus',
    description:
      'Manage syllabus groups, subjects, topics, and their public visibility.',
    icon: FileText,
  },
  {
    href: '/admin/mec-learning',
    title: 'MEC learning content',
    description:
      'Review and edit MEC lesson notes, objectives, resources, and publication status.',
    icon: BookOpen,
  },
  {
    href: '/admin/students',
    title: 'Students',
    description:
      'Search registered learners and review their enrollment and practice activity.',
    icon: Users,
  },
  {
    href: '/admin/teachers',
    title: 'Teachers',
    description:
      'Search instructors and review the courses assigned to each account.',
    icon: UserCheck,
  },
] as const;

const formatRevenue = (amount: number) =>
  new Intl.NumberFormat('en-NP', {
    style: 'currency',
    currency: 'NPR',
    maximumFractionDigits: 0,
  }).format(amount);

const rangeLabels: Record<AdminOverviewRange, string> = {
  '7d': '7 days',
  '30d': '30 days',
  '90d': '90 days',
};

function formatTrendDate(value: string) {
  return new Intl.DateTimeFormat('en-NP', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${value}T00:00:00Z`));
}

export default function AdminDashboard() {
  const [range, setRange] = useState<AdminOverviewRange>('30d');
  const overviewQuery = useQuery(adminOverviewOptions(range));
  const coursesQuery = useQuery(adminCoursesOptions());
  const programsQuery = useQuery(adminCatalogProgramsOptions());
  const syllabusQuery = useQuery(adminEntranceSyllabusGroupsOptions());
  const learningQuery = useQuery(learningOptions());
  const courses = coursesQuery.data ?? [];
  const programs = programsQuery.data ?? [];
  const syllabusGroups = syllabusQuery.data ?? [];
  const publishedCourses = courses.filter(
    (course) => course.status === 'PUBLISHED',
  ).length;
  const publishedPrograms = programs.filter(
    (program) => program.isPublished,
  ).length;
  const publishedSyllabusGroups = syllabusGroups.filter(
    (group) => group.isPublished,
  ).length;
  const overview = overviewQuery.data;
  const visibleManagementAreas = managementAreas.filter(
    (area) =>
      learningQuery.data?.canManageUsers ||
      (area.href !== '/admin/students' && area.href !== '/admin/teachers'),
  );
  const metrics = overview
    ? [
        {
          label: 'Students',
          value: overview.totalStudents.toLocaleString(),
          detail: 'Registered accounts',
          icon: Users,
        },
        {
          label: 'Active students',
          value: overview.activeStudents.toLocaleString(),
          detail: 'Active in the last 30 days',
          icon: Activity,
        },
        {
          label: 'Teachers',
          value: overview.totalTeachers.toLocaleString(),
          detail: 'Instructor accounts',
          icon: UserCheck,
        },
        {
          label: 'Courses',
          value: overview.totalCourses.toLocaleString(),
          detail: `${overview.publishedCourses.toLocaleString()} published`,
          icon: BookOpen,
        },
        {
          label: 'Questions',
          value: overview.totalQuestions.toLocaleString(),
          detail: 'Available in the question bank',
          icon: ChartNoAxesCombined,
        },
        {
          label: 'Exams',
          value: overview.totalExams.toLocaleString(),
          detail: `${overview.publishedExams.toLocaleString()} published`,
          icon: FileText,
        },
        {
          label: 'Enrollments',
          value: overview.totalEnrollments.toLocaleString(),
          detail: 'Across all courses',
          icon: GraduationCap,
        },
        {
          label: 'Revenue',
          value: formatRevenue(overview.totalRevenue),
          detail: 'Completed payments',
          icon: CreditCard,
        },
      ]
    : [];

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 md:px-8">
      <header>
        <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-primary">
          <ShieldCheck aria-hidden="true" className="size-3.5" />
          Admin workspace
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold">
          Platform overview
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Monitor learner activity and manage the learning content published on
          MedPrep AI.
        </p>
      </header>

      <section
        aria-labelledby="platform-overview-heading"
        className="mt-8"
      >
        <div className="mb-4">
          <h2
            id="platform-overview-heading"
            className="font-display text-xl font-bold"
          >
            Platform metrics
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Live totals from users, courses, exams, enrollments, and payments.
          </p>
        </div>
        {overviewQuery.isError && (
          <p role="alert" className="mb-4 text-sm text-destructive">
            Could not load platform metrics: {overviewQuery.error.message}
          </p>
        )}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {overviewQuery.isPending
            ? Array.from({ length: 8 }, (_, index) => (
                <div
                  key={index}
                  className="h-28 animate-pulse rounded-xl border bg-card"
                  aria-label="Loading platform metric"
                />
              ))
            : metrics.map((metric) => {
                const Icon = metric.icon;
                return (
                  <article
                    key={metric.label}
                    className="rounded-xl border bg-card p-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm text-muted-foreground">
                        {metric.label}
                      </p>
                      <Icon
                        aria-hidden="true"
                        className="size-4 text-primary"
                      />
                    </div>
                    <p className="mt-3 truncate font-display text-2xl font-bold">
                      {metric.value}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {metric.detail}
                    </p>
                  </article>
                );
              })}
        </div>
      </section>

      <section
        aria-labelledby="registration-trend-heading"
        className="mt-6 rounded-xl border bg-card p-5"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2
              id="registration-trend-heading"
              className="font-display text-lg font-bold"
            >
              Student registrations
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              New student accounts by day.
            </p>
          </div>
          <div
            className="flex gap-2"
            role="group"
            aria-label="Registration chart date range"
          >
            {(Object.keys(rangeLabels) as AdminOverviewRange[]).map((key) => (
              <Button
                key={key}
                type="button"
                size="sm"
                variant={range === key ? 'default' : 'outline'}
                aria-pressed={range === key}
                onClick={() => setRange(key)}
              >
                {rangeLabels[key]}
              </Button>
            ))}
          </div>
        </div>
        <div
          className="mt-5 h-64 w-full"
          role="img"
          aria-label={`Student registrations over the last ${rangeLabels[range]}`}
        >
          {overviewQuery.isPending ? (
            <div
              className="h-full animate-pulse rounded-lg bg-muted/50"
              aria-label="Loading student registration chart"
            />
          ) : overviewQuery.isSuccess ? (
            <ResponsiveContainer>
              <LineChart data={overviewQuery.data.studentRegistrations}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis
                  dataKey="date"
                  tickFormatter={formatTrendDate}
                  tick={{ fill: 'var(--muted-foreground)', fontSize: 10 }}
                  minTickGap={24}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: 'var(--muted-foreground)', fontSize: 10 }}
                  width={32}
                />
                <Tooltip
                  labelFormatter={(value) => formatTrendDate(String(value))}
                  contentStyle={{
                    background: 'var(--card)',
                    borderColor: 'var(--border)',
                    color: 'var(--foreground)',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="registrations"
                  name="New students"
                  stroke="var(--accent)"
                  strokeWidth={3}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p role="alert" className="pt-8 text-sm text-destructive">
              Registration chart could not be loaded.
            </p>
          )}
        </div>
      </section>

      <section
        aria-label="Public content publishing overview"
        className="mt-4 grid gap-3 sm:grid-cols-2"
      >
        <div className="flex items-center justify-between gap-3 rounded-xl border bg-card p-4">
          <div>
            <p className="text-sm font-medium">Public program catalog</p>
            {programsQuery.isError ? (
              <p role="alert" className="mt-1 text-xs text-destructive">
                Could not load catalog: {programsQuery.error.message}
              </p>
            ) : (
              <p className="mt-1 text-xs text-muted-foreground">
                {programs.length} total programs
              </p>
            )}
          </div>
          <Badge variant="secondary">
            {programsQuery.isSuccess
              ? `${publishedPrograms} published`
              : 'Loading'}
          </Badge>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-xl border bg-card p-4">
          <div>
            <p className="text-sm font-medium">Entrance syllabus</p>
            {syllabusQuery.isError ? (
              <p role="alert" className="mt-1 text-xs text-destructive">
                Could not load syllabus: {syllabusQuery.error.message}
              </p>
            ) : (
              <p className="mt-1 text-xs text-muted-foreground">
                {syllabusGroups.length} syllabus groups
              </p>
            )}
          </div>
          <Badge variant="secondary">
            {syllabusQuery.isSuccess
              ? `${publishedSyllabusGroups} published`
              : 'Loading'}
          </Badge>
        </div>
        {coursesQuery.isError && (
          <p role="alert" className="text-sm text-destructive sm:col-span-2">
            Could not load course publication totals:{' '}
            {coursesQuery.error.message}
          </p>
        )}
        {coursesQuery.isSuccess && (
          <p className="text-xs text-muted-foreground sm:col-span-2">
            {publishedCourses} of {courses.length} learning courses are
            published.
          </p>
        )}
      </section>

      <section aria-labelledby="admin-management-heading" className="mt-10">
        <div className="mb-4">
          <h2
            id="admin-management-heading"
            className="font-display text-xl font-bold"
          >
            Manage the platform
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Open the management workspace for content or user records.
          </p>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2">
          {visibleManagementAreas.map((area) => {
            const Icon = area.icon;
            return (
              <li key={area.href}>
                <Link
                  href={area.href}
                  className="group flex h-full items-start gap-4 rounded-xl border bg-card p-5 transition-colors hover:border-primary/40 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-3">
                      <span className="font-semibold">{area.title}</span>
                      <ArrowRight
                        aria-hidden="true"
                        className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1"
                      />
                    </span>
                    <span className="mt-2 block text-sm leading-6 text-muted-foreground">
                      {area.description}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
