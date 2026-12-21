import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { AuthorizationError, requirePermission } from '@sass-project/auth';
import { PERMISSIONS } from '@sass-project/shared';
import AdminCourses from '@/features/pages/admin-courses';

export const metadata: Metadata = {
  title: 'Program Catalog Management',
  description: 'Manage published and draft entrance-program catalog entries.',
};

export default async function AdminCoursesPage() {
  try {
    await requirePermission(await headers(), PERMISSIONS.manageContent);
  } catch (error) {
    if (error instanceof AuthorizationError) {
      redirect(
        error.status === 401
          ? '/auth/login?next=%2Fadmin%2Fcourses'
          : '/dashboard',
      );
    }
    throw error;
  }

  return <AdminCourses />;
}
