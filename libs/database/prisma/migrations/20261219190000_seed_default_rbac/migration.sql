INSERT INTO "Role" ("id", "key", "name", "description", "isSystem", "updatedAt")
VALUES
  (gen_random_uuid(), 'superadmin', 'Super administrator', 'Protected platform owner role.', true, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'admin', 'Administrator', 'Platform administration role.', true, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'teacher', 'Teacher', 'Teaching and course delivery role.', true, CURRENT_TIMESTAMP),
  (gen_random_uuid(), 'student', 'Student', 'Learner role.', true, CURRENT_TIMESTAMP)
ON CONFLICT ("key") DO NOTHING;

INSERT INTO "Permission" ("id", "key", "resource", "action", "description", "delegable")
VALUES
  (gen_random_uuid(), 'learning:read', 'learning', 'read', 'Read learning resources and personal progress.', true),
  (gen_random_uuid(), 'learning:attempt', 'learning', 'attempt', 'Submit learning and examination answers.', true),
  (gen_random_uuid(), 'learning:bookmark', 'learning', 'bookmark', 'Manage personal question bookmarks.', true),
  (gen_random_uuid(), 'content:manage', 'content', 'manage', 'Manage courses, curriculum, and question content.', true),
  (gen_random_uuid(), 'users:manage', 'users', 'manage', 'Manage student and teacher directories.', true),
  (gen_random_uuid(), 'analytics:view', 'analytics', 'view', 'View platform analytics.', true),
  (gen_random_uuid(), 'reports:manage', 'reports', 'manage', 'Create and export platform reports.', true),
  (gen_random_uuid(), 'finance:view', 'finance', 'view', 'View payment and subscription records.', true),
  (gen_random_uuid(), 'payments:manage', 'payments', 'manage', 'Manage supported payment operations.', true),
  (gen_random_uuid(), 'refunds:manage', 'refunds', 'manage', 'Manage provider-confirmed refund workflows.', true),
  (gen_random_uuid(), 'settings:manage', 'settings', 'manage', 'Manage non-secret platform settings.', true),
  (gen_random_uuid(), 'roles:manage', 'roles', 'manage', 'Manage role, permission, and assignment policy.', false),
  (gen_random_uuid(), 'audit-logs:view', 'audit-logs', 'view', 'Read administrative audit history.', true)
ON CONFLICT ("key") DO NOTHING;

INSERT INTO "RolePermission" ("roleId", "permissionId")
SELECT role."id", permission."id"
FROM "Role" role
CROSS JOIN "Permission" permission
WHERE role."key" = 'superadmin'
ON CONFLICT ("roleId", "permissionId") DO NOTHING;

INSERT INTO "RolePermission" ("roleId", "permissionId")
SELECT role."id", permission."id"
FROM "Role" role
JOIN "Permission" permission
  ON permission."key" IN (
    'learning:read',
    'learning:attempt',
    'learning:bookmark',
    'content:manage',
    'users:manage',
    'analytics:view',
    'reports:manage'
  )
WHERE role."key" = 'admin'
ON CONFLICT ("roleId", "permissionId") DO NOTHING;

INSERT INTO "RolePermission" ("roleId", "permissionId")
SELECT role."id", permission."id"
FROM "Role" role
JOIN "Permission" permission
  ON permission."key" IN ('learning:read', 'learning:attempt', 'learning:bookmark')
WHERE role."key" IN ('teacher', 'student')
ON CONFLICT ("roleId", "permissionId") DO NOTHING;
