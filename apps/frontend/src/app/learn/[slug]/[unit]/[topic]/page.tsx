import { MecTopicRoute } from '@/features/pages/mec-learning-routes';

type MecTopicPageProps = {
  params: Promise<{ slug: string; unit: string; topic: string }>;
};

export default async function MecTopicPage({ params }: MecTopicPageProps) {
  const { slug, unit, topic } = await params;
  return (
    <MecTopicRoute
      subjectSlug={slug}
      unitSlug={unit}
      topicSlug={topic}
    />
  );
}
