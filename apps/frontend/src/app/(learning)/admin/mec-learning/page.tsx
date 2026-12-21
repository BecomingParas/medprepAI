import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { AuthorizationError, requirePermission } from '@sass-project/auth';
import { PERMISSIONS } from '@sass-project/shared';
import AdminMecLearning from '@/features/pages/admin-mec-learning';

export const metadata: Metadata = {
  title: 'MEC learning content | MedPrep AI Nepal',
  description: 'Review and edit MEC Evolutionary Biology learning content.',
};

export default async function Page() {
  try {
    await requirePermission(await headers(), PERMISSIONS.manageContent);
  } catch (error) {
    if (error instanceof AuthorizationError) {
      redirect(
        error.status === 401
          ? '/auth/login?next=%2Fadmin%2Fmec-learning'
          : '/dashboard',
      );
    }
    throw error;
  }

  return <AdminMecLearning />;
}
