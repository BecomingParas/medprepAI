import type { Metadata } from 'next';
import PublicCatalogProgram from '@/features/pages/public-catalog-program';

type CoursePageProps = {
  params: Promise<{ slug: string }>;
};

export const metadata: Metadata = {
  title: 'Program details | MedPrep AI Nepal',
  description:
    'Explore program information and entrance preparation resources on MedPrep AI Nepal.',
};

export default async function CoursePage({ params }: CoursePageProps) {
  const { slug } = await params;
  return <PublicCatalogProgram slug={slug} />;
}
