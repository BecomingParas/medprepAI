import type { PrismaClient } from '@sass-project/database';
import { getEffectiveAuthorization } from '../../../../libs/auth/src/lib/authorization/effective-authorization';
import { PERMISSIONS } from '@sass-project/shared';
import { GraphQLError } from 'graphql';
import {
  requireAdmin,
  type LearningUser,
} from '../../../backend/src/learning.resolvers';

describe('dynamic role authorization', () => {
  it('reflects permission revocation on the next authorization lookup', async () => {
    let canManageContent = true;
    const database = {
      userRoleAssignment: {
        findMany: jest.fn(async () => [{ role: { key: 'teacher' } }]),
      },
      rolePermission: {
        findMany: jest.fn(
          async (args: { where: { role: { key: { in: string[] } } } }) => {
            if (
              canManageContent &&
              args.where.role.key.in.includes('teacher')
            ) {
              return [{ permission: { key: PERMISSIONS.manageContent } }];
            }
            return [];
          },
        ),
      },
    } as unknown as PrismaClient;

    const first = await getEffectiveAuthorization(
      'user-1',
      'student',
      database,
    );
    expect(first.roleKeys).toEqual(['student', 'teacher']);
    expect(first.permissions).toContain(PERMISSIONS.manageContent);
    expect(() =>
      requireAdmin({
        id: 'user-1',
        role: 'student',
        permissions: first.permissions,
      }),
    ).not.toThrow();

    canManageContent = false;
    const nextRequest = await getEffectiveAuthorization(
      'user-1',
      'student',
      database,
    );
    expect(nextRequest.permissions).not.toContain(PERMISSIONS.manageContent);
    expect(() =>
      requireAdmin({
        id: 'user-1',
        role: 'student',
        permissions: nextRequest.permissions,
      }),
    ).toThrow('Admin access required.');
    expect(database.userRoleAssignment.findMany).toHaveBeenCalledTimes(2);
    expect(database.rolePermission.findMany).toHaveBeenCalledTimes(2);
  });

  it.each([
    { role: 'student', permissions: [] },
    { role: 'teacher', permissions: [PERMISSIONS.readLearning] },
  ])('does not grant content administration to $role', ({ role, permissions }) => {
    const user: LearningUser = { id: 'user-1', role, permissions };

    expect(() => requireAdmin(user)).toThrow('Admin access required.');
  });

  it('returns a consistent forbidden error for missing server permissions', () => {
    let thrown: unknown;
    try {
      requireAdmin({ id: 'user-1', role: 'admin', permissions: [] });
    } catch (error) {
      thrown = error;
    }

    expect(thrown).toBeInstanceOf(GraphQLError);
    expect(thrown).toMatchObject({ extensions: { code: 'FORBIDDEN' } });
  });
});
