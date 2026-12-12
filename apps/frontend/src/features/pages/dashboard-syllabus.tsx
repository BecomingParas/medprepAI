'use client';

import { useQuery } from '@tanstack/react-query';
import { ChevronDown, FileText } from 'lucide-react';
import { entranceSyllabusGroupsOptions } from '@/lib/catalog';

export default function DashboardSyllabus() {
  const groupsQuery = useQuery(entranceSyllabusGroupsOptions());

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-8 md:px-8">
      <header className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
          Learning workspace
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold">
          Entrance syllabus
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Review the published MEC program groups, subject weightage and
          topic-level coverage.
        </p>
      </header>

      {groupsQuery.isPending && (
        <p className="text-sm text-muted-foreground">
          Loading published syllabus…
        </p>
      )}
      {groupsQuery.isError && (
        <p role="alert" className="text-sm text-destructive">
          Could not load the syllabus: {groupsQuery.error.message}
        </p>
      )}
      {groupsQuery.isSuccess && groupsQuery.data.length === 0 && (
        <div className="rounded-xl border border-dashed bg-card p-10 text-center">
          <FileText
            aria-hidden="true"
            className="mx-auto size-8 text-muted-foreground"
          />
          <p className="mt-3 text-sm font-semibold">No syllabus published</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Published syllabus groups will appear here.
          </p>
        </div>
      )}

      {groupsQuery.isSuccess && groupsQuery.data.length > 0 && (
        <div className="space-y-5">
          {groupsQuery.data.map((group) => (
            <section
              key={group.id}
              className="overflow-hidden rounded-xl border bg-card"
            >
              <div className="border-b bg-muted/30 p-5 md:p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  MEC entrance group {group.groupNumber}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold">
                  {group.title}
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {group.programs}
                </p>
              </div>
              <div className="grid gap-3 p-4 md:grid-cols-2 md:p-6">
                {group.subjects.map((subject) => (
                  <details
                    key={subject.name}
                    className="group rounded-lg border"
                  >
                    <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
                      <span className="grid size-8 shrink-0 place-items-center rounded-md bg-primary/10 text-xs font-bold text-primary">
                        {subject.questions}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">
                          {subject.name}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {subject.topics.length} topics · {subject.questions}{' '}
                          questions
                        </span>
                      </span>
                      <ChevronDown
                        aria-hidden="true"
                        className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                      />
                    </summary>
                    <ol className="divide-y border-t px-4">
                      {subject.topics.map((topic, index) => (
                        <li key={`${topic.name}-${index}`} className="py-3">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="text-sm font-semibold">
                                {topic.name}
                              </h3>
                              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                                {topic.coverage}
                              </p>
                            </div>
                            {topic.questions != null && (
                              <span className="shrink-0 rounded-md bg-muted px-2 py-1 text-xs font-medium">
                                {topic.questions} Q
                              </span>
                            )}
                          </div>
                        </li>
                      ))}
                    </ol>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
