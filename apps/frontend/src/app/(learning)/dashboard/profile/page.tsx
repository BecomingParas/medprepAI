import type { Metadata } from 'next';
import DashboardProfile from '@/features/pages/dashboard-profile';

export const metadata: Metadata = {
  title: 'Profile',
  description: 'View and update your MedPrep AI student profile.',
};

export default function Page() {
  return <DashboardProfile />;
}
