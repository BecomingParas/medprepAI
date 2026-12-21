import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { AuthorizationError, requirePermission } from '@sass-project/auth';
import { PERMISSIONS } from '@sass-project/shared';
import AdminAuditLogs from '@/features/pages/admin-audit-logs';

export const metadata: Metadata = {
  title: 'Audit log | MedPrep AI Nepal',
  description: 'Review the history of administrative changes.',
};

export default async function AdminAuditLogsPage() {
  try {
    await requirePermission(await headers(), PERMISSIONS.viewAuditLogs);
  } catch (error) {
    if (error instanceof AuthorizationError) {
      redirect(error.status === 401 ? '/auth/login?next=%2Fadmin%2Faudit-logs' : '/dashboard');
    }
    throw error;
  }
  return <AdminAuditLogs />;
}
