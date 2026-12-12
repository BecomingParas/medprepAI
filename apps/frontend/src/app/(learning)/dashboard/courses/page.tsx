import type { Metadata } from 'next';
import DashboardCourseCatalog from '@/features/pages/dashboard-course-catalog';

export const metadata: Metadata = {
  title: 'Course Catalog',
  description:
    'Explore medical, paramedical and applied science programs in your learning workspace.',
};

export default function DashboardCoursesPage() {
  return <DashboardCourseCatalog />;
}
