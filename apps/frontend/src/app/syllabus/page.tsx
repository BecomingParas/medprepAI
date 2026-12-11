import type { Metadata } from 'next';
import EntranceSyllabusPage from '@/features/pages/entrance-syllabus-page';

export const metadata: Metadata = {
  title: 'Entrance Exam Syllabus | MedPrep AI Nepal',
  description:
    'Explore the revised 2026 MEC Bachelor Level Common Entrance Examination syllabus, program groups, subject weightage and topic coverage.',
  openGraph: {
    title: 'MEC Entrance Exam Syllabus | MedPrep AI Nepal',
    description:
      'Explore examination groups, subject weightage and syllabus topics for Nepal medical entrance preparation.',
    type: 'website',
  },
};

export default function SyllabusPage() {
  return (
    <main id="main-content">
      <EntranceSyllabusPage />
    </main>
  );
}
