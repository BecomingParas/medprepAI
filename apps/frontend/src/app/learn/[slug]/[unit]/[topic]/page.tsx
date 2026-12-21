import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import LearningWorkspace from '@/features/learning/components/LearningWorkspace';
import { getLearningTopic } from '@/features/learning/data/syllabus';

type MecTopicPageProps = {
  params: Promise<{ slug: string; unit: string; topic: string }>;
};

export async function generateMetadata({
  params,
}: MecTopicPageProps): Promise<Metadata> {
  const { slug, unit, topic } = await params;
  const result = getLearningTopic(slug, unit, topic);
  if (!result) {
    return { title: 'MEC lesson | MedPrep AI Nepal' };
  }

  return {
    title: `${result.topic.name} · ${result.subject.name} | MedPrep AI Nepal`,
    description: result.topic.description,
  };
}

export default async function MecTopicPage({ params }: MecTopicPageProps) {
  const { slug, unit, topic } = await params;
  const result = getLearningTopic(slug, unit, topic);
  if (!result) notFound();

  return (
    <Suspense
      fallback={
        <main className="container mx-auto max-w-7xl px-5 py-12">
          <p className="text-sm text-muted-foreground">
            Loading lesson and practice resources…
          </p>
        </main>
      }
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
