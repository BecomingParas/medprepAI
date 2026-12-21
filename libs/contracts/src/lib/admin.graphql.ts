import { gql } from 'graphql-tag';

export const adminTypeDefs = gql`
  enum AdminDateRange {
    TODAY
    LAST_7_DAYS
    LAST_30_DAYS
    LAST_90_DAYS
    THIS_YEAR
    CUSTOM
  }

  input AdminDateFilterInput {
    range: AdminDateRange!
    startDate: String
    endDate: String
  }

  input AdminAnalyticsFilterInput {
    date: AdminDateFilterInput!
    courseId: ID
    subject: String
    examId: ID
  }

  type AdminMetricPoint {
    bucket: String!
    count: Int!
  }

  type AdminAccuracyRow {
    subject: String!
    chapter: String
    attempts: Int!
    correct: Int!
    accuracy: Float!
  }

  type AdminCoursePopularity {
    courseId: ID!
    title: String!
    enrollments: Int!
  }

  type AdminExamSummary {
    examId: ID!
    title: String!
    participants: Int!
    averagePercentage: Float
    highestPercentage: Float
    lowestPercentage: Float
  }

  type AdminDistributionRow {
    label: String!
    count: Int!
  }

  type AdminAnalytics {
    totalStudents: Int!
    activeStudents: Int!
    newRegistrations: Int!
    totalCourses: Int!
    publishedCourses: Int!
    totalQuestions: Int!
    publishedExams: Int!
    submittedExamAttempts: Int!
    averageExamPercentage: Float
    confirmedRevenue: Float!
    registrations: [AdminMetricPoint!]!
    activeStudentsTrend: [AdminMetricPoint!]!
    enrollments: [AdminMetricPoint!]!
    coursePopularity: [AdminCoursePopularity!]!
    subjectPerformance: [AdminAccuracyRow!]!
    chapterPerformance: [AdminAccuracyRow!]!
    questionDifficulty: [AdminDistributionRow!]!
    examPerformance: [AdminExamSummary!]!
    scoreDistribution: [AdminDistributionRow!]!
  }

  type AdminRevenuePoint {
    month: String!
    amount: Float!
  }

  type AdminStatusCount {
    status: String!
    count: Int!
  }

  type AdminFinanceOverview {
    confirmedRevenue: Float!
    refundedAmount: Float!
    successfulTransactions: Int!
    pendingTransactions: Int!
    failedTransactions: Int!
    refundedTransactions: Int!
    monthlyRevenue: [AdminRevenuePoint!]!
    subscriptionsByStatus: [AdminStatusCount!]!
    subscriptionsByPlan: [AdminStatusCount!]!
  }

  input AdminPaymentFilterInput {
    date: AdminDateFilterInput!
    status: String
    method: String
    search: String
    limit: Int!
    offset: Int!
  }

  type AdminPaymentRow {
    id: ID!
    transactionId: String
    status: String!
    amount: Float!
    currency: String!
    method: String!
    createdAt: String!
    paidAt: String
    refundedAt: String
    studentName: String!
    studentEmail: String!
    plan: String!
  }

  type AdminPaymentPage {
    rows: [AdminPaymentRow!]!
    total: Int!
  }

  enum AdminReportCategory {
    STUDENT_REGISTRATIONS
    COURSE_ENROLLMENTS
    LEARNING_PROGRESS
    EXAM_RESULTS
    PAYMENTS
    FAILED_PAYMENTS
    SUBSCRIPTIONS
    AI_USAGE
    QUESTION_BANK
    ACADEMIC_PERFORMANCE
  }

  input AdminReportFilterInput {
    category: AdminReportCategory!
    date: AdminDateFilterInput!
    courseId: ID
    subject: String
    examId: ID
    search: String
    limit: Int!
    offset: Int!
  }

  type AdminReportRow {
    id: ID!
    occurredAt: String
    studentName: String
    studentEmail: String
    courseTitle: String
    subject: String
    chapter: String
    difficulty: String
    questionStem: String
    examTitle: String
    score: Int
    totalQuestions: Int
    percentage: Float
    status: String
    amount: Float
    currency: String
    paymentMethod: String
    transactionId: String
    plan: String
    questionsAsked: Int
    tokensUsed: Int
    attempts: Int
    correct: Int
    accuracy: Float
  }

  type AdminReportPage {
    rows: [AdminReportRow!]!
    total: Int!
  }

  type AdminPlatformSettings {
    platformName: String!
    platformDescription: String!
    supportEmail: String!
    contactEmail: String!
    timeZone: String!
    language: String!
    updatedAt: String
    esewaConfigured: Boolean!
  }

  type PublicPlatformSettings {
    platformName: String!
    platformDescription: String!
    supportEmail: String!
    contactEmail: String!
    language: String!
  }

  input AdminPlatformSettingsInput {
    platformName: String!
    platformDescription: String!
    supportEmail: String!
    contactEmail: String!
    timeZone: String!
    language: String!
  }

  type AdminRolePermission {
    role: String!
    permissions: [String!]!
  }

  type AdminRole {
    key: String!
    name: String!
    description: String
    isSystem: Boolean!
    permissions: [String!]!
    userCount: Int!
  }

  type AdminRoleAssignment {
    userId: ID!
    userName: String!
    userEmail: String!
    roleKey: String!
    roleName: String!
    assignedByName: String
    assignedAt: String!
  }

  type AdminRoleAssignmentPage {
    rows: [AdminRoleAssignment!]!
    total: Int!
  }

  type AdminPermission {
    key: String!
    resource: String!
    action: String!
    description: String
    delegable: Boolean!
  }

  input AdminRoleInput {
    key: String!
    name: String!
    description: String
  }

  input AdminPermissionInput {
    resource: String!
    action: String!
    description: String
  }

  type AdminAuditEntry {
    id: ID!
    actorName: String
    action: String!
    resourceType: String!
    resourceId: String
    success: Boolean!
    metadata: String
    createdAt: String!
  }

  type AdminAuditPage {
    rows: [AdminAuditEntry!]!
    total: Int!
  }

  extend type Query {
    publicPlatformSettings: PublicPlatformSettings!
    adminAnalytics(filter: AdminAnalyticsFilterInput!): AdminAnalytics!
    adminFinanceOverview(date: AdminDateFilterInput!): AdminFinanceOverview!
    adminPayments(filter: AdminPaymentFilterInput!): AdminPaymentPage!
    adminReport(filter: AdminReportFilterInput!): AdminReportPage!
    adminPlatformSettings: AdminPlatformSettings!
    adminRolePermissions: [AdminRolePermission!]!
    adminRoles: [AdminRole!]!
    adminRoleAssignments(limit: Int!, offset: Int!): AdminRoleAssignmentPage!
    adminPermissionCatalog: [AdminPermission!]!
    adminAuditLogs(limit: Int!, offset: Int!): AdminAuditPage!
  }

  extend type Mutation {
    updateAdminPlatformSettings(
      input: AdminPlatformSettingsInput!
    ): AdminPlatformSettings!
    createAdminRole(input: AdminRoleInput!): AdminRole!
    updateAdminRolePermissions(roleKey: String!, permissionKeys: [String!]!): AdminRole!
    assignAdminRole(userId: ID!, roleKey: String!, assigned: Boolean!): Boolean!
    deleteAdminRole(roleKey: String!): Boolean!
    createAdminPermission(input: AdminPermissionInput!): AdminPermission!
  }
`;

