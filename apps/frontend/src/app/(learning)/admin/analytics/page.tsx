import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { AuthorizationError, requirePermission } from '@sass-project/auth';
import { PERMISSIONS } from '@sass-project/shared';
import AdminAnalytics from '@/features/pages/admin-analytics';

export const metadata: Metadata = {
  title: 'Analytics | MedPrep AI Nepal',
  description: 'Review persisted learner, course, examination, and revenue analytics.',
};

export default async function AdminAnalyticsPage() {
  try {
    await requirePermission(await headers(), PERMISSIONS.viewAnalytics);
  } catch (error) {
    if (error instanceof AuthorizationError) {
      redirect(error.status === 401 ? '/auth/login?next=%2Fadmin%2Fanalytics' : '/dashboard');
    }
    throw error;
  }
  return <AdminAnalytics />;
}
