import { queryOptions } from '@tanstack/react-query';
import {
  ADMIN_ANALYTICS_QUERY,
  ADMIN_AUDIT_LOGS_QUERY,
  ADMIN_FINANCE_OVERVIEW_QUERY,
  ADMIN_PAYMENTS_QUERY,
  ADMIN_PLATFORM_SETTINGS_QUERY,
  ADMIN_ROLE_ASSIGNMENTS_QUERY,
  ADMIN_REPORT_QUERY,
  ADMIN_ROLES_QUERY,
  ADMIN_ROLE_PERMISSIONS_QUERY,
  ASSIGN_ADMIN_ROLE_MUTATION,
  CREATE_ADMIN_PERMISSION_MUTATION,
  CREATE_ADMIN_ROLE_MUTATION,
  DELETE_ADMIN_ROLE_MUTATION,
  UPDATE_ADMIN_PLATFORM_SETTINGS_MUTATION,
  UPDATE_ADMIN_ROLE_PERMISSIONS_MUTATION,
  PUBLIC_PLATFORM_SETTINGS_QUERY,
} from '@sass-project/contracts';
import { graphqlRequest } from '@/lib/graphql-client';

export type AdminDateRange =
  | 'TODAY'
  | 'LAST_7_DAYS'
  | 'LAST_30_DAYS'
  | 'LAST_90_DAYS'
  | 'THIS_YEAR';

export type AdminDateFilter = { range: AdminDateRange };
export type AdminAnalytics = {
  totalStudents: number;
  activeStudents: number;
  newRegistrations: number;
  totalCourses: number;
  publishedCourses: number;
  totalQuestions: number;
  publishedExams: number;
  submittedExamAttempts: number;
  averageExamPercentage: number | null;
  confirmedRevenue: number;
  registrations: { bucket: string; count: number }[];
  activeStudentsTrend: { bucket: string; count: number }[];
  enrollments: { bucket: string; count: number }[];
  coursePopularity: { courseId: string; title: string; enrollments: number }[];
  subjectPerformance: {
    subject: string;
    chapter: string | null;
    attempts: number;
    correct: number;
    accuracy: number;
  }[];
  chapterPerformance: {
    subject: string;
    chapter: string | null;
    attempts: number;
    correct: number;
    accuracy: number;
  }[];
  questionDifficulty: { label: string; count: number }[];
  examPerformance: {
    examId: string;
    title: string;
    participants: number;
    averagePercentage: number | null;
    highestPercentage: number | null;
    lowestPercentage: number | null;
  }[];
  scoreDistribution: { label: string; count: number }[];
};

export type AdminReportCategory =
  | 'STUDENT_REGISTRATIONS'
  | 'COURSE_ENROLLMENTS'
  | 'LEARNING_PROGRESS'
  | 'EXAM_RESULTS'
  | 'PAYMENTS'
  | 'FAILED_PAYMENTS'
  | 'SUBSCRIPTIONS'
  | 'AI_USAGE'
  | 'QUESTION_BANK'
  | 'ACADEMIC_PERFORMANCE';

export type AdminReportRow = {
  id: string;
  occurredAt: string | null;
  studentName?: string | null;
  studentEmail?: string | null;
  courseTitle?: string | null;
  subject?: string | null;
  chapter?: string | null;
  difficulty?: string | null;
  questionStem?: string | null;
  examTitle?: string | null;
  score?: number | null;
  totalQuestions?: number | null;
  percentage?: number | null;
  status?: string | null;
  amount?: number | null;
  currency?: string | null;
  paymentMethod?: string | null;
  transactionId?: string | null;
  plan?: string | null;
  questionsAsked?: number | null;
  tokensUsed?: number | null;
  attempts?: number | null;
  correct?: number | null;
  accuracy?: number | null;
};

export type AdminPlatformSettings = {
  platformName: string;
  platformDescription: string;
  supportEmail: string;
  contactEmail: string;
  timeZone: string;
  language: 'en' | 'ne';
  updatedAt: string | null;
  esewaConfigured: boolean;
};

export type AdminRole = {
  key: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  permissions: string[];
  userCount: number;
};

export type AdminRoleAssignment = {
  userId: string;
  userName: string;
  userEmail: string;
  roleKey: string;
  roleName: string;
  assignedByName: string | null;
  assignedAt: string;
};

export type AdminPermission = {
  key: string;
  resource: string;
  action: string;
  description: string | null;
  delegable: boolean;
};

export type PublicPlatformSettings = Pick<
  AdminPlatformSettings,
  'platformName' | 'platformDescription' | 'supportEmail' | 'contactEmail' | 'language'
>;

export function publicPlatformSettingsOptions() {
  return queryOptions({
    queryKey: ['public-platform-settings'],
    queryFn: async () => {
      const result = await graphqlRequest<{
        publicPlatformSettings: PublicPlatformSettings;
      }>(PUBLIC_PLATFORM_SETTINGS_QUERY);
      return result.publicPlatformSettings;
    },
    staleTime: 60_000,
  });
}

export function adminAnalyticsOptions(date: AdminDateFilter) {
  return queryOptions({
    queryKey: ['admin-analytics', date],
    queryFn: async () => {
      const result = await graphqlRequest<{ adminAnalytics: AdminAnalytics }>(
        ADMIN_ANALYTICS_QUERY,
        { filter: { date } },
      );
      return result.adminAnalytics;
    },
  });
}

export function adminReportOptions(
  category: AdminReportCategory,
  date: AdminDateFilter,
  search: string,
  offset: number,
) {
  return queryOptions({
    queryKey: ['admin-report', category, date, search, offset],
    queryFn: async () => {
      const result = await graphqlRequest<{
        adminReport: { rows: AdminReportRow[]; total: number };
      }>(ADMIN_REPORT_QUERY, {
        filter: { category, date, search, limit: 25, offset },
      });
      return result.adminReport;
    },
  });
}

