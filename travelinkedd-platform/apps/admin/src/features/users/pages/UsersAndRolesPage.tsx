import React, { useMemo, useState } from 'react';
import { Formik, Form } from 'formik';
import type { ColumnDef } from '@tanstack/react-table';
import { Edit2, Plus, Shield, Trash2, Users } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/data-display/DataTable';
import { ATMButton } from '@/components/atoms/ATMButton';
import { ATMBadge } from '@/components/atoms/ATMBadge';
import { ATMInput } from '@/components/atoms/ATMInput';
import { ATMTextField } from '@/components/atoms/ATMTextField';
import { ATMTextarea } from '@/components/atoms/ATMTextarea';
import { ATMCheckbox } from '@/components/atoms/ATMCheckbox';
import { ATMModal } from '@/components/atoms/ATMModal';
import { ListRowsSkeleton } from '@/components/atoms/ATMSkeleton';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { PermissionGuard } from '@/app/guards/RouteGuards';
import { PERMISSIONS } from '@/constants/permissions';
import { extractApiError } from '@/utils/apiError';
import { createUserSchema, roleSchema, updateUserSchema } from '@/validations/catalogSchemas';
import {
  useCreateRoleMutation,
  useCreateUserMutation,
  useDeleteRoleMutation,
  useDeleteUserMutation,
  useGetPermissionsQuery,
  useGetRolesQuery,
  useGetUsersQuery,
  useUpdateRoleMutation,
  useUpdateUserMutation,
} from '@/redux/services/usersApi';
import type { PermissionDto, RoleDto, StaffUserDto } from '@/types/catalog';

