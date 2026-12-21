'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  BookOpen,
  Check,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  getLearningSubjectPath,
  getLearningTopicPath,
  getLearningUnitPath,
  type LearningSyllabusSubject,
  type LearningSubject,
  type LearningTopic,
} from '../data/syllabus';

type SyllabusSidebarProps = {
  syllabus: LearningSyllabusSubject[];
  subject: LearningSubject;
  topic: LearningTopic;
  onSubjectChange: (subject: LearningSubject) => void;
  onTopicChange: (topic: LearningTopic) => void;
  routeBased?: boolean;
};

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export function SyllabusSidebar({
  syllabus,
  subject,
  topic,
  onSubjectChange,
  onTopicChange,
  routeBased = false,
}: SyllabusSidebarProps) {
  const [search, setSearch] = useState('');
  const [collapsed, setCollapsed] = useState(false);
  const query = normalize(search);

  function renderNavigation(compact = false) {
    if (compact) {
      return (
        <nav className="mt-3 space-y-1" aria-label="MEC subjects">
          {syllabus.map((item) =>
            routeBased ? (
              <Button
                key={item.id}
                asChild
                variant={item.id === subject ? 'secondary' : 'ghost'}
                size="icon"
              >
                <Link
                  href={getLearningSubjectPath(item)}
                  aria-label={item.name}
                  aria-current={item.id === subject ? 'page' : undefined}
                >
                  {item.name.slice(0, 1)}
                </Link>
              </Button>
            ) : (
              <Button
                key={item.id}
                variant={item.id === subject ? 'secondary' : 'ghost'}
                size="icon"
                aria-label={item.name}
                aria-current={item.id === subject ? 'true' : undefined}
                onClick={() => onSubjectChange(item.id)}
              >
                {item.name.slice(0, 1)}
              </Button>
            ),
          )}
        </nav>
      );
    }

    return (
      <>
        <label className="relative mt-3 block">
          <Search
            aria-hidden="true"
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search subjects, units, topics"
            aria-label="Search MEC syllabus"
            className="pl-9"
          />
        </label>

        <nav className="mt-3 space-y-3" aria-label="MEC curriculum">
          {syllabus.map((item) => {
            const subjectMatches = normalize(item.name).includes(query);
            const visibleUnits = item.sections.filter((unit) => {
              if (!query || subjectMatches) return true;
              return (
                normalize(unit.name).includes(query) ||
                unit.topics.some((itemTopic) =>
                  normalize(itemTopic.name).includes(query),
                )
              );
            });
            if (query && !subjectMatches && visibleUnits.length === 0) {
              return null;
            }

            return (
              <section key={item.id} aria-label={`${item.name} syllabus`}>
                {routeBased ? (
                  <Link
                    href={getLearningSubjectPath(item)}
                    aria-current={item.id === subject ? 'page' : undefined}
                    className={`flex items-center justify-between rounded-md px-2 py-2 text-xs font-bold uppercase tracking-wide hover:bg-muted ${
                      item.id === subject
                        ? 'text-foreground'
                        : 'text-muted-foreground'
                    }`}
                  >
                    <span>{item.name}</span>
                    <span className="font-normal normal-case">
                      {item.questions} Q
                    </span>
                  </Link>
                ) : (
                  <Button
                    variant="ghost"
                    aria-current={item.id === subject ? 'true' : undefined}
                    className={`h-9 w-full justify-between px-2 text-xs font-bold uppercase tracking-wide ${
                      item.id === subject
                        ? 'text-foreground'
                        : 'text-muted-foreground'
                    }`}
                    onClick={() => onSubjectChange(item.id)}
                  >
                    <span>{item.name}</span>
                    <span className="font-normal normal-case">
                      {item.questions} Q
                    </span>
                  </Button>
                )}

                {(item.id === subject || query) && visibleUnits.length > 0 && (
                  <div className="ml-2 mt-1 space-y-1 border-l pl-2">
                    {visibleUnits.map((unit) => {
                      const unitMatches = normalize(unit.name).includes(query);
                      const visibleTopics = unit.topics.filter(
                        (itemTopic) =>
                          !query ||
                          subjectMatches ||
                          unitMatches ||
                          normalize(itemTopic.name).includes(query),
                      );

                      return (
                        <div key={unit.id}>
                          <Link
                            href={getLearningUnitPath(item, unit)}
                            className="flex items-start justify-between gap-2 rounded-md px-2 py-1.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
                          >
                            <span>{unit.name}</span>
                            {unit.questions != null && (
                              <span className="shrink-0">{unit.questions} Q</span>
                            )}
                          </Link>
                          {visibleTopics.length > 0 && (
                            <ul className="ml-2 space-y-0.5 border-l pl-2">
                              {visibleTopics.map((itemTopic) => {
                                const selected = itemTopic.id === topic.id;
                                return (
                                  <li key={itemTopic.id}>
                                    {routeBased ? (
                                      <Link
                                        href={getLearningTopicPath(itemTopic)}
                                        aria-current={selected ? 'page' : undefined}
                                        className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-xs hover:bg-muted ${
                                          selected
                                            ? 'bg-muted font-semibold text-foreground'
                                            : 'text-muted-foreground'
                                        }`}
                                      >
                                        {selected ? (
                                          <Check className="size-3.5 shrink-0" />
                                        ) : (
                                          <BookOpen className="size-3.5 shrink-0 opacity-60" />
                                        )}
                                        <span>{itemTopic.name}</span>
                                      </Link>
                                    ) : (
                                      <Button
                                        variant={selected ? 'secondary' : 'ghost'}
                                        aria-current={selected ? 'page' : undefined}
                                        className="h-auto min-h-8 w-full justify-start gap-2 whitespace-normal px-2 py-1.5 text-left text-xs"
                                        onClick={() => onTopicChange(itemTopic)}
                                      >
                                        {selected ? (
                                          <Check className="size-3.5 shrink-0" />
                                        ) : (
                                          <BookOpen className="size-3.5 shrink-0 opacity-60" />
                                        )}
                                        {itemTopic.name}
                                      </Button>
                                    )}
                                  </li>
                                );
                              })}
                            </ul>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
          {query && !syllabus.some((item) =>
            normalize(item.name).includes(query) ||
            item.sections.some((unit) =>
              normalize(unit.name).includes(query) ||
              unit.topics.some((itemTopic) =>
                normalize(itemTopic.name).includes(query),
              ),
            ),
          ) && (
            <p className="px-2 py-3 text-xs text-muted-foreground">
              No matching subject, unit or available lesson topic.
            </p>
          )}
        </nav>
      </>
    );
  }

  return (
    <>
      <details className="rounded-lg border bg-card p-3 lg:hidden">
        <summary className="cursor-pointer px-2 py-1 text-sm font-semibold">
          Browse MEC curriculum
        </summary>
        <div className="pt-2">{renderNavigation()}</div>
      </details>

      <aside
        className={`hidden h-fit rounded-lg border bg-card p-3 lg:block ${
          collapsed ? 'w-16' : 'w-full'
        }`}
        aria-label="Curriculum navigation"
      >
        <div className="flex items-center justify-between gap-2 px-1">
          {!collapsed && (
            <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              MEC curriculum
            </h2>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label={collapsed ? 'Expand curriculum sidebar' : 'Collapse curriculum sidebar'}
            onClick={() => setCollapsed((value) => !value)}
          >
            {collapsed ? (
              <PanelLeftOpen aria-hidden="true" className="size-4" />
            ) : (
              <PanelLeftClose aria-hidden="true" className="size-4" />
            )}
          </Button>
        </div>
        {collapsed ? renderNavigation(true) : renderNavigation()}
        {!collapsed && (
          <p className="mt-4 border-t px-2 pt-3 text-xs leading-5 text-muted-foreground">
            Official MEC Group I units are listed with their question allocation.
            Lesson links appear only where study content is available.
          </p>
        )}
      </aside>
    </>
  );
}
