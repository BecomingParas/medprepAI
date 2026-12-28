import CourseLesson from '@/features/pages/course-lesson';

type CourseLessonPageProps = {
  params: Promise<{ slug: string; lessonSlug: string }>;
};

export default async function CourseLessonPage({
  params,
}: CourseLessonPageProps) {
  const { slug, lessonSlug } = await params;
  return <CourseLesson courseSlug={slug} lessonSlug={lessonSlug} />;
}
