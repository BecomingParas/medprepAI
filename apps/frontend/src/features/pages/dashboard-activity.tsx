'use client';

import Link from 'next/link';
import { useInfiniteQuery } from '@tanstack/react-query';
import { ArrowLeft, ListChecks } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeading } from '@/components/StudyUI';
import { RecentActivity } from '@/features/dashboard/components/DashboardSections';
import { readAttemptHistory } from '@/lib/learning';

const pageSize = 20;

export default function DashboardActivity() {
  const history = useInfiniteQuery({
    queryKey: ['attempt-history'],
    initialPageParam: 0,
    queryFn: ({ pageParam }) => readAttemptHistory(pageSize, pageParam),
    getNextPageParam: (lastPage, _pages, lastPageParam) =>
      lastPage.hasMore ? lastPageParam + pageSize : undefined,
    staleTime: 30_000,
  });
  const attempts = history.data?.pages.flatMap((page) => page.attempts) ?? [];

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <PageHeading
        eyebrow="Your learning record"
        title="Practice activity"
        description="Review your recent question attempts and return to a topic whenever you need."
        action={
          <Button asChild variant="outline">
            <Link href="/dashboard">
              <ArrowLeft aria-hidden="true" /> Dashboard
            </Link>
          </Button>
        }
      />
      {history.isError ? (
        <p role="alert" className="rounded-lg border border-destructive/30 p-4 text-sm text-destructive">
          {history.error instanceof Error
            ? history.error.message
            : 'Could not load your practice activity.'}
        </p>
      ) : !attempts.length ? (
        <div className="rounded-xl border border-dashed p-8 text-center">
          <ListChecks
            aria-hidden="true"
            className="mx-auto size-6 text-muted-foreground"
          />
          <h2 className="mt-3 font-semibold">No practice activity yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Your answers will appear here after your first practice session.
          </p>
          <Button asChild className="mt-5">
            <Link href="/practice">Start practicing</Link>
          </Button>
        </div>
      ) : (
        <>
          <RecentActivity attempts={attempts} showAllLink={false} />
          <p className="text-center text-xs text-muted-foreground">
            Showing {attempts.length} recent attempts
          </p>
          {history.hasNextPage && (
            <div className="flex justify-center">
              <Button
                variant="outline"
                disabled={history.isFetchingNextPage}
                onClick={() => void history.fetchNextPage()}
              >
                {history.isFetchingNextPage ? 'Loading…' : 'Load more activity'}
              </Button>
            </div>
          )}
        </>
      )}
    </main>
  );
}