export const UsersAndRolesPage: React.FC = () => {
  const [tab, setTab] = useState<'users' | 'roles'>('users');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<StaffUserDto | null>(null);
  const [deletingUser, setDeletingUser] = useState<StaffUserDto | null>(null);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<RoleDto | null>(null);
  const [deletingRole, setDeletingRole] = useState<RoleDto | null>(null);

  const { data: usersRes, isLoading: usersLoading, isFetching: usersFetching } = useGetUsersQuery({ page, pageSize: 20, search });
  const { data: rolesRes, isLoading: rolesLoading } = useGetRolesQuery();
  const { data: permsRes, isLoading: permsLoading } = useGetPermissionsQuery();

  const [createUser] = useCreateUserMutation();
  const [updateUser] = useUpdateUserMutation();
  const [deleteUser, { isLoading: isDeletingUser }] = useDeleteUserMutation();
  const [createRole] = useCreateRoleMutation();
  const [updateRole] = useUpdateRoleMutation();
  const [deleteRole, { isLoading: isDeletingRole }] = useDeleteRoleMutation();

  const roles = useMemo(() => rolesRes?.data ?? [], [rolesRes]);
  const permissions = useMemo(() => permsRes?.data ?? [], [permsRes]);

  const permissionsByModule = useMemo(() => {
    const map = new Map<string, PermissionDto[]>();
    for (const p of permissions) {
      const list = map.get(p.module) ?? [];
      list.push(p);
      map.set(p.module, list);
    }
    return Array.from(map.entries());
  }, [permissions]);

  const userColumns = useMemo<ColumnDef<StaffUserDto, unknown>[]>(
    () => [
      {
        header: 'Staff Member',
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-primary/10 text-primary text-xs font-semibold flex items-center justify-center shrink-0">
              {row.original.fullName.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-ink">{row.original.fullName}</p>
              <p className="text-xs text-muted">{row.original.email}</p>
            </div>
          </div>
        ),
      },
      {
        header: 'Roles',
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1">
            {row.original.roles.map((r) => (
              <ATMBadge key={r} variant={r === 'Super Admin' ? 'accent' : 'primary'}>
                {r}
              </ATMBadge>
            ))}
          </div>
        ),
      },
      {
        header: 'Status',
        cell: ({ row }) => (
          <ATMBadge variant={row.original.isActive ? 'success' : 'danger'}>
            {row.original.isActive ? 'Active' : 'Inactive'}
          </ATMBadge>
        ),
      },
      {
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5">
            <ATMButton
              variant="ghost"
              size="sm"
              onClick={() => {
                setEditingUser(row.original);
                setUserModalOpen(true);
              }}
            >
              <Edit2 className="h-3.5 w-3.5" />
            </ATMButton>
            <ATMButton variant="ghost" size="sm" onClick={() => setDeletingUser(row.original)}>
              <Trash2 className="h-3.5 w-3.5 text-danger" />
            </ATMButton>
          </div>
        ),
      },
    ],
    []
  );

  const roleColumns = useMemo<ColumnDef<RoleDto, unknown>[]>(
    () => [
      {
        header: 'Role',
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-ink">{row.original.name}</p>
            <p className="text-xs text-muted">{row.original.description || 'Custom RBAC role'}</p>
          </div>
        ),
      },
      {
        header: 'Type',
        cell: ({ row }) => (
          <ATMBadge variant={row.original.isSystemRole ? 'info' : 'default'}>
            {row.original.isSystemRole ? 'System' : 'Custom'}
          </ATMBadge>
        ),
      },
      {
        header: 'Permissions',
        cell: ({ row }) => <span className="text-xs text-muted">{row.original.permissionCodes.length} granted</span>,
      },
      {
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5">
            <ATMButton
              variant="ghost"
              size="sm"
              onClick={() => {
                setEditingRole(row.original);
                setRoleModalOpen(true);
              }}
            >
              <Edit2 className="h-3.5 w-3.5" />
            </ATMButton>
            {!row.original.isSystemRole && (
              <ATMButton variant="ghost" size="sm" onClick={() => setDeletingRole(row.original)}>
                <Trash2 className="h-3.5 w-3.5 text-danger" />
              </ATMButton>
            )}
          </div>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users & Access Control"
        subtitle="Manage staff accounts, roles, and backend-enforced RBAC permission matrices."
        actions={
          <div className="flex gap-2">
            {tab === 'users' ? (
              <ATMButton
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={() => {
                  setEditingUser(null);
                  setUserModalOpen(true);
                }}
              >
                Add Staff User
              </ATMButton>
            ) : (
              <PermissionGuard permission={PERMISSIONS.ROLES_MANAGE}>
                <ATMButton
                  leftIcon={<Plus className="h-4 w-4" />}
                  onClick={() => {
                    setEditingRole(null);
                    setRoleModalOpen(true);
                  }}
                >
                  Create Role
                </ATMButton>
              </PermissionGuard>
            )}
          </div>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-xl border border-line bg-surface p-1">
          <button
            type="button"
            onClick={() => setTab('users')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg transition-colors ${
              tab === 'users' ? 'bg-primary text-white' : 'text-muted hover:text-ink'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Staff Users
          </button>
          <PermissionGuard permission={PERMISSIONS.ROLES_MANAGE}>
            <button
              type="button"
              onClick={() => setTab('roles')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg transition-colors ${
                tab === 'roles' ? 'bg-primary text-white' : 'text-muted hover:text-ink'
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              Roles & Permission Matrix
            </button>
          </PermissionGuard>
        </div>

        {tab === 'users' && (
          <div className="w-full sm:w-72">
            <ATMInput
              placeholder="Search name or email..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
        )}
      </div>

      {tab === 'users' ? (
        <DataTable
          data={usersRes?.data ?? []}
          columns={userColumns}
          isLoading={usersLoading || (usersFetching && (usersRes?.data?.length ?? 0) === 0)}
          page={usersRes?.meta?.page ?? 1}
          totalPages={usersRes?.meta?.totalPages ?? 1}
          onPageChange={setPage}
        />
      ) : (
        <DataTable data={roles} columns={roleColumns} isLoading={rolesLoading} />
      )}

      <ATMModal
        open={userModalOpen}
        onClose={() => setUserModalOpen(false)}
        title={editingUser ? `Edit Staff User — ${editingUser.email}` : 'Invite Staff User'}
        size="lg"
      >
        <Formik
          enableReinitialize
          initialValues={{
            fullName: editingUser?.fullName ?? '',
            email: editingUser?.email ?? '',
            phone: editingUser?.phone ?? '',
            temporaryPassword: '',
            isActive: editingUser?.isActive ?? true,
            roleIds: editingUser
              ? roles.filter((r) => editingUser.roles.includes(r.name)).map((r) => r.id)
              : ([] as string[]),
          }}
          validationSchema={editingUser ? updateUserSchema : createUserSchema}
          onSubmit={async (values, { setSubmitting, setErrors }) => {
            try {
              if (editingUser) {
                await updateUser({
                  id: editingUser.id,
                  body: {
                    fullName: values.fullName,
                    phone: values.phone || undefined,
                    isActive: values.isActive,
                    roleIds: values.roleIds,
                  },
                }).unwrap();
                toast.success('Staff user updated.');
              } else {
                await createUser({
                  fullName: values.fullName,
                  email: values.email,
                  phone: values.phone || undefined,
                  temporaryPassword: values.temporaryPassword,
                  roleIds: values.roleIds,
                }).unwrap();
                toast.success('Staff user created with forced first-login password change.');
              }
              setUserModalOpen(false);
            } catch (err) {
              const parsed = extractApiError(err);
              toast.error(parsed.message);
              if (parsed.fieldErrors) setErrors(parsed.fieldErrors);
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ values, errors, touched, handleChange, handleBlur, setFieldValue, isSubmitting }) => (
            <Form className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <ATMTextField
                  label="Full Name"
                  name="fullName"
                  requiredMark
                  value={values.fullName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.fullName}
                  touched={touched.fullName}
                />
                {!editingUser && (
                  <ATMTextField
                    label="Work Email"
                    name="email"
                    type="email"
                    requiredMark
                    value={values.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={errors.email}
                    touched={touched.email}
                  />
                )}
                <ATMTextField
                  label="Phone"
                  name="phone"
                  value={values.phone}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
                {!editingUser && (
                  <ATMTextField
                    label="Temporary Password"
                    name="temporaryPassword"
                    type="password"
                    requiredMark
                    value={values.temporaryPassword}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={errors.temporaryPassword}
                    touched={touched.temporaryPassword}
                  />
                )}
              </div>

              {editingUser && (
                <ATMCheckbox
                  name="isActive"
                  label="Account Active"
                  description="Deactivating immediately blocks API & session renewal."
                  checked={values.isActive}
                  onChange={(e) => setFieldValue('isActive', e.target.checked)}
                />
              )}

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">Assigned Roles *</p>
                <div className="grid sm:grid-cols-2 gap-2.5 max-h-48 overflow-y-auto p-3 border border-line rounded-xl bg-ivory/40">
                  {roles.map((role) => {
                    const checked = values.roleIds.includes(role.id);
                    return (
                      <ATMCheckbox
                        key={role.id}
                        name={`role-${role.id}`}
                        label={role.name}
                        checked={checked}
                        onChange={() => {
                          const next = checked
                            ? values.roleIds.filter((id) => id !== role.id)
                            : [...values.roleIds, role.id];
                          setFieldValue('roleIds', next);
                        }}
                      />
                    );
                  })}
                </div>
                {touched.roleIds && typeof errors.roleIds === 'string' && (
                  <p className="text-xs text-danger mt-1">{errors.roleIds}</p>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <ATMButton variant="secondary" onClick={() => setUserModalOpen(false)}>
                  Cancel
                </ATMButton>
                <ATMButton type="submit" isLoading={isSubmitting}>
                  {editingUser ? 'Save User' : 'Create User'}
                </ATMButton>
              </div>
            </Form>
          )}
        </Formik>
      </ATMModal>

      <ATMModal
        open={roleModalOpen}
        onClose={() => setRoleModalOpen(false)}
        title={editingRole ? `Role Matrix — ${editingRole.name}` : 'Create Custom Role'}
        size="xl"
      >
        <Formik
          enableReinitialize
          initialValues={{
            name: editingRole?.name ?? '',
            description: editingRole?.description ?? '',
            permissionIds: editingRole
              ? permissions.filter((p) => editingRole.permissionCodes.includes(p.code)).map((p) => p.id)
              : ([] as string[]),
          }}
          validationSchema={roleSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              if (editingRole) {
                await updateRole({ id: editingRole.id, body: values }).unwrap();
                toast.success('Role updated.');
              } else {
                await createRole(values).unwrap();
                toast.success('Role created.');
              }
              setRoleModalOpen(false);
            } catch (err) {
              toast.error(extractApiError(err).message);
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ values, errors, touched, handleChange, handleBlur, setFieldValue, isSubmitting }) => (
            <Form className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <ATMTextField
                  label="Role Name"
                  name="name"
                  requiredMark
                  disabled={editingRole?.isSystemRole}
                  value={values.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={errors.name}
                  touched={touched.name}
                />
                <ATMTextarea
                  label="Description"
                  name="description"
                  rows={1}
                  value={values.description}
                  onChange={handleChange}
                />
              </div>

              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {permsLoading ? (
                  <ListRowsSkeleton rows={4} compact framed={false} />
                ) : permissionsByModule.map(([mod, list]) => (
                  <div key={mod} className="border border-line rounded-xl p-3 bg-ivory/40">
                    <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-2">{mod}</p>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {list.map((p) => {
                        const checked = values.permissionIds.includes(p.id);
                        return (
                          <ATMCheckbox
                            key={p.id}
                            name={`perm-${p.id}`}
                            label={p.code}
                            description={p.description ?? undefined}
                            checked={checked}
                            onChange={() => {
                              const next = checked
                                ? values.permissionIds.filter((id) => id !== p.id)
                                : [...values.permissionIds, p.id];
                              setFieldValue('permissionIds', next);
                            }}
                          />
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2">
                <ATMButton variant="secondary" onClick={() => setRoleModalOpen(false)}>
                  Cancel
                </ATMButton>
                <ATMButton type="submit" isLoading={isSubmitting}>
                  Save Permissions
                </ATMButton>
              </div>
            </Form>
          )}
        </Formik>
      </ATMModal>

      <ConfirmDialog
        open={Boolean(deletingUser)}
        onClose={() => setDeletingUser(null)}
        title="Delete Staff Account"
        description={`Soft-delete '${deletingUser?.fullName}' (${deletingUser?.email})? The last active Super Admin cannot be removed.`}
        isLoading={isDeletingUser}
        onConfirm={async () => {
          if (!deletingUser) return;
          try {
            await deleteUser(deletingUser.id).unwrap();
            toast.success('Staff user deleted.');
            setDeletingUser(null);
          } catch (err) {
            toast.error(extractApiError(err).message);
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(deletingRole)}
        onClose={() => setDeletingRole(null)}
        title="Delete Role"
        description={`Delete custom role '${deletingRole?.name}'? All assigned users must be moved first.`}
        isLoading={isDeletingRole}
        onConfirm={async () => {
          if (!deletingRole) return;
          try {
            await deleteRole(deletingRole.id).unwrap();
            toast.success('Role deleted.');
            setDeletingRole(null);
          } catch (err) {
            toast.error(extractApiError(err).message);
          }
        }}
      />
    </div>
  );
};
