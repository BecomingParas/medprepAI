import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { AuthorizationError, requirePermission } from '@sass-project/auth';
import { PERMISSIONS } from '@sass-project/shared';
import AdminDashboard from '@/features/pages/admin-dashboard';

export const metadata: Metadata = {
  title: 'Admin dashboard | MedPrep AI Nepal',
  description: 'Manage courses and learning content in MedPrep AI Nepal.',
};

export default async function Page() {
  try {
    await requirePermission(await headers(), PERMISSIONS.manageContent);
  } catch (error) {
    if (error instanceof AuthorizationError) {
      redirect(
        error.status === 401 ? '/auth/login?next=%2Fadmin' : '/dashboard',
      );
    }
    throw error;
  }

  return <AdminDashboard />;
}