export const PUBLIC_PLATFORM_SETTINGS_QUERY = gql`
  query PublicPlatformSettings {
    publicPlatformSettings {
      platformName
      platformDescription
      supportEmail
      contactEmail
      language
    }
  }
`;

export const ADMIN_ANALYTICS_QUERY = gql`
  query AdminAnalytics($filter: AdminAnalyticsFilterInput!) {
    adminAnalytics(filter: $filter) {
      totalStudents
      activeStudents
      newRegistrations
      totalCourses
      publishedCourses
      totalQuestions
      publishedExams
      submittedExamAttempts
      averageExamPercentage
      confirmedRevenue
      registrations {
        bucket
        count
      }
      activeStudentsTrend {
        bucket
        count
      }
      enrollments {
        bucket
        count
      }
      coursePopularity {
        courseId
        title
        enrollments
      }
      subjectPerformance {
        subject
        chapter
        attempts
        correct
        accuracy
      }
      chapterPerformance {
        subject
        chapter
        attempts
        correct
        accuracy
      }
      questionDifficulty {
        label
        count
      }
      examPerformance {
        examId
        title
        participants
        averagePercentage
        highestPercentage
        lowestPercentage
      }
      scoreDistribution {
        label
        count
      }
    }
  }
`;

export const ADMIN_FINANCE_OVERVIEW_QUERY = gql`
  query AdminFinanceOverview($date: AdminDateFilterInput!) {
    adminFinanceOverview(date: $date) {
      confirmedRevenue
      refundedAmount
      successfulTransactions
      pendingTransactions
      failedTransactions
      refundedTransactions
      monthlyRevenue {
        month
        amount
      }
      subscriptionsByStatus {
        status
        count
      }
      subscriptionsByPlan {
        status
        count
      }
    }
  }
`;

