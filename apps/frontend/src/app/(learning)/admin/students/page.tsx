import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { AuthorizationError, requirePermission } from '@sass-project/auth';
import { PERMISSIONS } from '@sass-project/shared';
import AdminUserDirectory from '@/features/pages/admin-user-directory';

export const metadata: Metadata = {
  title: 'Students | MedPrep AI Nepal',
  description: 'Search students and review their learning activity.',
};

export default async function AdminStudentsPage() {
  try {
    await requirePermission(await headers(), PERMISSIONS.manageUsers);
  } catch (error) {
    if (error instanceof AuthorizationError) {
      redirect(
        error.status === 401
          ? '/auth/login?next=%2Fadmin%2Fstudents'
          : '/dashboard',
      );
    }
    throw error;
  }

  return <AdminUserDirectory role="student" />;
}
