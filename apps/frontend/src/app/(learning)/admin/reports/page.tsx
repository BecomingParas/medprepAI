import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { AuthorizationError, requirePermission } from '@sass-project/auth';
import { PERMISSIONS } from '@sass-project/shared';
import AdminReports from '@/features/pages/admin-reports';

export const metadata: Metadata = {
  title: 'Reports | MedPrep AI Nepal',
  description: 'Generate filtered reports from platform records.',
};

export default async function AdminReportsPage() {
  try {
    await requirePermission(await headers(), PERMISSIONS.manageReports);
  } catch (error) {
    if (error instanceof AuthorizationError) {
      redirect(error.status === 401 ? '/auth/login?next=%2Fadmin%2Freports' : '/dashboard');
    }
    throw error;
  }
  return <AdminReports />;
}
