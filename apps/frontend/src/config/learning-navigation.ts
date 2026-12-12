import {
  BookOpen,
  Bookmark,
  ChartNoAxesCombined,
  Clock,
  FileText,
  LayoutDashboard,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type LearningRole = 'student' | 'admin';

export type LearningNavigationItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  requiredRole?: LearningRole;
};

export type LearningNavigationGroup = {
  label: string;
  items: readonly LearningNavigationItem[];
};

export const learningNavigationGroups = [
  {
    label: 'Workspace',
    items: [
      { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      {
        href: '/dashboard/courses',
        label: 'Course catalog',
        icon: BookOpen,
      },
      { href: '/dashboard/syllabus', label: 'Syllabus', icon: FileText },
      { href: '/lessons', label: 'Lessons', icon: BookOpen },
    ],
  },
  {
    label: 'Exam preparation',
    items: [
      {
        href: '/practice',
        label: 'Practice questions',
        icon: ChartNoAxesCombined,
      },
      { href: '/mock', label: 'Mock examinations', icon: Clock },
      { href: '/past-papers', label: 'Past papers', icon: FileText },
      { href: '/revision', label: 'Revision centre', icon: Bookmark },
    ],
  },
  {
    label: 'AI & performance',
    items: [
      { href: '/tutor', label: 'AI tutor', icon: Sparkles },
      {
        href: '/progress',
        label: 'Performance analytics',
        icon: ChartNoAxesCombined,
      },
    ],
  },
  {
    label: 'Account',
    items: [
      {
        href: '/dashboard/profile',
        label: 'Profile and settings',
        icon: UserRound,
      },
    ],
  },
  {
    label: 'Administration',
    items: [
      {
        href: '/admin',
        label: 'Admin console',
        icon: ShieldCheck,
        requiredRole: 'admin',
      },
      {
        href: '/admin/content-courses',
        label: 'Learning Content',
        icon: BookOpen,
        requiredRole: 'admin',
      },
      {
        href: '/admin/courses',
        label: 'Course management',
        icon: BookOpen,
        requiredRole: 'admin',
      },
      {
        href: '/admin/syllabus',
        label: 'Syllabus management',
        icon: FileText,
        requiredRole: 'admin',
      },
    ],
  },
] as const satisfies readonly LearningNavigationGroup[];

const learningWorkspaceRoutes = [
  '/admin',
  '/dashboard',
  '/lessons',
  '/mock',
  '/past-papers',
  '/practice',
  '/progress',
  '/revision',
  '/tutor',
] as const;

const publicStudyRoutes = [
  '/lessons',
  '/mock',
  '/past-papers',
  '/practice',
  '/tutor',
] as const;

export function matchesLearningRoute(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function getVisibleLearningNavigationGroups(role: LearningRole) {
  return learningNavigationGroups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) => !item.requiredRole || item.requiredRole === role,
      ),
    }))
    .filter((group) => group.items.length > 0);
}

export function getActiveLearningNavigationHref(
  pathname: string,
  role: LearningRole,
): string | undefined {
  return getVisibleLearningNavigationGroups(role)
    .flatMap((group) => group.items)
    .filter((item) => matchesLearningRoute(pathname, item.href))
    .sort((left, right) => right.href.length - left.href.length)[0]?.href;
}

export function isLearningWorkspaceRoute(pathname: string): boolean {
  return learningWorkspaceRoutes.some((href) =>
    matchesLearningRoute(pathname, href),
  );
}

export function isPublicStudyRoute(pathname: string): boolean {
  return publicStudyRoutes.some((href) => pathname === href);
}
