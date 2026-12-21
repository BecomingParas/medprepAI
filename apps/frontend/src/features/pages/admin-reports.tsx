'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import {
  adminReportOptions,
  type AdminDateRange,
  type AdminReportCategory,
  type AdminReportRow,
} from '@/lib/admin-dashboard';

const categories: { value: AdminReportCategory; label: string }[] = [
  { value: 'STUDENT_REGISTRATIONS', label: 'Student registrations' },
  { value: 'COURSE_ENROLLMENTS', label: 'Course enrollments' },
  { value: 'LEARNING_PROGRESS', label: 'Learning progress' },
  { value: 'EXAM_RESULTS', label: 'Examination results' },
  { value: 'PAYMENTS', label: 'Payments' },
  { value: 'FAILED_PAYMENTS', label: 'Failed payments' },
  { value: 'SUBSCRIPTIONS', label: 'Subscriptions' },
  { value: 'AI_USAGE', label: 'AI usage' },
  { value: 'QUESTION_BANK', label: 'Question bank' },
  { value: 'ACADEMIC_PERFORMANCE', label: 'Academic performance' },
];

const dateRanges: { value: AdminDateRange; label: string }[] = [
  { value: 'LAST_7_DAYS', label: 'Last 7 days' },
  { value: 'LAST_30_DAYS', label: 'Last 30 days' },
  { value: 'LAST_90_DAYS', label: 'Last 90 days' },
  { value: 'THIS_YEAR', label: 'This year' },
  { value: 'TODAY', label: 'Today' },
];

type Column = { label: string; key: keyof AdminReportRow };

function columnsFor(category: AdminReportCategory): Column[] {
  switch (category) {
    case 'STUDENT_REGISTRATIONS':
      return [{ label: 'Registered', key: 'occurredAt' }, { label: 'Name', key: 'studentName' }, { label: 'Email', key: 'studentEmail' }, { label: 'Status', key: 'status' }];
    case 'COURSE_ENROLLMENTS':
    case 'LEARNING_PROGRESS':
      return [{ label: 'Activity date', key: 'occurredAt' }, { label: 'Student', key: 'studentName' }, { label: 'Email', key: 'studentEmail' }, { label: 'Course', key: 'courseTitle' }, { label: 'Status', key: 'status' }];
    case 'EXAM_RESULTS':
      return [{ label: 'Submitted', key: 'occurredAt' }, { label: 'Student', key: 'studentName' }, { label: 'Examination', key: 'examTitle' }, { label: 'Score', key: 'score' }, { label: 'Questions', key: 'totalQuestions' }, { label: 'Percent', key: 'percentage' }];
    case 'PAYMENTS':
    case 'FAILED_PAYMENTS':
      return [{ label: 'Date', key: 'occurredAt' }, { label: 'Student', key: 'studentName' }, { label: 'Email', key: 'studentEmail' }, { label: 'Status', key: 'status' }, { label: 'Amount', key: 'amount' }, { label: 'Currency', key: 'currency' }, { label: 'Method', key: 'paymentMethod' }, { label: 'Plan', key: 'plan' }, { label: 'Transaction', key: 'transactionId' }];
    case 'SUBSCRIPTIONS':
      return [{ label: 'Created', key: 'occurredAt' }, { label: 'Student', key: 'studentName' }, { label: 'Plan', key: 'plan' }, { label: 'Status', key: 'status' }, { label: 'Price', key: 'amount' }, { label: 'Currency', key: 'currency' }];
    case 'AI_USAGE':
      return [{ label: 'Date', key: 'occurredAt' }, { label: 'Student', key: 'studentName' }, { label: 'Questions asked', key: 'questionsAsked' }, { label: 'Tokens used', key: 'tokensUsed' }];
    case 'QUESTION_BANK':
      return [{ label: 'Created', key: 'occurredAt' }, { label: 'Subject', key: 'subject' }, { label: 'Chapter', key: 'chapter' }, { label: 'Difficulty', key: 'difficulty' }, { label: 'Question', key: 'questionStem' }, { label: 'Status', key: 'status' }];
    case 'ACADEMIC_PERFORMANCE':
      return [{ label: 'Subject', key: 'subject' }, { label: 'Chapter', key: 'chapter' }, { label: 'Attempts', key: 'attempts' }, { label: 'Correct', key: 'correct' }, { label: 'Accuracy', key: 'accuracy' }];
  }
}

