import React, { useMemo, useState } from 'react';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import type { ColumnDef } from '@tanstack/react-table';
import { Edit2, Image as ImageIcon, Plus, Trash2 } from 'lucide-react';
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
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { MediaPickerModal } from '@/components/cms/MediaPickerModal';
import { extractApiError } from '@/utils/apiError';
import { resolvePublicAssetPreviewUrl, triggerWebsiteRevalidate } from '@/utils/websiteSync';
import {
  useCreateTeamMemberMutation,
  useDeleteTeamMemberMutation,
  useGetTeamQuery,
  useUpdateTeamMemberMutation,
} from '@/redux/services/cmsOperationsSystemApi';
import type { EmployeeDto } from '@/types/cmsOperationsSystem';

const teamSchema = Yup.object({
  fullName: Yup.string().required('Name is required'),
  email: Yup.string().email('Valid email required').required('Email is required'),
  department: Yup.string().required(),
  roleTitle: Yup.string().required(),
});

export const TeamPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<EmployeeDto | null>(null);
  const [deleting, setDeleting] = useState<EmployeeDto | null>(null);
  const [pickerCb, setPickerCb] = useState<((url: string) => void) | null>(null);

  const { data, isLoading } = useGetTeamQuery();
  const [createMember] = useCreateTeamMemberMutation();
  const [updateMember] = useUpdateTeamMemberMutation();
  const [deleteMember, { isLoading: isDeleting }] = useDeleteTeamMemberMutation();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = data?.data ?? [];
    if (!q) return list;
    return list.filter(
      (m) =>
        m.fullName.toLowerCase().includes(q) ||
        m.roleTitle.toLowerCase().includes(q) ||
        m.department.toLowerCase().includes(q)
    );
  }, [data, search]);

  const columns = useMemo<ColumnDef<EmployeeDto, unknown>[]>(
    () => [
      {
        header: 'Team Member',
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-primary/10 text-primary text-xs font-semibold flex items-center justify-center shrink-0 overflow-hidden">
              {row.original.imageUrl ? (
                <img
                  src={resolvePublicAssetPreviewUrl(row.original.imageUrl)}
                  alt={row.original.fullName}
                  className="h-full w-full object-cover"
                />
              ) : (
                row.original.fullName.slice(0, 2).toUpperCase()
              )}
            </div>
            <div>
              <p className="font-semibold text-ink">{row.original.fullName}</p>
              <p className="text-xs text-muted">{row.original.email}</p>
            </div>
          </div>
        ),
      },
      {
        header: 'Role & Desk / Location',
        cell: ({ row }) => (
          <div className="text-xs">
            <p className="font-medium text-ink">{row.original.roleTitle}</p>
            <p className="text-muted">
              {row.original.department} {row.original.phone ? `• ${row.original.phone}` : ''}
            </p>
          </div>
        ),
      },
      {
        header: 'Status',
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1.5">
            {row.original.isExpeditionLeader && (
              <ATMBadge variant="accent">Expedition Leader</ATMBadge>
            )}
            <ATMBadge dot variant={row.original.isActive ? 'success' : 'default'}>
              {row.original.isActive ? 'Active' : 'Inactive'}
            </ATMBadge>
          </div>
        ),
      },
      {
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex gap-1">
            <ATMButton
              variant="ghost"
              size="sm"
              onClick={() => {
                setEditing(row.original);
                setModalOpen(true);
              }}
            >
              <Edit2 className="h-3.5 w-3.5" />
            </ATMButton>
            <ATMButton variant="ghost" size="sm" onClick={() => setDeleting(row.original)}>
              <Trash2 className="h-3.5 w-3.5 text-danger" />
            </ATMButton>
          </div>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Team & Associates"
        subtitle="Manage field marshals, international associates, coordinators, and verified Travelinkedd leadership synced to Contact & About."
        breadcrumbs={[{ label: 'Operations & Content' }, { label: 'Team & Associates' }]}
        actions={
          <ATMButton
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            Add Team Member
          </ATMButton>
        }
      />

      <div className="flex justify-end">
        <div className="w-full sm:w-72">
          <ATMInput
            placeholder="Search name, role, country..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <DataTable data={filtered} columns={columns} isLoading={isLoading} totalCount={filtered.length} />

      <ATMModal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit — ${editing.fullName}` : 'Add Team Member'}>
        <Formik
          enableReinitialize
          initialValues={{
            fullName: editing?.fullName ?? '',
            email: editing?.email ?? '',
            phone: editing?.phone ?? '',
            department: editing?.department ?? 'Operations',
            roleTitle: editing?.roleTitle ?? 'Expedition Leader',
            isExpeditionLeader: editing?.isExpeditionLeader ?? true,
            isActive: editing?.isActive ?? true,
            imageUrl: editing?.imageUrl ?? '',
            notes: editing?.notes ?? '',
          }}
          validationSchema={teamSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              if (editing) {
                await updateMember({ id: editing.id, body: values }).unwrap();
                toast.success('Team member updated.');
              } else {
                await createMember(values).unwrap();
                toast.success('Team member added.');
              }
              void triggerWebsiteRevalidate();
              setModalOpen(false);
            } catch (err) {
              toast.error(extractApiError(err).message);
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ values, errors, touched, handleChange, setFieldValue, isSubmitting }) => (
            <Form className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <ATMTextField label="Full Name" name="fullName" requiredMark value={values.fullName} onChange={handleChange} error={errors.fullName} touched={touched.fullName} />
                <ATMTextField label="Email" name="email" type="email" requiredMark value={values.email} onChange={handleChange} error={errors.email} touched={touched.email} />
                <ATMTextField label="Phone" name="phone" value={values.phone} onChange={handleChange} />
                <ATMTextField label="City & Country / Department" name="department" value={values.department} onChange={handleChange} />
                <ATMTextField label="Role Title" name="roleTitle" value={values.roleTitle} onChange={handleChange} />
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <ATMTextField label="Portrait / Photo URL" name="imageUrl" value={values.imageUrl} onChange={handleChange} placeholder="/images/team/..." />
                  </div>
                  <ATMButton
                    type="button"
                    variant="outline"
                    leftIcon={<ImageIcon className="h-3.5 w-3.5" />}
                    onClick={() => setPickerCb(() => (url: string) => setFieldValue('imageUrl', url))}
                  >
                    Pick
                  </ATMButton>
                </div>
              </div>
              <ATMTextarea label="Bio / Operational Notes" name="notes" rows={2} value={values.notes} onChange={handleChange} />
              <div className="flex gap-6">
                <ATMCheckbox name="isExpeditionLeader" label="Expedition Leader" checked={values.isExpeditionLeader} onChange={(e) => setFieldValue('isExpeditionLeader', e.target.checked)} />
                <ATMCheckbox name="isActive" label="Active" checked={values.isActive} onChange={(e) => setFieldValue('isActive', e.target.checked)} />
              </div>
              <div className="flex justify-end gap-2">
                <ATMButton variant="secondary" onClick={() => setModalOpen(false)}>Cancel</ATMButton>
                <ATMButton type="submit" isLoading={isSubmitting}>Save Member</ATMButton>
              </div>
            </Form>
          )}
        </Formik>
      </ATMModal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Remove Team Member"
        description={`Remove '${deleting?.fullName}' from active roster?`}
        isLoading={isDeleting}
        onConfirm={async () => {
          if (!deleting) return;
          try {
            await deleteMember(deleting.id).unwrap();
            toast.success('Team member removed.');
            void triggerWebsiteRevalidate();
            setDeleting(null);
          } catch (err) {
            toast.error(extractApiError(err).message);
          }
        }}
      />

      <MediaPickerModal
        open={Boolean(pickerCb)}
        onClose={() => setPickerCb(null)}
        uploadCategory="team"
        onSelect={(url) => {
          if (pickerCb) pickerCb(url);
        }}
      />
    </div>
  );
};
