'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Activity, BookOpen, CreditCard, FileQuestion, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { adminAnalyticsOptions, type AdminDateRange } from '@/lib/admin-dashboard';

const dateRanges: { value: AdminDateRange; label: string }[] = [
  { value: 'LAST_7_DAYS', label: 'Last 7 days' },
  { value: 'LAST_30_DAYS', label: 'Last 30 days' },
  { value: 'LAST_90_DAYS', label: 'Last 90 days' },
  { value: 'THIS_YEAR', label: 'This year' },
  { value: 'TODAY', label: 'Today' },
];

function TrendList({
  title,
  points,
}: {
  title: string;
  points: { bucket: string; count: number }[];
}) {
  const maximum = Math.max(1, ...points.map((point) => point.count));
  const visible = points.slice(-14);
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {visible.length ? (
          <div className="space-y-3">
            {visible.map((point) => (
              <div key={point.bucket} className="grid grid-cols-[5.5rem_1fr_2.5rem] items-center gap-3 text-xs">
                <span className="text-muted-foreground">{point.bucket}</span>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${Math.max(3, (point.count / maximum) * 100)}%` }}
                  />
                </div>
                <span className="text-right font-medium">{point.count}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No activity in this period.</p>
        )}
      </CardContent>
    </Card>
  );
}

export default function AdminAnalytics() {
  const [range, setRange] = useState<AdminDateRange>('LAST_30_DAYS');
  const query = useQuery(adminAnalyticsOptions({ range }));
  const data = query.data;
  const metrics = data
    ? [
        { label: 'Students', value: data.totalStudents, detail: `${data.newRegistrations} new in period`, icon: Users },
        { label: 'Active learners', value: data.activeStudents, detail: 'Active in selected period', icon: Activity },
        { label: 'Courses', value: data.totalCourses, detail: `${data.publishedCourses} published`, icon: BookOpen },
        { label: 'Questions', value: data.totalQuestions, detail: 'Not archived', icon: FileQuestion },
        { label: 'Exam attempts', value: data.submittedExamAttempts, detail: 'Submitted in period', icon: Activity },
        { label: 'Confirmed revenue', value: new Intl.NumberFormat('en-NP', { style: 'currency', currency: 'NPR', maximumFractionDigits: 0 }).format(data.confirmedRevenue), detail: 'Verified completed payments', icon: CreditCard },
      ]
    : [];

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 md:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Administration</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold">Analytics</h1>
          <p className="mt-2 text-sm text-muted-foreground">Live aggregates from persisted learner, course, examination, and payment records.</p>
        </div>
        <label className="grid gap-1 text-xs font-medium">
          Date range
          <select className="h-10 rounded-md border bg-background px-3 text-sm" value={range} onChange={(event) => setRange(event.target.value as AdminDateRange)}>
            {dateRanges.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>
      </header>
      {query.isError && <p role="alert" className="mt-6 text-sm text-destructive">Could not load analytics: {query.error.message}</p>}
      {query.isLoading && <div className="mt-8 grid animate-pulse gap-3 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }, (_, index) => <div key={index} className="h-28 rounded-xl border bg-muted/40" />)}</div>}
      {data && (
        <>
          <section aria-label="Analytics summary" className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {metrics.map((metric) => {
              const Icon = metric.icon;
              return <Card key={metric.label}><CardContent className="flex items-start justify-between p-5"><div><p className="text-sm text-muted-foreground">{metric.label}</p><p className="mt-2 text-2xl font-bold">{metric.value.toLocaleString()}</p><p className="mt-1 text-xs text-muted-foreground">{metric.detail}</p></div><Icon aria-hidden="true" className="size-5 text-primary" /></CardContent></Card>;
            })}
          </section>
          <section className="mt-6 grid gap-4 lg:grid-cols-2">
            <TrendList title="Student registrations" points={data.registrations} />
            <TrendList title="Active students" points={data.activeStudentsTrend} />
            <TrendList title="Course enrollments" points={data.enrollments} />
            <Card><CardHeader><CardTitle>Examination performance</CardTitle></CardHeader><CardContent>
              <p className="mb-4 text-sm text-muted-foreground">Average submitted score: {data.averageExamPercentage == null ? 'No results yet' : `${data.averageExamPercentage}%`}</p>
              {data.examPerformance.length ? <ul className="space-y-3">{data.examPerformance.map((exam) => <li key={exam.examId} className="flex flex-wrap items-center justify-between gap-2 border-b pb-3 last:border-0"><span className="font-medium">{exam.title}</span><span className="text-xs text-muted-foreground">{exam.participants} participants · avg {exam.averagePercentage ?? '—'}%</span></li>)}</ul> : <p className="text-sm text-muted-foreground">No submitted exams in this period.</p>}
            </CardContent></Card>
          </section>
          <section className="mt-6 grid gap-4 lg:grid-cols-2">
            <Card><CardHeader><CardTitle>Course popularity</CardTitle></CardHeader><CardContent>{data.coursePopularity.length ? <ul className="space-y-3">{data.coursePopularity.map((course) => <li key={course.courseId} className="flex justify-between gap-3 border-b pb-2 last:border-0"><span>{course.title}</span><span className="font-semibold">{course.enrollments}</span></li>)}</ul> : <p className="text-sm text-muted-foreground">No course enrollments in this period.</p>}</CardContent></Card>
            <Card><CardHeader><CardTitle>Subject accuracy</CardTitle></CardHeader><CardContent>{data.subjectPerformance.length ? <ul className="space-y-3">{data.subjectPerformance.slice(0, 10).map((subject) => <li key={subject.subject} className="flex justify-between gap-3 border-b pb-2 last:border-0"><span>{subject.subject} <span className="text-xs text-muted-foreground">({subject.attempts} attempts)</span></span><span className="font-semibold">{subject.accuracy}%</span></li>)}</ul> : <p className="text-sm text-muted-foreground">No answer data in this period.</p>}</CardContent></Card>
          </section>
        </>
      )}
    </div>
  );
}
