import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { AuthorizationError, requireAnyPermission } from '@sass-project/auth';
import { PERMISSIONS } from '@sass-project/shared';
import AdminSettings from '@/features/pages/admin-settings';

export const metadata: Metadata = {
  title: 'Platform settings | MedPrep AI Nepal',
  description: 'Manage platform details and review administrator permissions.',
};

export default async function AdminSettingsPage() {
  try {
    await requireAnyPermission(await headers(), [
      PERMISSIONS.manageSettings,
      PERMISSIONS.manageRoles,
    ]);
  } catch (error) {
    if (error instanceof AuthorizationError) {
      redirect(error.status === 401 ? '/auth/login?next=%2Fadmin%2Fsettings' : '/dashboard');
    }
    throw error;
  }
  return <AdminSettings />;
}
