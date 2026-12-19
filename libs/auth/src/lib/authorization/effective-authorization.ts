import { prisma, type PrismaClient } from '@sass-project/database';

export async function getEffectiveAuthorization(
  userId: string,
  sessionRole: string,
  database: PrismaClient = prisma,
): Promise<{ roleKeys: string[]; permissions: string[] }> {
  const assignedRoles = await database.userRoleAssignment.findMany({
    where: { userId },
    select: { role: { select: { key: true } } },
  });
  const roleKeys = [
    ...new Set([sessionRole, ...assignedRoles.map(({ role }) => role.key)]),
  ];
  const rolePermissions = await database.rolePermission.findMany({
    where: { role: { key: { in: roleKeys } } },
    select: { permission: { select: { key: true } } },
  });

  return {
    roleKeys,
    permissions: [
      ...new Set(rolePermissions.map(({ permission }) => permission.key)),
    ],
  };
}
