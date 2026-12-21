import type { Metadata } from 'next';
import DashboardSyllabus from '@/features/pages/dashboard-syllabus';

export const metadata: Metadata = {
  title: 'Entrance Exam Syllabus',
  description:
    'Explore the MEC Bachelor Level Common Entrance Examination syllabus in your learning workspace.',
};

export default function DashboardSyllabusPage() {
  return <DashboardSyllabus />;
}
