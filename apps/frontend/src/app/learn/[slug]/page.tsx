import type { Metadata } from 'next';
import { getLearningSubject } from '@/features/learning/data/syllabus';
import LearningCourseOutline from '@/features/pages/learning-course-outline';
import { MecSubjectLearningPage } from '@/features/pages/mec-learning-curriculum';

type LearningCoursePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: LearningCoursePageProps): Promise<Metadata> {
  const { slug } = await params;
  const subject = getLearningSubject(slug);
  if (subject) {
    return {
      title: `${subject.name} · MEC 2026 Learning Portal | MedPrep AI Nepal`,
      description: `${subject.sections.length} official MEC units and ${subject.questions} questions. Browse available ${subject.name} learning materials.`,
    };
  }

  return {
    title: 'Course outline | MedPrep AI Nepal',
    description: `View the published course outline for ${slug.replaceAll('-', ' ')}.`,
  };
}

export default async function LearningCoursePage({
  params,
}: LearningCoursePageProps) {
  const { slug } = await params;
  const subject = getLearningSubject(slug);
  if (subject) {
    return <MecSubjectLearningPage subject={subject} />;
  }
  return <LearningCourseOutline slug={slug} />;
}
