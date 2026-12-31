import React, { useMemo, useState } from 'react';
import { Formik, Form } from 'formik';
import type { ColumnDef } from '@tanstack/react-table';
import { Download, Edit2, Eye, Plus, ShieldCheck } from 'lucide-react';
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
import { ATMDrawer } from '@/components/atoms/ATMDrawer';
import { PermissionGuard } from '@/app/guards/RouteGuards';
import { PERMISSIONS } from '@/constants/permissions';
import { useAppSelector } from '@/redux/hooks';
import { extractApiError } from '@/utils/apiError';
import { customerSchema } from '@/validations/bookingFinanceSchemas';
import {
  useCreateCustomerMutation,
  useGetCustomersQuery,
  useUpdateCustomerMutation,
} from '@/redux/services/bookingFinanceApi';
import type { CustomerDto } from '@/types/bookingFinance';

export const CustomersPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CustomerDto | null>(null);
  const [inspecting, setInspecting] = useState<CustomerDto | null>(null);

  const accessToken = useAppSelector((s) => s.auth.accessToken);
  const { data, isLoading, isFetching } = useGetCustomersQuery({
    page,
    pageSize: 20,
    search,
    source: sourceFilter || undefined,
  });
  const [createCustomer] = useCreateCustomerMutation();
  const [updateCustomer] = useUpdateCustomerMutation();

  const handleExportCsv = async () => {
    try {
      const base = import.meta.env.VITE_API_BASE_URL || '/api/v1';
      const qs = sourceFilter ? `?source=${encodeURIComponent(sourceFilter)}` : '';
      const resp = await fetch(`${base}/customers/export${qs}`, {
        headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
      });
      if (!resp.ok) throw new Error('Export unauthorized or failed.');
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = sourceFilter
        ? `travelinkedd-${sourceFilter.toLowerCase()}.csv`
        : 'travelinkedd-customers.csv';
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Customer CSV downloaded.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Export failed');
    }
  };

  const columns = useMemo<ColumnDef<CustomerDto, unknown>[]>(
    () => [
      {
        header: 'Customer',
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-primary/10 text-primary text-xs font-semibold flex items-center justify-center shrink-0">
              {row.original.fullName.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-ink truncate">{row.original.fullName}</p>
              <p className="text-xs text-muted truncate">{row.original.email}</p>
            </div>
          </div>
        ),
      },
      {
        header: 'Country & Contact',
        cell: ({ row }) => (
          <span className="text-xs text-muted">
            {row.original.country || '—'} {row.original.phone ? `• ${row.original.phone}` : ''}
          </span>
        ),
      },
      {
        header: 'Preferences & Consent',
        cell: ({ row }) => (
          <div className="flex flex-wrap items-center gap-1.5">
            <ATMBadge>{row.original.preferredCurrency}</ATMBadge>
            {row.original.source && (
              <ATMBadge variant={row.original.source === 'Newsletter' ? 'info' : 'default'}>
                {row.original.source}
              </ATMBadge>
            )}
            {row.original.consentRecordedAtUtc && (
              <ATMBadge variant="success" dot>
                Consent
              </ATMBadge>
            )}
          </div>
        ),
      },
      {
        header: 'Bookings',
        cell: ({ row }) => (
          <span className="font-semibold text-ink tabular-nums">{row.original.bookingsCount}</span>
        ),
      },
      {
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex gap-1">
            <ATMButton variant="outline" size="sm" onClick={() => setInspecting(row.original)}>
              <Eye className="h-3.5 w-3.5 mr-1" />
              Profile
            </ATMButton>
            <PermissionGuard permission={PERMISSIONS.BOOKINGS_UPDATE}>
              <ATMButton
                variant="ghost"
                size="sm"
                title="Edit Customer"
                onClick={() => {
                  setEditing(row.original);
                  setModalOpen(true);
                }}
              >
                <Edit2 className="h-3.5 w-3.5" />
              </ATMButton>
            </PermissionGuard>
          </div>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        subtitle="Normalized traveller profiles with emergency contacts, consent audit, and booking history."
        breadcrumbs={[{ label: 'CRM & Bookings' }, { label: 'Customers' }]}
        actions={
          <div className="flex gap-2">
            <PermissionGuard permission={PERMISSIONS.CUSTOMERS_EXPORT}>
              <ATMButton variant="outline" leftIcon={<Download className="h-4 w-4" />} onClick={handleExportCsv}>
                Export CSV
              </ATMButton>
            </PermissionGuard>
            <PermissionGuard permission={PERMISSIONS.BOOKINGS_CREATE}>
              <ATMButton
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={() => {
                  setEditing(null);
                  setModalOpen(true);
                }}
              >
                Add Customer
              </ATMButton>
            </PermissionGuard>
          </div>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 bg-surface border border-line rounded-xl p-1">
          {[
            { value: '', label: 'All Contacts' },
            { value: 'Newsletter', label: 'Newsletter Subscribers' },
            { value: 'Website', label: 'Website Enquiries' },
            { value: 'WebsiteBookingForm', label: 'Booking Requests' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                setSourceFilter(opt.value);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                sourceFilter === opt.value
                  ? 'bg-primary text-white'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <div className="w-full sm:w-72">
          <ATMInput
            placeholder="Search name, email, country..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      <DataTable
        data={data?.data ?? []}
        columns={columns}
        isLoading={isLoading || (isFetching && (data?.data?.length ?? 0) === 0)}
        page={data?.meta?.page ?? 1}
        totalPages={data?.meta?.totalPages ?? 1}
        totalCount={data?.meta?.totalCount}
        onPageChange={setPage}
      />

      <ATMModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Customer — ${editing.fullName}` : 'Add Customer'}
        size="lg"
      >
        <Formik
          enableReinitialize
          initialValues={{
            fullName: editing?.fullName ?? '',
            email: editing?.email ?? '',
            phone: editing?.phone ?? '',
            country: editing?.country ?? '',
            address: editing?.address ?? '',
            preferredLanguage: editing?.preferredLanguage ?? 'en',
            preferredCurrency: editing?.preferredCurrency ?? 'INR',
            source: editing?.source ?? 'Admin',
            notes: editing?.notes ?? '',
            emergencyContactName: editing?.emergencyContactName ?? '',
            emergencyContactPhone: editing?.emergencyContactPhone ?? '',
            recordConsent: Boolean(editing?.consentRecordedAtUtc),
          }}
          validationSchema={customerSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              if (editing) {
                await updateCustomer({ id: editing.id, body: values }).unwrap();
                toast.success('Customer updated.');
              } else {
                await createCustomer(values).unwrap();
                toast.success('Customer created.');
              }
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
                <ATMTextField label="Country" name="country" value={values.country} onChange={handleChange} />
                <ATMTextField label="Preferred Currency" name="preferredCurrency" value={values.preferredCurrency} onChange={handleChange} />
                <ATMTextField label="Emergency Contact Name" name="emergencyContactName" value={values.emergencyContactName} onChange={handleChange} />
                <ATMTextField label="Emergency Contact Phone" name="emergencyContactPhone" value={values.emergencyContactPhone} onChange={handleChange} />
                <ATMTextField label="Source" name="source" value={values.source} onChange={handleChange} />
              </div>
              <ATMTextarea label="Notes" name="notes" rows={2} value={values.notes} onChange={handleChange} />
              <ATMCheckbox
                name="recordConsent"
                label="Privacy Consent Recorded"
                description="Marks explicit customer data processing consent timestamp."
                checked={values.recordConsent}
                onChange={(e) => setFieldValue('recordConsent', e.target.checked)}
              />
              <div className="flex justify-end gap-2">
                <ATMButton variant="secondary" onClick={() => setModalOpen(false)}>Cancel</ATMButton>
                <ATMButton type="submit" isLoading={isSubmitting}>Save Customer</ATMButton>
              </div>
            </Form>
          )}
        </Formik>
      </ATMModal>

      <ATMDrawer
        open={Boolean(inspecting)}
        onClose={() => setInspecting(null)}
        title={`Traveller Profile — ${inspecting?.fullName ?? ''}`}
        subtitle={inspecting?.email}
      >
        {inspecting && (
          <div className="space-y-4 text-sm">
            <div className="p-4 rounded-lg border border-line bg-ivory/70 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <ATMBadge variant={inspecting.consentRecordedAtUtc ? 'success' : 'warning'} dot>
                  {inspecting.consentRecordedAtUtc ? 'Privacy Consent Verified' : 'Consent Pending'}
                </ATMBadge>
                <span className="font-semibold text-primary">
                  {inspecting.bookingsCount} Booking(s)
                </span>
              </div>
              <p><span className="text-muted">Phone:</span> <strong className="text-ink">{inspecting.phone || '—'}</strong></p>
              <p><span className="text-muted">Country:</span> <strong className="text-ink">{inspecting.country || '—'}</strong></p>
              <p><span className="text-muted">Preferred Currency:</span> <strong className="text-ink">{inspecting.preferredCurrency}</strong></p>
              <p><span className="text-muted">Source:</span> {inspecting.source || '—'}</p>
            </div>

            <div className="p-4 rounded-lg border border-line bg-surface space-y-1.5 text-xs">
              <p className="font-semibold text-ink flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-primary" />
                Emergency Contact
              </p>
              <p className="text-muted">
                {inspecting.emergencyContactName || 'Not provided'} • {inspecting.emergencyContactPhone || '—'}
              </p>
            </div>

            {inspecting.notes && (
              <div className="p-4 rounded-lg border border-line bg-surface space-y-1 text-xs">
                <p className="font-semibold uppercase text-muted">Internal Notes</p>
                <p className="text-ink leading-relaxed">{inspecting.notes}</p>
              </div>
            )}

            <PermissionGuard permission={PERMISSIONS.BOOKINGS_UPDATE}>
              <ATMButton
                variant="outline"
                size="sm"
                leftIcon={<Edit2 className="h-3.5 w-3.5" />}
                onClick={() => {
                  const target = inspecting;
                  setInspecting(null);
                  setEditing(target);
                  setModalOpen(true);
                }}
              >
                Edit Profile Details
              </ATMButton>
            </PermissionGuard>
          </div>
        )}
      </ATMDrawer>
    </div>
  );
};
