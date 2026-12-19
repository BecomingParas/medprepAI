import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { AuthorizationError, requirePermission } from '@sass-project/auth';
import { PERMISSIONS } from '@sass-project/shared';
import AdminFinance from '@/features/pages/admin-finance';

export const metadata: Metadata = {
  title: 'Finance | MedPrep AI Nepal',
  description: 'Review confirmed payment and subscription records.',
};

export default async function AdminFinancePage() {
  try {
    await requirePermission(await headers(), PERMISSIONS.viewFinance);
  } catch (error) {
    if (error instanceof AuthorizationError) {
      redirect(error.status === 401 ? '/auth/login?next=%2Fadmin%2Ffinance' : '/dashboard');
    }
    throw error;
  }
  return <AdminFinance />;
}
