'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import LearningWorkspace from '@/features/learning/components/LearningWorkspace';
import { mecLearningSyllabusOptions } from '@/lib/learning';
import {
  getLearningSubject,
  getLearningTopic,
  getLearningUnit,
} from '@/features/learning/data/syllabus';
import LearningCourseOutline from './learning-course-outline';
import {
  MecSubjectLearningPage,
  MecUnitLearningPage,
} from './mec-learning-curriculum';

function CurriculumStatus({
  message,
  error,
}: {
  message: string;
  error?: string;
}) {
  return (
    <main className="container mx-auto max-w-5xl px-5 py-12">
      <p role={error ? 'alert' : undefined} className={error ? 'text-destructive' : 'text-muted-foreground'}>
        {message}
        {error ? `: ${error}` : ''}
      </p>
    </main>
  );
}

export function MecSubjectRoute({ slug }: { slug: string }) {
  const query = useQuery(mecLearningSyllabusOptions());
  if (query.isPending) return <CurriculumStatus message="Loading MEC curriculum…" />;
  if (query.isError && !query.data) {
    return (
      <CurriculumStatus
        message="Could not load the MEC curriculum"
        error={query.error.message}
      />
    );
  }

  const subject = getLearningSubject(query.data ?? [], slug);
  return subject ? (
    <MecSubjectLearningPage subject={subject} />
  ) : (
    <LearningCourseOutline slug={slug} />
  );
}

export function MecUnitRoute({
  subjectSlug,
  unitSlug,
}: {
  subjectSlug: string;
  unitSlug: string;
}) {
  const query = useQuery(mecLearningSyllabusOptions());
  if (query.isPending) return <CurriculumStatus message="Loading MEC unit…" />;
  if (query.isError && !query.data) {
    return (
      <CurriculumStatus
        message="Could not load the MEC curriculum"
        error={query.error.message}
      />
    );
  }

  const result = getLearningUnit(query.data ?? [], subjectSlug, unitSlug);
  if (!result) {
    return (
      <CurriculumStatus message="This MEC unit is not available in the published syllabus." />
    );
  }
  return <MecUnitLearningPage subject={result.subject} unit={result.unit} />;
}

export function MecTopicRoute({
  subjectSlug,
  unitSlug,
  topicSlug,
}: {
  subjectSlug: string;
  unitSlug: string;
  topicSlug: string;
}) {
  const query = useQuery(mecLearningSyllabusOptions());
  if (query.isPending) return <CurriculumStatus message="Loading MEC lesson…" />;
  if (query.isError && !query.data) {
    return (
      <CurriculumStatus
        message="Could not load the MEC curriculum"
        error={query.error.message}
      />
    );
  }

  const result = getLearningTopic(
    query.data ?? [],
    subjectSlug,
    unitSlug,
    topicSlug,
  );
  if (!result) {
    return (
      <main className="container mx-auto max-w-5xl px-5 py-12">
        <p>This MEC lesson is not available in the published syllabus.</p>
        <Link href="/learn" className="mt-4 inline-block text-primary underline">
          Browse MEC curriculum
        </Link>
      </main>
    );
  }

  return (
    <Suspense
      fallback={<CurriculumStatus message="Loading lesson and practice resources…" />}
    >
      <LearningWorkspace
        key={`${result.subject.slug}-${result.unit.slug}-${result.topic.id}`}
        initialSubject={result.subject.id}
        initialTopicId={result.topic.id}
        routeBased
      />
    </Suspense>
  );
}
