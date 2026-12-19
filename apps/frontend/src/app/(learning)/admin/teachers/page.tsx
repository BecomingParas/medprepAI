import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { AuthorizationError, requirePermission } from '@sass-project/auth';
import { PERMISSIONS } from '@sass-project/shared';
import AdminUserDirectory from '@/features/pages/admin-user-directory';

export const metadata: Metadata = {
  title: 'Teachers | MedPrep AI Nepal',
  description: 'Search teachers and review their assigned course activity.',
};

export default async function AdminTeachersPage() {
  try {
    await requirePermission(await headers(), PERMISSIONS.manageUsers);
  } catch (error) {
    if (error instanceof AuthorizationError) {
      redirect(
        error.status === 401
          ? '/auth/login?next=%2Fadmin%2Fteachers'
          : '/dashboard',
      );
    }
    throw error;
  }

  return <AdminUserDirectory role="teacher" />;
}
