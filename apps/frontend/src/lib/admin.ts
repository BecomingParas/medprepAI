import { queryOptions } from '@tanstack/react-query';
import {
  ADMIN_OVERVIEW_QUERY,
  ADMIN_USERS_QUERY,
} from '@sass-project/contracts';
import { graphqlRequest } from '@/lib/graphql-client';

export type AdminOverview = {
  totalStudents: number;
  activeStudents: number;
  totalTeachers: number;
  totalCourses: number;
  publishedCourses: number;
  totalQuestions: number;
  totalExams: number;
  publishedExams: number;
  totalEnrollments: number;
  totalRevenue: number;
  studentRegistrations: { date: string; registrations: number }[];
};

export type AdminUserRole = 'student' | 'teacher';

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: AdminUserRole;
  createdAt: string;
  courseCount: number;
  enrollmentCount: number;
  attemptCount: number;
};

type AdminUserPage = {
  users: AdminUser[];
  total: number;
};

export type AdminOverviewRange = '7d' | '30d' | '90d';

async function readAdminOverview(
  range: AdminOverviewRange,
): Promise<AdminOverview> {
  const result = await graphqlRequest<{ adminOverview: AdminOverview }>(
    ADMIN_OVERVIEW_QUERY,
    { range },
  );
  return result.adminOverview;
}

export const adminOverviewOptions = (range: AdminOverviewRange) =>
  queryOptions({
    queryKey: ['admin-overview', range],
    queryFn: () => readAdminOverview(range),
    staleTime: 30_000,
  });

async function readAdminUsers(
  role: AdminUserRole,
  search: string,
  limit: number,
  offset: number,
): Promise<AdminUserPage> {
  const result = await graphqlRequest<{ adminUsers: AdminUserPage }>(
    ADMIN_USERS_QUERY,
    { role, search: search.trim() || null, limit, offset },
  );
  return result.adminUsers;
}

export const adminUsersOptions = (
  role: AdminUserRole,
  search: string,
  limit: number,
  offset: number,
) =>
  queryOptions({
    queryKey: ['admin-users', role, search, limit, offset],
    queryFn: () => readAdminUsers(role, search, limit, offset),
    staleTime: 30_000,
  });
