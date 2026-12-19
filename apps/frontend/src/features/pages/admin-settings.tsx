'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { PERMISSIONS } from '@sass-project/shared';
import {
  adminRolesOptions,
  adminRoleAssignmentsOptions,
  adminSettingsOptions,
  assignAdminRole,
  createAdminPermission,
  createAdminRole,
  deleteAdminRole,
  saveAdminSettings,
  updateAdminRolePermissions,
  type AdminPermission,
  type AdminPlatformSettings,
} from '@/lib/admin-dashboard';
import { learningOptions } from '@/lib/learning';

type SettingsForm = Omit<AdminPlatformSettings, 'updatedAt' | 'esewaConfigured'>;

const emptySettings: SettingsForm = {
  platformName: '',
  platformDescription: '',
  supportEmail: '',
  contactEmail: '',
  timeZone: 'Asia/Kathmandu',
  language: 'en',
};

export default function AdminSettings() {
  const queryClient = useQueryClient();
  const learningQuery = useQuery(learningOptions());
  const permissions = learningQuery.data?.permissions ?? [];
  const canManageSettings = permissions.includes(PERMISSIONS.manageSettings);
  const canManageRoles = permissions.includes(PERMISSIONS.manageRoles);
  const settingsQuery = useQuery({
    ...adminSettingsOptions(),
    enabled: canManageSettings,
  });
  const rolesQuery = useQuery({
    ...adminRolesOptions(),
    enabled: canManageRoles,
  });
  const [assignmentOffset, setAssignmentOffset] = useState(0);
  const assignmentsQuery = useQuery({
    ...adminRoleAssignmentsOptions(assignmentOffset),
    enabled: canManageRoles,
  });
  const [form, setForm] = useState<SettingsForm>(emptySettings);
  const [roleDrafts, setRoleDrafts] = useState<Record<string, string[]>>({});
  const [roleInput, setRoleInput] = useState({ key: '', name: '', description: '' });
  const [permissionInput, setPermissionInput] = useState({
    resource: '',
    action: '',
    description: '',
  });
  const [assignmentInput, setAssignmentInput] = useState({ userId: '', roleKey: '' });
  const settings = settingsQuery.data;
  const isSuperAdmin = learningQuery.data?.roleKeys.includes('superadmin') ?? false;
  const roleData = rolesQuery.data;

  useEffect(() => {
    if (!settings) return;
    setForm({
      platformName: settings.platformName,
      platformDescription: settings.platformDescription,
      supportEmail: settings.supportEmail,
      contactEmail: settings.contactEmail,
      timeZone: settings.timeZone,
      language: settings.language,
    });
  }, [settings]);

  const mutation = useMutation({
    mutationFn: saveAdminSettings,
    onSuccess: async (result) => {
      queryClient.setQueryData(['admin-platform-settings'], result);
      await queryClient.invalidateQueries({ queryKey: ['admin-audit-logs'] });
      toast.success('Platform settings saved.');
    },
    onError: (error: Error) => toast.error(`Could not save settings: ${error.message}`),
  });

  const refreshAdminPolicy = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin-roles'] }),
      queryClient.invalidateQueries({ queryKey: ['admin-role-permissions'] }),
      queryClient.invalidateQueries({ queryKey: ['admin-role-assignments'] }),
      queryClient.invalidateQueries({ queryKey: ['admin-audit-logs'] }),
      queryClient.invalidateQueries({ queryKey: ['learning'] }),
    ]);
  };
  const createRoleMutation = useMutation({
    mutationFn: createAdminRole,
    onSuccess: async () => {
      setRoleInput({ key: '', name: '', description: '' });
      await refreshAdminPolicy();
      toast.success('Role created.');
    },
    onError: (error: Error) => toast.error(`Could not create role: ${error.message}`),
  });
  const updateRoleMutation = useMutation({
    mutationFn: ({
      roleKey,
      permissionKeys,
    }: {
      roleKey: string;
      permissionKeys: string[];
    }) => updateAdminRolePermissions(roleKey, permissionKeys),
    onSuccess: async () => {
      await refreshAdminPolicy();
      toast.success('Role permissions updated.');
    },
    onError: (error: Error) => toast.error(`Could not update role: ${error.message}`),
  });
  const assignmentMutation = useMutation({
    mutationFn: ({
      userId,
      roleKey,
      assigned,
    }: {
      userId: string;
      roleKey: string;
      assigned: boolean;
    }) => assignAdminRole(userId, roleKey, assigned),
    onSuccess: async () => {
      setAssignmentInput((current) => ({ ...current, userId: '' }));
      setAssignmentOffset(0);
      await refreshAdminPolicy();
      toast.success('Role assignment saved.');
    },
    onError: (error: Error) => toast.error(`Could not update role assignment: ${error.message}`),
  });
  const deleteRoleMutation = useMutation({
    mutationFn: deleteAdminRole,
    onSuccess: async () => {
      await refreshAdminPolicy();
      toast.success('Role deleted.');
    },
    onError: (error: Error) => toast.error(`Could not delete role: ${error.message}`),
  });
  const createPermissionMutation = useMutation({
    mutationFn: createAdminPermission,
    onSuccess: async () => {
      setPermissionInput({ resource: '', action: '', description: '' });
      await refreshAdminPolicy();
      toast.success('Permission definition created.');
    },
    onError: (error: Error) => toast.error(`Could not create permission: ${error.message}`),
  });

  useEffect(() => {
    if (!roleData) return;
    setRoleDrafts(
      Object.fromEntries(roleData.adminRoles.map((role) => [role.key, role.permissions])),
    );
  }, [roleData]);

  function update<K extends keyof SettingsForm>(key: K, value: SettingsForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    mutation.mutate(form);
  }

  function togglePermission(roleKey: string, permissionKey: string, checked: boolean) {
    setRoleDrafts((current) => {
      const selected = new Set(current[roleKey] ?? []);
      if (checked) selected.add(permissionKey);
      else selected.delete(permissionKey);
      return { ...current, [roleKey]: [...selected].sort() };
    });
  }

  function canGrant(permission: AdminPermission) {
    return (
      isSuperAdmin ||
      (permission.delegable &&
        (learningQuery.data?.permissions.includes(permission.key) ?? false))
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-10 md:px-8">
      <header>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Administration</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold">Platform settings</h1>
        <p className="mt-2 text-sm text-muted-foreground">Manage the platform settings and access policies you are authorized to administer.</p>
      </header>
      {canManageSettings && settingsQuery.isError && <p role="alert" className="mt-5 text-sm text-destructive">Could not load settings: {settingsQuery.error.message}</p>}
      {canManageSettings && <Card className="mt-6">
        <CardHeader><CardTitle>General settings</CardTitle></CardHeader>
        <CardContent>
          {settingsQuery.isLoading ? <p className="animate-pulse text-sm text-muted-foreground">Loading settings…</p> : settings ? (
            <form className="grid gap-5 md:grid-cols-2" onSubmit={submit}>
              <label className="grid gap-1.5 text-sm font-medium">Platform name
                <Input required maxLength={100} value={form.platformName} onChange={(event) => update('platformName', event.target.value)} />
              </label>
              <label className="grid gap-1.5 text-sm font-medium">Language
                <select className="h-10 rounded-md border bg-background px-3 text-sm" value={form.language} onChange={(event) => update('language', event.target.value as SettingsForm['language'])}><option value="en">English</option><option value="ne">Nepali</option></select>
              </label>
              <label className="grid gap-1.5 text-sm font-medium md:col-span-2">Description
                <textarea className="min-h-24 rounded-md border bg-background px-3 py-2 text-sm" maxLength={500} value={form.platformDescription} onChange={(event) => update('platformDescription', event.target.value)} />
              </label>
              <label className="grid gap-1.5 text-sm font-medium">Support email
                <Input type="email" maxLength={254} value={form.supportEmail} onChange={(event) => update('supportEmail', event.target.value)} />
              </label>
              <label className="grid gap-1.5 text-sm font-medium">Contact email
                <Input type="email" maxLength={254} value={form.contactEmail} onChange={(event) => update('contactEmail', event.target.value)} />
              </label>
              <label className="grid gap-1.5 text-sm font-medium md:col-span-2">Time zone
                <Input required maxLength={80} value={form.timeZone} onChange={(event) => update('timeZone', event.target.value)} placeholder="Asia/Kathmandu" />
                <span className="text-xs font-normal text-muted-foreground">Use a valid IANA zone, for example Asia/Kathmandu.</span>
              </label>
              <div className="flex flex-wrap items-center justify-between gap-3 md:col-span-2">
                <p className="text-xs text-muted-foreground">
                  eSewa {settings?.esewaConfigured ? 'is configured' : 'is not configured'}. Secret credentials are not displayed here.
                  {settings?.updatedAt ? ` Last saved ${new Date(settings.updatedAt).toLocaleString()}.` : ''}
                </p>
                <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? 'Saving…' : 'Save settings'}</Button>
              </div>
            </form>
          ) : null}
        </CardContent>
      </Card>}
      {canManageRoles && <Card className="mt-5">
        <CardHeader><CardTitle>Database-backed roles and permissions</CardTitle><p className="text-sm text-muted-foreground">Effective permissions are loaded from the database for every GraphQL request. Only grants inside your delegation scope can be added.</p></CardHeader>
        <CardContent>
          {rolesQuery.isError && <p role="alert" className="text-sm text-destructive">Could not load role policy: {rolesQuery.error.message}</p>}
          {rolesQuery.isLoading ? <p className="animate-pulse text-sm text-muted-foreground">Loading role policy…</p> : roleData && (
            <div className="space-y-6">
              <form className="grid gap-3 rounded-lg border p-4 md:grid-cols-[1fr_1fr_2fr_auto]" onSubmit={(event) => {
                event.preventDefault();
                createRoleMutation.mutate(roleInput);
              }}>
                <Input required minLength={2} maxLength={80} pattern="[a-z][a-z0-9-]+" placeholder="role-key" aria-label="New role key" value={roleInput.key} onChange={(event) => setRoleInput((current) => ({ ...current, key: event.target.value }))} />
                <Input required maxLength={120} placeholder="Role name" aria-label="New role name" value={roleInput.name} onChange={(event) => setRoleInput((current) => ({ ...current, name: event.target.value }))} />
                <Input maxLength={500} placeholder="Description (optional)" aria-label="New role description" value={roleInput.description} onChange={(event) => setRoleInput((current) => ({ ...current, description: event.target.value }))} />
                <Button type="submit" disabled={createRoleMutation.isPending}>Create role</Button>
              </form>

              <div className="grid gap-4 lg:grid-cols-2">
                {roleData.adminRoles.map((role) => (
                  <section key={role.key} className="rounded-lg border p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div><h2 className="font-semibold">{role.name}</h2><p className="mt-1 text-xs text-muted-foreground">{role.key} · {role.userCount} assigned{role.isSystem ? ' · system role' : ''}</p>{role.description && <p className="mt-2 text-sm text-muted-foreground">{role.description}</p>}</div>
                      {!role.isSystem && <Button variant="outline" size="sm" disabled={role.userCount > 0 || deleteRoleMutation.isPending} onClick={() => {
                        if (window.confirm(`Delete the ${role.name} role?`)) deleteRoleMutation.mutate(role.key);
                      }}>Delete</Button>}
                    </div>
                    <fieldset disabled={role.key === 'superadmin'} className="mt-4 grid gap-2 sm:grid-cols-2">
                      <legend className="sr-only">{role.name} permission assignments</legend>
                      {roleData.adminPermissionCatalog.map((permission) => {
                        const checked = (roleDrafts[role.key] ?? role.permissions).includes(permission.key);
                        const grantAllowed = canGrant(permission);
                        return <label key={permission.key} className="flex items-start gap-2 text-xs">
                          <input type="checkbox" checked={checked} disabled={!checked && !grantAllowed} onChange={(event) => togglePermission(role.key, permission.key, event.target.checked)} />
                          <span><span className="font-medium">{permission.key}</span><span className="block text-muted-foreground">{permission.description ?? `${permission.resource} / ${permission.action}`}{!grantAllowed && !checked ? ' · outside your grant scope' : ''}</span></span>
                        </label>;
                      })}
                    </fieldset>
                    {role.key !== 'superadmin' && <Button className="mt-4" size="sm" disabled={updateRoleMutation.isPending} onClick={() => updateRoleMutation.mutate({ roleKey: role.key, permissionKeys: roleDrafts[role.key] ?? role.permissions })}>Save permissions</Button>}
                  </section>
                ))}
              </div>

              <form className="grid gap-3 rounded-lg border p-4 sm:grid-cols-[2fr_1fr_auto]" onSubmit={(event) => {
                event.preventDefault();
                assignmentMutation.mutate({ userId: assignmentInput.userId.trim(), roleKey: assignmentInput.roleKey, assigned: true });
              }}>
                <Input required maxLength={255} placeholder="User ID" aria-label="User ID to assign role" value={assignmentInput.userId} onChange={(event) => setAssignmentInput((current) => ({ ...current, userId: event.target.value }))} />
                <select required className="h-10 rounded-md border bg-background px-3 text-sm" aria-label="Role to assign" value={assignmentInput.roleKey} onChange={(event) => setAssignmentInput((current) => ({ ...current, roleKey: event.target.value }))}>
                  <option value="">Select role</option>
                  {roleData.adminRoles.filter((role) => role.key !== 'superadmin').map((role) => <option key={role.key} value={role.key}>{role.name}</option>)}
                </select>
                <Button type="submit" disabled={assignmentMutation.isPending || !assignmentInput.roleKey}>Assign role</Button>
              </form>

              <section className="rounded-lg border p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-semibold">Current user-role assignments</h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {assignmentsQuery.data?.total ?? 0} assignments
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={assignmentOffset === 0 || assignmentsQuery.isFetching}
                      onClick={() => setAssignmentOffset((offset) => Math.max(0, offset - 25))}
                    >
                      Previous
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={
                        assignmentsQuery.isFetching ||
                        assignmentOffset + 25 >= (assignmentsQuery.data?.total ?? 0)
                      }
                      onClick={() => setAssignmentOffset((offset) => offset + 25)}
                    >
                      Next
                    </Button>
                  </div>
                </div>
                {assignmentsQuery.isError && (
                  <p role="alert" className="mt-3 text-sm text-destructive">
                    Could not load assignments: {assignmentsQuery.error.message}
                  </p>
                )}
                {assignmentsQuery.isLoading ? (
                  <p className="mt-4 animate-pulse text-sm text-muted-foreground">Loading assignments…</p>
                ) : assignmentsQuery.data?.rows.length ? (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[640px] text-left text-sm">
                      <thead>
                        <tr className="border-b text-xs text-muted-foreground">
                          <th className="pb-2 pr-3 font-medium">User</th>
                          <th className="pb-2 pr-3 font-medium">Role</th>
                          <th className="pb-2 pr-3 font-medium">Assigned</th>
                          <th className="pb-2 text-right font-medium">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {assignmentsQuery.data.rows.map((assignment) => (
                          <tr key={`${assignment.userId}:${assignment.roleKey}`} className="border-b last:border-0">
                            <td className="py-3 pr-3">
                              <span className="block font-medium">{assignment.userName}</span>
                              <span className="text-xs text-muted-foreground">{assignment.userEmail}</span>
                            </td>
                            <td className="py-3 pr-3">
                              <span className="block">{assignment.roleName}</span>
                              <span className="text-xs text-muted-foreground">{assignment.roleKey}</span>
                            </td>
                            <td className="py-3 pr-3 text-xs text-muted-foreground">
                              {new Date(assignment.assignedAt).toLocaleString()}
                              {assignment.assignedByName ? ` by ${assignment.assignedByName}` : ''}
                            </td>
                            <td className="py-3 text-right">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={assignmentMutation.isPending}
                                onClick={() => {
                                  if (window.confirm(`Revoke ${assignment.roleName} from ${assignment.userName}?`)) {
                                    assignmentMutation.mutate({
                                      userId: assignment.userId,
                                      roleKey: assignment.roleKey,
                                      assigned: false,
                                    });
                                  }
                                }}
                              >
                                Revoke
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  !assignmentsQuery.isError && (
                    <p className="mt-4 text-sm text-muted-foreground">No additional role assignments yet.</p>
                  )
                )}
              </section>

              <section className="rounded-lg border p-4">
                <h2 className="font-semibold">Permission catalog</h2>
                <p className="mt-1 text-xs text-muted-foreground">New definitions start non-delegable; only the application can bind them to an authorization check.</p>
                <form className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_2fr_auto]" onSubmit={(event) => {
                  event.preventDefault();
                  createPermissionMutation.mutate(permissionInput);
                }}>
                  <Input required maxLength={80} pattern="[a-z][a-z0-9-]*" placeholder="resource" aria-label="Permission resource" value={permissionInput.resource} onChange={(event) => setPermissionInput((current) => ({ ...current, resource: event.target.value }))} />
                  <Input required maxLength={80} pattern="[a-z][a-z0-9-]*" placeholder="action" aria-label="Permission action" value={permissionInput.action} onChange={(event) => setPermissionInput((current) => ({ ...current, action: event.target.value }))} />
                  <Input maxLength={500} placeholder="Description (optional)" aria-label="Permission description" value={permissionInput.description} onChange={(event) => setPermissionInput((current) => ({ ...current, description: event.target.value }))} />
                  <Button type="submit" variant="outline" disabled={!isSuperAdmin || createPermissionMutation.isPending}>Add permission</Button>
                </form>
              </section>
            </div>
          )}
        </CardContent>
      </Card>}
    </div>
  );
}