export const ADMIN_PAYMENTS_QUERY = gql`
  query AdminPayments($filter: AdminPaymentFilterInput!) {
    adminPayments(filter: $filter) {
      total
      rows {
        id
        transactionId
        status
        amount
        currency
        method
        createdAt
        paidAt
        refundedAt
        studentName
        studentEmail
        plan
      }
    }
  }
`;

export const ADMIN_REPORT_QUERY = gql`
  query AdminReport($filter: AdminReportFilterInput!) {
    adminReport(filter: $filter) {
      total
      rows {
        id
        occurredAt
        studentName
        studentEmail
        courseTitle
        subject
        chapter
        difficulty
        questionStem
        examTitle
        score
        totalQuestions
        percentage
        status
        amount
        currency
        paymentMethod
        transactionId
        plan
        questionsAsked
        tokensUsed
        attempts
        correct
        accuracy
      }
    }
  }
`;

export const ADMIN_PLATFORM_SETTINGS_QUERY = gql`
  query AdminPlatformSettings {
    adminPlatformSettings {
      platformName
      platformDescription
      supportEmail
      contactEmail
      timeZone
      language
      updatedAt
      esewaConfigured
    }
  }
`;

export const UPDATE_ADMIN_PLATFORM_SETTINGS_MUTATION = gql`
  mutation UpdateAdminPlatformSettings($input: AdminPlatformSettingsInput!) {
    updateAdminPlatformSettings(input: $input) {
      platformName
      platformDescription
      supportEmail
      contactEmail
      timeZone
      language
      updatedAt
      esewaConfigured
    }
  }
`;

export const ADMIN_ROLE_PERMISSIONS_QUERY = gql`
  query AdminRolePermissions {
    adminRolePermissions {
      role
      permissions
    }
  }
`;

export const ADMIN_ROLES_QUERY = gql`
  query AdminRoles {
    adminRoles {
      key
      name
      description
      isSystem
      permissions
      userCount
    }
    adminPermissionCatalog {
      key
      resource
      action
      description
      delegable
    }
  }
`;

export const ADMIN_ROLE_ASSIGNMENTS_QUERY = gql`
  query AdminRoleAssignments($limit: Int!, $offset: Int!) {
    adminRoleAssignments(limit: $limit, offset: $offset) {
      rows {
        userId
        userName
        userEmail
        roleKey
        roleName
        assignedByName
        assignedAt
      }
      total
    }
  }
`;

export const CREATE_ADMIN_ROLE_MUTATION = gql`
  mutation CreateAdminRole($input: AdminRoleInput!) {
    createAdminRole(input: $input) {
      key
      name
      description
      isSystem
      permissions
      userCount
    }
  }
`;

export const UPDATE_ADMIN_ROLE_PERMISSIONS_MUTATION = gql`
  mutation UpdateAdminRolePermissions($roleKey: String!, $permissionKeys: [String!]!) {
    updateAdminRolePermissions(roleKey: $roleKey, permissionKeys: $permissionKeys) {
      key
      name
      description
      isSystem
      permissions
      userCount
    }
  }
`;

export const ASSIGN_ADMIN_ROLE_MUTATION = gql`
  mutation AssignAdminRole($userId: ID!, $roleKey: String!, $assigned: Boolean!) {
    assignAdminRole(userId: $userId, roleKey: $roleKey, assigned: $assigned)
  }
`;

export const DELETE_ADMIN_ROLE_MUTATION = gql`
  mutation DeleteAdminRole($roleKey: String!) {
    deleteAdminRole(roleKey: $roleKey)
  }
`;

export const CREATE_ADMIN_PERMISSION_MUTATION = gql`
  mutation CreateAdminPermission($input: AdminPermissionInput!) {
    createAdminPermission(input: $input) {
      key
      resource
      action
      description
      delegable
    }
  }
`;

export const ADMIN_AUDIT_LOGS_QUERY = gql`
  query AdminAuditLogs($limit: Int!, $offset: Int!) {
    adminAuditLogs(limit: $limit, offset: $offset) {
      total
      rows {
        id
        actorName
        action
        resourceType
        resourceId
        success
        metadata
        createdAt
      }
    }
  }
`;
