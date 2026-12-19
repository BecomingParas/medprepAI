import type { Metadata } from 'next';
import LearningCourseOutline from '@/features/pages/learning-course-outline';

type LearningCoursePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: LearningCoursePageProps): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: `Course outline | MedPrep AI Nepal`,
    description: `View the published course outline for ${slug.replaceAll('-', ' ')}.`,
  };
}

export default async function LearningCoursePage({
  params,
}: LearningCoursePageProps) {
  const { slug } = await params;
  return <LearningCourseOutline slug={slug} />;
}
