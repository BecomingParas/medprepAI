import { MecUnitRoute } from '@/features/pages/mec-learning-routes';

type MecUnitPageProps = {
  params: Promise<{ slug: string; unit: string }>;
};

export default async function MecUnitPage({ params }: MecUnitPageProps) {
  const { slug, unit } = await params;
  return <MecUnitRoute subjectSlug={slug} unitSlug={unit} />;
}
