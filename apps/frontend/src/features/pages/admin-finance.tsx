'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CreditCard, RotateCcw, ShieldCheck, TriangleAlert } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  adminFinanceOptions,
  adminPaymentsOptions,
  type AdminDateRange,
} from '@/lib/admin-dashboard';

const dateRanges: { value: AdminDateRange; label: string }[] = [
  { value: 'LAST_7_DAYS', label: 'Last 7 days' },
  { value: 'LAST_30_DAYS', label: 'Last 30 days' },
  { value: 'LAST_90_DAYS', label: 'Last 90 days' },
  { value: 'THIS_YEAR', label: 'This year' },
  { value: 'TODAY', label: 'Today' },
];

const money = (amount: number) =>
  new Intl.NumberFormat('en-NP', { style: 'currency', currency: 'NPR', maximumFractionDigits: 0 }).format(amount);

export default function AdminFinance() {
  const [range, setRange] = useState<AdminDateRange>('LAST_30_DAYS');
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [offset, setOffset] = useState(0);
  const date = { range };
  const overviewQuery = useQuery(adminFinanceOptions(date));
  const paymentsQuery = useQuery(adminPaymentsOptions(date, status, search, offset));
  const overview = overviewQuery.data;
  const payments = paymentsQuery.data;
  const summary = overview ? [
    { label: 'Confirmed revenue', value: money(overview.confirmedRevenue), detail: 'Verified completed payments', icon: ShieldCheck },
    { label: 'Completed', value: overview.successfulTransactions, detail: 'Confirmed transactions', icon: CreditCard },
    { label: 'Pending', value: overview.pendingTransactions, detail: 'Awaiting provider confirmation', icon: CreditCard },
    { label: 'Failed', value: overview.failedTransactions, detail: 'Failed payment attempts', icon: TriangleAlert },
    { label: 'Amount recorded as refunded', value: money(overview.refundedAmount), detail: `${overview.refundedTransactions} payment records; provider refunds are not implemented`, icon: RotateCcw },
  ] : [];

  function resetPage() {
    setOffset(0);
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 md:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Administration</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold">Finance</h1>
          <p className="mt-2 text-sm text-muted-foreground">Payment records and revenue from confirmed provider callbacks. No manual refund action is available.</p>
        </div>
        <label className="grid gap-1 text-xs font-medium">Date range
          <select className="h-10 rounded-md border bg-background px-3 text-sm" value={range} onChange={(event) => { setRange(event.target.value as AdminDateRange); resetPage(); }}>{dateRanges.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select>
        </label>
      </header>
      {overviewQuery.isError && <p role="alert" className="mt-5 text-sm text-destructive">Could not load finance summary: {overviewQuery.error.message}</p>}
      {overviewQuery.isLoading ? <div className="mt-6 grid animate-pulse gap-3 sm:grid-cols-2 lg:grid-cols-5">{Array.from({ length: 5 }, (_, index) => <div key={index} className="h-28 rounded-xl border bg-muted/40" />)}</div> : overview && (
        <section aria-label="Finance summary" className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {summary.map((item) => { const Icon = item.icon; return <Card key={item.label}><CardContent className="p-5"><Icon aria-hidden="true" className="size-5 text-primary" /><p className="mt-3 text-sm text-muted-foreground">{item.label}</p><p className="mt-1 text-xl font-bold">{item.value.toLocaleString()}</p><p className="mt-1 text-xs text-muted-foreground">{item.detail}</p></CardContent></Card>; })}
        </section>
      )}
      {overview && (
        <section className="mt-5 grid gap-4 lg:grid-cols-2">
          <Card><CardHeader><CardTitle>Monthly confirmed revenue</CardTitle></CardHeader><CardContent>{overview.monthlyRevenue.length ? <ul className="space-y-3">{overview.monthlyRevenue.map((point) => <li key={point.month} className="flex justify-between border-b pb-2 last:border-0"><span>{point.month}</span><strong>{money(point.amount)}</strong></li>)}</ul> : <p className="text-sm text-muted-foreground">No confirmed revenue in this period.</p>}</CardContent></Card>
          <Card><CardHeader><CardTitle>Subscriptions</CardTitle></CardHeader><CardContent><h3 className="text-xs font-semibold uppercase text-muted-foreground">By status</h3><div className="mt-2 flex flex-wrap gap-2">{overview.subscriptionsByStatus.map((row) => <span key={row.status} className="rounded-full border px-3 py-1 text-xs">{row.status}: {row.count}</span>)}</div><h3 className="mt-5 text-xs font-semibold uppercase text-muted-foreground">By plan</h3><div className="mt-2 flex flex-wrap gap-2">{overview.subscriptionsByPlan.map((row) => <span key={row.status} className="rounded-full border px-3 py-1 text-xs">{row.status}: {row.count}</span>)}</div></CardContent></Card>
        </section>
      )}
      <section className="mt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><h2 className="font-display text-xl font-bold">Transactions</h2><p className="mt-1 text-sm text-muted-foreground">Provider payment records; transaction identifiers are shown only when stored.</p></div>
          <div className="flex flex-wrap gap-2">
            <label className="sr-only" htmlFor="payment-status">Payment status</label>
            <select id="payment-status" className="h-10 rounded-md border bg-background px-3 text-sm" value={status} onChange={(event) => { setStatus(event.target.value); resetPage(); }}><option value="">All statuses</option><option value="COMPLETED">Completed</option><option value="PENDING">Pending</option><option value="FAILED">Failed</option><option value="REFUNDED">Refunded</option></select>
            <Input className="w-56" value={search} onChange={(event) => { setSearch(event.target.value); resetPage(); }} placeholder="Search transactions" maxLength={100} aria-label="Search payments" />
          </div>
        </div>
        {paymentsQuery.isError && <p role="alert" className="mt-4 text-sm text-destructive">Could not load payments: {paymentsQuery.error.message}</p>}
        <Card className="mt-4 overflow-hidden"><CardContent className="p-0">
          {paymentsQuery.isLoading ? <p className="animate-pulse p-8 text-sm text-muted-foreground">Loading payments…</p> : payments?.rows.length ? <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-muted/50 text-xs uppercase text-muted-foreground"><tr>{['Date', 'Student', 'Plan', 'Status', 'Amount', 'Method', 'Transaction'].map((column) => <th key={column} className="px-4 py-3">{column}</th>)}</tr></thead><tbody>{payments.rows.map((payment) => <tr key={payment.id} className="border-t"><td className="px-4 py-3">{new Date(payment.createdAt).toLocaleDateString()}</td><td className="px-4 py-3"><span className="block font-medium">{payment.studentName}</span><span className="text-xs text-muted-foreground">{payment.studentEmail}</span></td><td className="px-4 py-3">{payment.plan}</td><td className="px-4 py-3">{payment.status}</td><td className="px-4 py-3">{money(payment.amount)}</td><td className="px-4 py-3">{payment.method}</td><td className="px-4 py-3">{payment.transactionId ?? '—'}</td></tr>)}</tbody></table></div> : !paymentsQuery.isError ? <p className="p-10 text-center text-sm text-muted-foreground">No transactions match these filters.</p> : null}
        </CardContent></Card>
        <div className="mt-3 flex items-center justify-between text-sm text-muted-foreground"><span>{payments ? `${payments.total.toLocaleString()} transactions` : ''}</span><div className="flex items-center gap-2"><Button variant="outline" size="sm" disabled={offset === 0 || paymentsQuery.isFetching} onClick={() => setOffset((value) => Math.max(0, value - 25))}>Previous</Button><span className="text-xs">Page {Math.floor(offset / 25) + 1}</span><Button variant="outline" size="sm" disabled={!payments || offset + payments.rows.length >= payments.total || paymentsQuery.isFetching} onClick={() => setOffset((value) => value + 25)}>Next</Button></div></div>
      </section>
    </div>
  );
}
