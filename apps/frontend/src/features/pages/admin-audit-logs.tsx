'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { adminAuditLogsOptions } from '@/lib/admin-dashboard';

export default function AdminAuditLogs() {
  const [offset, setOffset] = useState(0);
  const query = useQuery(adminAuditLogsOptions(offset));
  const data = query.data;

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 md:px-8">
      <header>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Administration</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold">Audit log</h1>
        <p className="mt-2 text-sm text-muted-foreground">A durable record of administrative changes; sensitive values are intentionally excluded.</p>
      </header>
      {query.isError && <p role="alert" className="mt-5 text-sm text-destructive">Could not load audit records: {query.error.message}</p>}
      <Card className="mt-6 overflow-hidden"><CardContent className="p-0">
        {query.isLoading ? <p className="animate-pulse p-8 text-sm text-muted-foreground">Loading audit records…</p> : data?.rows.length ? <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm"><thead className="bg-muted/50 text-xs uppercase text-muted-foreground"><tr>{['Time', 'Actor', 'Action', 'Resource', 'Details'].map((label) => <th key={label} className="px-4 py-3">{label}</th>)}</tr></thead><tbody>{data.rows.map((row) => <tr key={row.id} className="border-t align-top"><td className="whitespace-nowrap px-4 py-3">{new Date(row.createdAt).toLocaleString()}</td><td className="px-4 py-3">{row.actorName ?? 'System'}</td><td className="px-4 py-3"><span className="font-medium">{row.action}</span><span className="block text-xs text-muted-foreground">{row.success ? 'Succeeded' : 'Failed'}</span></td><td className="px-4 py-3">{row.resourceType}{row.resourceId ? ` · ${row.resourceId}` : ''}</td><td className="max-w-64 break-words px-4 py-3 text-xs text-muted-foreground">{row.metadata ?? '—'}</td></tr>)}</tbody></table></div> : !query.isError ? <p className="p-10 text-center text-sm text-muted-foreground">No administrative actions have been recorded.</p> : null}
      </CardContent></Card>
      <footer className="mt-4 flex items-center justify-between text-sm text-muted-foreground"><span>{data ? `${data.total.toLocaleString()} audit records` : ''}</span><div className="flex items-center gap-2"><Button variant="outline" size="sm" disabled={offset === 0 || query.isFetching} onClick={() => setOffset((value) => Math.max(0, value - 25))}>Previous</Button><span className="text-xs">Page {Math.floor(offset / 25) + 1}</span><Button variant="outline" size="sm" disabled={!data || offset + data.rows.length >= data.total || query.isFetching} onClick={() => setOffset((value) => value + 25)}>Next</Button></div></footer>
    </div>
  );
}
