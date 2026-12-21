import { MecSubjectRoute } from '@/features/pages/mec-learning-routes';

type LearningCoursePageProps = {
  params: Promise<{ slug: string }>;
};

export default async function LearningCoursePage({
  params,
}: LearningCoursePageProps) {
  const { slug } = await params;
  return <MecSubjectRoute slug={slug} />;
}