export function adminFinanceOptions(date: AdminDateFilter) {
  return queryOptions({
    queryKey: ['admin-finance', date],
    queryFn: async () => {
      const result = await graphqlRequest<{
        adminFinanceOverview: {
          confirmedRevenue: number;
          refundedAmount: number;
          successfulTransactions: number;
          pendingTransactions: number;
          failedTransactions: number;
          refundedTransactions: number;
          monthlyRevenue: { month: string; amount: number }[];
          subscriptionsByStatus: { status: string; count: number }[];
          subscriptionsByPlan: { status: string; count: number }[];
        };
      }>(ADMIN_FINANCE_OVERVIEW_QUERY, { date });
      return result.adminFinanceOverview;
    },
  });
}

export function adminPaymentsOptions(
  date: AdminDateFilter,
  status: string,
  search: string,
  offset: number,
) {
  return queryOptions({
    queryKey: ['admin-payments', date, status, search, offset],
    queryFn: async () => {
      const result = await graphqlRequest<{
        adminPayments: {
          rows: {
            id: string;
            transactionId: string | null;
            status: string;
            amount: number;
            currency: string;
            method: string;
            createdAt: string;
            paidAt: string | null;
            refundedAt: string | null;
            studentName: string;
            studentEmail: string;
            plan: string;
          }[];
          total: number;
        };
      }>(ADMIN_PAYMENTS_QUERY, {
        filter: { date, status: status || null, search, limit: 25, offset },
      });
      return result.adminPayments;
    },
  });
}

export function adminSettingsOptions() {
  return queryOptions({
    queryKey: ['admin-platform-settings'],
    queryFn: async () => {
      const result = await graphqlRequest<{
        adminPlatformSettings: AdminPlatformSettings;
      }>(ADMIN_PLATFORM_SETTINGS_QUERY);
      return result.adminPlatformSettings;
    },
  });
}

export async function saveAdminSettings(
  input: Omit<AdminPlatformSettings, 'updatedAt' | 'esewaConfigured'>,
) {
  const result = await graphqlRequest<{
    updateAdminPlatformSettings: AdminPlatformSettings;
  }>(UPDATE_ADMIN_PLATFORM_SETTINGS_MUTATION, { input });
  return result.updateAdminPlatformSettings;
}

export function adminRolePermissionsOptions() {
  return queryOptions({
    queryKey: ['admin-role-permissions'],
    queryFn: async () => {
      const result = await graphqlRequest<{
        adminRolePermissions: { role: string; permissions: string[] }[];
      }>(ADMIN_ROLE_PERMISSIONS_QUERY);
      return result.adminRolePermissions;
    },
  });
}

export function adminRolesOptions() {
  return queryOptions({
    queryKey: ['admin-roles'],
    queryFn: async () => {
      const result = await graphqlRequest<{
        adminRoles: AdminRole[];
        adminPermissionCatalog: AdminPermission[];
      }>(ADMIN_ROLES_QUERY);
      return result;
    },
  });
}

export function adminRoleAssignmentsOptions(offset: number) {
  return queryOptions({
    queryKey: ['admin-role-assignments', offset],
    queryFn: async () => {
      const result = await graphqlRequest<{
        adminRoleAssignments: {
          rows: AdminRoleAssignment[];
          total: number;
        };
      }>(ADMIN_ROLE_ASSIGNMENTS_QUERY, { limit: 25, offset });
      return result.adminRoleAssignments;
    },
  });
}

export async function createAdminRole(input: {
  key: string;
  name: string;
  description?: string;
}) {
  const result = await graphqlRequest<{ createAdminRole: AdminRole }>(
    CREATE_ADMIN_ROLE_MUTATION,
    { input },
  );
  return result.createAdminRole;
}

export async function updateAdminRolePermissions(
  roleKey: string,
  permissionKeys: string[],
) {
  const result = await graphqlRequest<{
    updateAdminRolePermissions: AdminRole;
  }>(UPDATE_ADMIN_ROLE_PERMISSIONS_MUTATION, { roleKey, permissionKeys });
  return result.updateAdminRolePermissions;
}

export async function assignAdminRole(
  userId: string,
  roleKey: string,
  assigned: boolean,
) {
  const result = await graphqlRequest<{ assignAdminRole: boolean }>(
    ASSIGN_ADMIN_ROLE_MUTATION,
    { userId, roleKey, assigned },
  );
  return result.assignAdminRole;
}

export async function deleteAdminRole(roleKey: string) {
  const result = await graphqlRequest<{ deleteAdminRole: boolean }>(
    DELETE_ADMIN_ROLE_MUTATION,
    { roleKey },
  );
  return result.deleteAdminRole;
}

export async function createAdminPermission(input: {
  resource: string;
  action: string;
  description?: string;
}) {
  const result = await graphqlRequest<{ createAdminPermission: AdminPermission }>(
    CREATE_ADMIN_PERMISSION_MUTATION,
    { input },
  );
  return result.createAdminPermission;
}

export function adminAuditLogsOptions(offset: number) {
  return queryOptions({
    queryKey: ['admin-audit-logs', offset],
    queryFn: async () => {
      const result = await graphqlRequest<{
        adminAuditLogs: {
          rows: {
            id: string;
            actorName: string | null;
            action: string;
            resourceType: string;
            resourceId: string | null;
            success: boolean;
            metadata: string | null;
            createdAt: string;
          }[];
          total: number;
        };
      }>(ADMIN_AUDIT_LOGS_QUERY, { limit: 25, offset });
      return result.adminAuditLogs;
    },
  });
}
