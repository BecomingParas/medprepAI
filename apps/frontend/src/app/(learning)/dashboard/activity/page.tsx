import type { Metadata } from 'next';
import DashboardActivity from '@/features/pages/dashboard-activity';

export const metadata: Metadata = {
  title: 'Practice Activity',
  description: 'Review recent question attempts and return to topics to practice.',
};

export default function Page() {
  return <DashboardActivity />;
}
