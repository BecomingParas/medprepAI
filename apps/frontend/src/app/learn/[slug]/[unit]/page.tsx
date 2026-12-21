import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLearningUnit } from '@/features/learning/data/syllabus';
import { MecUnitLearningPage } from '@/features/pages/mec-learning-curriculum';

type MecUnitPageProps = {
  params: Promise<{ slug: string; unit: string }>;
};

export async function generateMetadata({
  params,
}: MecUnitPageProps): Promise<Metadata> {
  const { slug, unit } = await params;
  const result = getLearningUnit(slug, unit);
  if (!result) {
    return { title: 'MEC unit | MedPrep AI Nepal' };
  }

  return {
    title: `${result.unit.name} · ${result.subject.name} | MedPrep AI Nepal`,
    description: `${result.unit.name} syllabus coverage and available ${result.subject.name} learning materials for MEC Group I.`,
  };
}

export default async function MecUnitPage({ params }: MecUnitPageProps) {
  const { slug, unit } = await params;
  const result = getLearningUnit(slug, unit);
  if (!result) notFound();

  return (
    <MecUnitLearningPage subject={result.subject} unit={result.unit} />
  );
}
