import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { AuthorizationError, requirePermission } from '@sass-project/auth';
import { PERMISSIONS } from '@sass-project/shared';
import Admin from '@/features/pages/admin';

export const metadata: Metadata = {
  title: 'Question & chapter management | MedPrep AI Nepal',
  description: 'Manage practice questions, chapters and verified past papers.',
};

export default async function AdminQuestionsPage() {
  try {
    await requirePermission(await headers(), PERMISSIONS.manageContent);
  } catch (error) {
    if (error instanceof AuthorizationError) {
      redirect(
        error.status === 401
          ? '/auth/login?next=%2Fadmin%2Fquestions'
          : '/dashboard',
      );
    }
    throw error;
  }

  return <Admin />;
}