function csvCell(value: unknown) {
  const raw = value == null ? '' : String(value);
  const text = /^[\t\r ]*[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return `"${text.replaceAll('"', '""')}"`;
}

function downloadCsv(rows: AdminReportRow[], columns: Column[]) {
  const content = [
    columns.map((column) => csvCell(column.label)).join(','),
    ...rows.map((row) => columns.map((column) => csvCell(row[column.key])).join(',')),
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'medprep-admin-report.csv';
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function AdminReports() {
  const [category, setCategory] = useState<AdminReportCategory>('STUDENT_REGISTRATIONS');
  const [range, setRange] = useState<AdminDateRange>('LAST_30_DAYS');
  const [search, setSearch] = useState('');
  const [offset, setOffset] = useState(0);
  const query = useQuery(adminReportOptions(category, { range }, search, offset));
  const columns = columnsFor(category);
  const result = query.data;

  function changeCategory(value: AdminReportCategory) {
    setCategory(value);
    setOffset(0);
  }

  function changeSearch(value: string) {
    setSearch(value);
    setOffset(0);
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 md:px-8">
      <header>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Administration</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold">Reports</h1>
        <p className="mt-2 text-sm text-muted-foreground">Filter persisted platform activity and export the currently displayed page as CSV.</p>
      </header>
      <section aria-label="Report filters" className="mt-6 grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_2fr_auto]">
        <label className="grid gap-1 text-xs font-medium">Report
          <select className="h-10 rounded-md border bg-background px-3 text-sm" value={category} onChange={(event) => changeCategory(event.target.value as AdminReportCategory)}>{categories.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select>
        </label>
        <label className="grid gap-1 text-xs font-medium">Date range
          <select className="h-10 rounded-md border bg-background px-3 text-sm" value={range} onChange={(event) => { setRange(event.target.value as AdminDateRange); setOffset(0); }}>{dateRanges.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select>
        </label>
        <label className="grid gap-1 text-xs font-medium">Search
          <Input value={search} onChange={(event) => changeSearch(event.target.value)} placeholder="Search matching records" maxLength={100} />
        </label>
        <Button className="self-end" variant="outline" disabled={!result?.rows.length} onClick={() => result && downloadCsv(result.rows, columns)}><Download aria-hidden="true" /> Export current page</Button>
      </section>
      {query.isError && <p role="alert" className="mt-5 text-sm text-destructive">Could not load report: {query.error.message}</p>}
      <Card className="mt-5 overflow-hidden">
        <CardContent className="p-0">
          {query.isLoading ? <div className="animate-pulse p-8 text-sm text-muted-foreground">Loading report…</div> : result?.rows.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-muted/50 text-xs uppercase text-muted-foreground"><tr>{columns.map((column) => <th key={column.key} className="px-4 py-3 font-semibold">{column.label}</th>)}</tr></thead>
                <tbody>{result.rows.map((row) => <tr key={row.id} className="border-t align-top">{columns.map((column) => <td key={column.key} className="max-w-72 px-4 py-3">{column.key === 'occurredAt' && row.occurredAt ? new Date(row.occurredAt).toLocaleString() : row[column.key] ?? '—'}</td>)}</tr>)}</tbody>
              </table>
            </div>
          ) : !query.isError ? <div className="p-10 text-center text-sm text-muted-foreground">No records match these filters.</div> : null}
        </CardContent>
      </Card>
      <footer className="mt-4 flex items-center justify-between gap-3 text-sm text-muted-foreground">
        <span>{result ? `${result.total.toLocaleString()} matching records` : ' '}</span>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" disabled={offset === 0 || query.isFetching} onClick={() => setOffset((value) => Math.max(0, value - 25))}>Previous</Button>
          <span className="text-xs">Page {Math.floor(offset / 25) + 1}</span>
          <Button variant="outline" size="sm" disabled={!result || offset + result.rows.length >= result.total || query.isFetching} onClick={() => setOffset((value) => value + 25)}>Next</Button>
        </div>
      </footer>
    </div>
  );
}
