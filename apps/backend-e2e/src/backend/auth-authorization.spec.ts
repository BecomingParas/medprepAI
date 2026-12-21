import axios from 'axios';
import {
  hasPermission,
  PERMISSIONS,
  signUpSchema,
  USER_ROLES,
  userRoleSchema,
} from '@sass-project/shared';

describe('shared authentication and authorization contracts', () => {
  it('only accepts the supported server-assigned roles', () => {
    expect(USER_ROLES).toEqual(['superadmin', 'admin', 'student', 'teacher']);
    expect(userRoleSchema.safeParse('student').success).toBe(true);
    expect(userRoleSchema.safeParse('teacher').success).toBe(true);
    expect(userRoleSchema.safeParse('user').success).toBe(false);
  });

  it('keeps content and user administration permissions on trusted roles', () => {
    expect(hasPermission('student', PERMISSIONS.manageContent)).toBe(false);
    expect(hasPermission('teacher', PERMISSIONS.readLearning)).toBe(true);
    expect(hasPermission('teacher', PERMISSIONS.manageContent)).toBe(false);
    expect(hasPermission('teacher', PERMISSIONS.manageUsers)).toBe(false);
    expect(hasPermission('admin', PERMISSIONS.manageContent)).toBe(true);
    expect(hasPermission('superadmin', PERMISSIONS.manageUsers)).toBe(true);
    expect(hasPermission('unknown', PERMISSIONS.manageContent)).toBe(false);
  });

  it('rejects role assignment in public sign-up data', () => {
    expect(
      signUpSchema.safeParse({
        name: 'Student Example',
        email: 'student@example.com',
        password: 'secure-password',
        role: 'superadmin',
      }).success,
    ).toBe(false);
  });

  it('rejects protected GraphQL mutations without a valid Better Auth session', async () => {
    const response = await axios.post('/graphql', {
      query: 'mutation { saveAttempt(questionId: "not-a-question", selectedIndex: 0) }',
    });

    expect(response.data.errors?.[0]?.extensions?.code).toBe('UNAUTHENTICATED');
  });

  it('rejects role administration queries without a valid Better Auth session', async () => {
    const response = await axios.post('/graphql', {
      query: 'query { adminRoleAssignments(limit: 25, offset: 0) { total } }',
    });

    expect(response.data.errors?.[0]?.extensions?.code).toBe('UNAUTHENTICATED');
  });

  it('rejects GraphQL operations that exceed the configured query depth', async () => {
    const nestedFields = Array.from(
      { length: 10 },
      (_, index) => `level${index} {`,
    ).join(' ');
    const closingFields = Array.from({ length: 10 }, () => '}').join(' ');
    const response = await axios.post('/graphql', {
      query: `query { ${nestedFields} __typename ${closingFields} }`,
    });

    expect(
      response.data.errors?.some((error: { message: string }) =>
        error.message.includes('maximum query depth'),
      ),
    ).toBe(true);
  });

  it('rejects GraphQL request bodies larger than the configured limit', async () => {
    const response = await axios.post(
      '/graphql',
      { query: ' '.repeat(1024 * 1024) },
      { validateStatus: () => true },
    );

    expect(response.status).toBe(413);
  });
});
