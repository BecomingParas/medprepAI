import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { AuthorizationError, requirePermission } from '@sass-project/auth';
import { PERMISSIONS } from '@sass-project/shared';
import AdminCourseManagement from '@/features/pages/admin-course-management';

export const metadata: Metadata = {
  title: 'Course Content Management | MedPrep AI Nepal',
  description: 'Manage MBBS entrance preparation courses, modules and lessons.',
};

export default async function AdminContentCoursesPage() {
  try {
    await requirePermission(await headers(), PERMISSIONS.manageContent);
  } catch (error) {
    if (error instanceof AuthorizationError) {
      redirect(
        error.status === 401
          ? '/auth/login?next=%2Fadmin%2Fcontent-courses'
          : '/dashboard',
      );
    }
    throw error;
  }

  return <AdminCourseManagement />;
}
