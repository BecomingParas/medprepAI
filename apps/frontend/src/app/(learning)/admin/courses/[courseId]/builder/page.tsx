'use client';

import { useParams } from 'next/navigation';
import CourseBuilder from '@/features/pages/course-builder';
import { Card, CardContent } from '@/components/ui/card';

export default function CourseBuilderPage() {
  const params = useParams();
  const courseId = params.courseId as string;

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Course Builder Component */}
      <CourseBuilder courseId={courseId} />

      {/* Help Card */}
      <Card className="border-muted">
        <CardContent className="pt-6">
          <h3 className="font-semibold mb-2">📚 Course Builder Guide</h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• <strong>Modules</strong> represent subjects/topics (e.g., "Organic Chemistry", "Mechanics")</li>
            <li>• <strong>Lessons</strong> are individual theory pages within modules</li>
            <li>• Use drag handles to reorder modules and lessons</li>
            <li>• Use the edit action on a lesson to open its content editor</li>
            <li>• Toggle publish status to control student visibility</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
