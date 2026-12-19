import {
  BookOpen,
  Bookmark,
  ChartNoAxesCombined,
  Clock,
  CreditCard,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Settings,
  Sparkles,
  Users,
  UserRound,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { PERMISSIONS, type Permission } from '@sass-project/shared';

export type LearningRole = 'student' | 'admin';

export type LearningNavigationItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  permission?: Permission;
  anyPermissions?: readonly Permission[];
};

export type LearningNavigationGroup = {
  label: string;
  items: readonly LearningNavigationItem[];
};

const studentNavigationGroups = [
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
] as const satisfies readonly LearningNavigationGroup[];

const adminNavigationGroups = [
  {
    label: 'Overview',
    items: [
      {
        href: '/admin',
        label: 'Dashboard',
        icon: LayoutDashboard,
        permission: PERMISSIONS.manageContent,
      },
    ],
  },
  {
    label: 'Academic management',
    items: [
      {
        href: '/admin/content-courses',
        label: 'Courses & lessons',
        icon: BookOpen,
        permission: PERMISSIONS.manageContent,
      },
      {
        href: '/admin/courses',
        label: 'Program catalog',
        icon: GraduationCap,
        permission: PERMISSIONS.manageContent,
      },
      {
        href: '/admin/questions',
        label: 'Questions & chapters',
        icon: ChartNoAxesCombined,
        permission: PERMISSIONS.manageContent,
      },
      {
        href: '/admin/syllabus',
        label: 'Entrance syllabus',
        icon: FileText,
        permission: PERMISSIONS.manageContent,
      },
    ],
  },
  {
    label: 'User management',
    items: [
      {
        href: '/admin/students',
        label: 'Students',
        icon: Users,
        permission: PERMISSIONS.manageUsers,
      },
      {
        href: '/admin/teachers',
        label: 'Teachers',
        icon: UserRound,
        permission: PERMISSIONS.manageUsers,
      },
    ],
  },
  {
    label: 'Insights',
    items: [
      {
        href: '/admin/analytics',
        label: 'Analytics',
        icon: ChartNoAxesCombined,
        permission: PERMISSIONS.viewAnalytics,
      },
      {
        href: '/admin/reports',
        label: 'Reports',
        icon: FileText,
        permission: PERMISSIONS.manageReports,
      },
    ],
  },
  {
    label: 'Platform operations',
    items: [
      {
        href: '/admin/finance',
        label: 'Finance',
        icon: CreditCard,
        permission: PERMISSIONS.viewFinance,
      },
      {
        href: '/admin/settings',
        label: 'Settings & permissions',
        icon: Settings,
        permission: PERMISSIONS.manageSettings,
        anyPermissions: [PERMISSIONS.manageRoles],
      },
      {
        href: '/admin/audit-logs',
        label: 'Audit log',
        icon: FileText,
        permission: PERMISSIONS.viewAuditLogs,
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
] as const satisfies readonly LearningNavigationGroup[];

export const learningNavigationGroups = studentNavigationGroups;

const learningWorkspaceRoutes = [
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

export function getVisibleLearningNavigationGroups(
  role: LearningRole,
  canManageUsers = false,
  permissions?: readonly string[],
) {
  if (role === 'student') return studentNavigationGroups;
  return adminNavigationGroups
    .filter((group) => group.label !== 'User management' || canManageUsers)
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) =>
          !permissions ||
          !item.permission ||
          permissions.includes(item.permission) ||
          item.anyPermissions?.some((permission) => permissions.includes(permission)),
      ),
    }))
    .filter((group) => group.items.length > 0);
}

export function getActiveLearningNavigationHref(
  pathname: string,
  role: LearningRole,
  canManageUsers = false,
  permissions?: readonly string[],
): string | undefined {
  return getVisibleLearningNavigationGroups(role, canManageUsers, permissions)
    .flatMap((group) => group.items)
    .filter((item) => matchesLearningRoute(pathname, item.href))
    .sort((left, right) => right.href.length - left.href.length)[0]?.href;
}

export function isLearningWorkspaceRoute(pathname: string): boolean {
  return (
    matchesLearningRoute(pathname, '/admin') ||
    learningWorkspaceRoutes.some((href) =>
    matchesLearningRoute(pathname, href),
    )
  );
}

export function isPublicStudyRoute(pathname: string): boolean {
  return publicStudyRoutes.some((href) => pathname === href);
}
