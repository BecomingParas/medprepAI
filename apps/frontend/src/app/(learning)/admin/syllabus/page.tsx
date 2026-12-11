import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { AuthorizationError, requirePermission } from '@sass-project/auth';
import { PERMISSIONS } from '@sass-project/shared';
import AdminSyllabus from '@/features/pages/admin-syllabus';

export const metadata: Metadata = {
  title: 'Entrance Syllabus Management',
  description: 'Manage MEC entrance syllabus groups, subjects and topics.',
};

export default async function AdminSyllabusPage() {
  try {
    await requirePermission(await headers(), PERMISSIONS.manageContent);
  } catch (error) {
    if (error instanceof AuthorizationError) {
      redirect(
        error.status === 401
          ? '/auth/login?next=%2Fadmin%2Fsyllabus'
          : '/dashboard',
      );
    }
    throw error;
  }

  return <AdminSyllabus />;
}
