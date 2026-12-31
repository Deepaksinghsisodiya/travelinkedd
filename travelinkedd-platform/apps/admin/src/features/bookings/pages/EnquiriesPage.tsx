import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Formik, Form } from 'formik';
import type { ColumnDef } from '@tanstack/react-table';
import { ArrowRightCircle, Edit2, Mail, MessageSquarePlus, Phone, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/data-display/DataTable';
import { ATMButton } from '@/components/atoms/ATMButton';
import { ATMBadge } from '@/components/atoms/ATMBadge';
import { ATMInput } from '@/components/atoms/ATMInput';
import { ATMTextField } from '@/components/atoms/ATMTextField';
import { ATMSelectField } from '@/components/atoms/ATMSelectField';
import { ATMTextarea } from '@/components/atoms/ATMTextarea';
import { ATMModal } from '@/components/atoms/ATMModal';
import { ATMDrawer } from '@/components/atoms/ATMDrawer';
import { ListRowsSkeleton } from '@/components/atoms/ATMSkeleton';
import { PermissionGuard } from '@/app/guards/RouteGuards';
import { PERMISSIONS } from '@/constants/permissions';
import { extractApiError } from '@/utils/apiError';
import { enquirySchema } from '@/validations/bookingFinanceSchemas';
import {
  useAddEnquiryActivityMutation,
  useConvertEnquiryToBookingMutation,
  useCreateEnquiryMutation,
  useGetEnquiriesQuery,
  useGetEnquiryActivitiesQuery,
  useSetEnquiryStageMutation,
  useUpdateEnquiryMutation,
} from '@/redux/services/bookingFinanceApi';
import { useGetDeparturesQuery, useGetExpeditionsQuery } from '@/redux/services/catalogApi';
import { ENQUIRY_STAGE_LABELS, type EnquiryDto, type EnquiryStage } from '@/types/bookingFinance';

export const EnquiriesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(1);
  const [stageFilter, setStageFilter] = useState<string>('');
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [editingEnq, setEditingEnq] = useState<EnquiryDto | null>(null);
  const [activeEnq, setActiveEnq] = useState<EnquiryDto | null>(null);
  const [convertEnq, setConvertEnq] = useState<EnquiryDto | null>(null);

  const isCreateRoute = searchParams.get('new') === '1';
  const openParamId = searchParams.get('open');
  const effectiveCreateOpen = createOpen || isCreateRoute || Boolean(editingEnq);

  const { data, isLoading, isFetching } = useGetEnquiriesQuery({
    page,
    pageSize: 20,
    stage: stageFilter !== '' ? (Number(stageFilter) as EnquiryStage) : undefined,
    search,
  });
  const drawerEnq = useMemo(
    () => activeEnq ?? (openParamId ? (data?.data ?? []).find((e) => e.id === openParamId) ?? null : null),
    [activeEnq, openParamId, data]
  );

  const { data: expRes } = useGetExpeditionsQuery({ page: 1, pageSize: 100 });
  const { data: depRes } = useGetDeparturesQuery({ page: 1, pageSize: 100 });
  const {
    data: actRes,
    isLoading: actLoading,
    isFetching: actFetching,
  } = useGetEnquiryActivitiesQuery(drawerEnq?.id ?? '', { skip: !drawerEnq });

  const [createEnquiry] = useCreateEnquiryMutation();
  const [updateEnquiry] = useUpdateEnquiryMutation();
  const [setStage] = useSetEnquiryStageMutation();
  const [addActivity] = useAddEnquiryActivityMutation();
  const [convertToBooking] = useConvertEnquiryToBookingMutation();

  const expeditions = expRes?.data ?? [];
  const departures = depRes?.data ?? [];

  const closeCreate = () => {
    setCreateOpen(false);
    setEditingEnq(null);
    if (isCreateRoute) {
      const next = new URLSearchParams(searchParams);
      next.delete('new');
      setSearchParams(next, { replace: true });
    }
  };

  const closeDrawer = () => {
    setActiveEnq(null);
    if (openParamId) {
      const next = new URLSearchParams(searchParams);
      next.delete('open');
      setSearchParams(next, { replace: true });
    }
  };

  const columns = useMemo<ColumnDef<EnquiryDto, unknown>[]>(
    () => [
      {
        header: 'Lead & Code',
        cell: ({ row }) => (
          <div>
            <p className="font-semibold text-ink text-xs font-mono">{row.original.enquiryCode}</p>
            <p className="text-xs font-medium text-ink mt-0.5">{row.original.fullName}</p>
            <p className="text-[11px] text-muted">{row.original.email}</p>
          </div>
        ),
      },
      {
        header: 'Expedition Interest',
        cell: ({ row }) => (
          <div className="text-xs">
            <p className="font-medium text-ink">{row.original.expeditionName || 'General Enquiry'}</p>
            {row.original.estimatedBudget && (
              <p className="text-[11px] text-muted tabular-nums">
                Est: {row.original.currency} {row.original.estimatedBudget.toLocaleString()}
              </p>
            )}
          </div>
        ),
      },
      {
        header: 'Stage',
        cell: ({ row }) => (
          <ATMBadge
            dot
            variant={row.original.stage === 6 ? 'success' : row.original.stage === 7 ? 'danger' : 'primary'}
          >
            {ENQUIRY_STAGE_LABELS[row.original.stage]}
          </ATMBadge>
        ),
      },
      {
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1.5">
            <ATMButton
              variant="ghost"
              size="sm"
              title="Edit Enquiry"
              onClick={() => setEditingEnq(row.original)}
            >
              <Edit2 className="h-3.5 w-3.5" />
            </ATMButton>
            <ATMButton variant="outline" size="sm" onClick={() => setActiveEnq(row.original)}>
              <MessageSquarePlus className="h-3.5 w-3.5 mr-1" />
              CRM Drawer
            </ATMButton>
            {!row.original.convertedBookingId && row.original.stage !== 7 && (
              <PermissionGuard permission={PERMISSIONS.BOOKINGS_CREATE}>
                <ATMButton variant="accent" size="sm" onClick={() => setConvertEnq(row.original)}>
                  <ArrowRightCircle className="h-3.5 w-3.5 mr-1" />
                  Convert
                </ATMButton>
              </PermissionGuard>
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
        title="CRM & Enquiries"
        subtitle="Track traveller leads across 8 pipeline stages and convert qualified enquiries into normalized bookings."
        breadcrumbs={[{ label: 'CRM & Bookings' }, { label: 'Enquiries & CRM' }]}
        actions={
          <ATMButton leftIcon={<Plus className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>
            Log Enquiry
          </ATMButton>
        }
      />

      {/* Pipeline Stage Filter Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 bg-surface border border-line rounded-xl p-1">
          <button
            type="button"
            onClick={() => {
              setStageFilter('');
              setPage(1);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              stageFilter === '' ? 'bg-primary text-white' : 'text-muted hover:text-ink'
            }`}
          >
            All Stages
          </button>
          {Object.entries(ENQUIRY_STAGE_LABELS).map(([k, v]) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                setStageFilter(k);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                stageFilter === k ? 'bg-primary text-white' : 'text-muted hover:text-ink'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
        <div className="w-full sm:w-64">
          <ATMInput
            placeholder="Search enquiry code or lead..."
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
        open={effectiveCreateOpen}
        onClose={closeCreate}
        title={editingEnq ? `Edit Enquiry — ${editingEnq.enquiryCode}` : 'Log New Enquiry'}
        size="lg"
      >
        <Formik
          enableReinitialize
          initialValues={{
            fullName: editingEnq?.fullName ?? '',
            email: editingEnq?.email ?? '',
            phone: editingEnq?.phone ?? '',
            country: editingEnq?.country ?? '',
            expeditionId: editingEnq?.expeditionId ?? expeditions[0]?.id ?? '',
            currency: editingEnq?.currency ?? 'INR',
            stage: editingEnq?.stage ?? (0 as EnquiryStage),
            source: editingEnq?.source ?? 'Website',
            estimatedBudget: editingEnq?.estimatedBudget ? String(editingEnq.estimatedBudget) : '',
            notes: editingEnq?.notes ?? '',
          }}
          validationSchema={enquirySchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              const payload = {
                ...values,
                expeditionId: values.expeditionId || null,
                estimatedBudget: values.estimatedBudget ? Number(values.estimatedBudget) : null,
                stage: Number(values.stage) as EnquiryStage,
              };
              if (editingEnq) {
                await updateEnquiry({ id: editingEnq.id, body: payload }).unwrap();
                toast.success('Enquiry details updated.');
              } else {
                await createEnquiry(payload).unwrap();
                toast.success('Enquiry logged & customer profile matched.');
              }
              closeCreate();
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
                <ATMTextField label="Lead Name" name="fullName" requiredMark value={values.fullName} onChange={handleChange} error={errors.fullName} touched={touched.fullName} />
                <ATMTextField label="Email" name="email" type="email" requiredMark value={values.email} onChange={handleChange} error={errors.email} touched={touched.email} />
                <ATMTextField label="Phone" name="phone" value={values.phone} onChange={handleChange} />
                <ATMTextField label="Country" name="country" value={values.country} onChange={handleChange} />
                <ATMSelectField
                  label="Expedition Interest"
                  name="expeditionId"
                  value={values.expeditionId}
                  onChange={handleChange}
                  options={[{ value: '', label: 'General' }, ...expeditions.map((e) => ({ value: e.id, label: e.name }))]}
                />
                <ATMTextField label="Currency" name="currency" value={values.currency} onChange={handleChange} />
                <ATMTextField label="Estimated Budget" name="estimatedBudget" type="number" value={values.estimatedBudget} onChange={handleChange} />
                <ATMSelectField
                  label="Pipeline Stage"
                  name="stage"
                  value={String(values.stage)}
                  onChange={(e) => setFieldValue('stage', Number(e.target.value))}
                  options={Object.entries(ENQUIRY_STAGE_LABELS).map(([k, v]) => ({ value: k, label: v }))}
                />
                <ATMTextField label="Source" name="source" value={values.source} onChange={handleChange} />
              </div>
              <ATMTextarea label="Notes" name="notes" value={values.notes} onChange={handleChange} />
              <div className="flex justify-end gap-2">
                <ATMButton variant="secondary" onClick={closeCreate}>Cancel</ATMButton>
                <ATMButton type="submit" isLoading={isSubmitting}>
                  {editingEnq ? 'Save Changes' : 'Create Enquiry'}
                </ATMButton>
              </div>
            </Form>
          )}
        </Formik>
      </ATMModal>

      <ATMDrawer
        open={Boolean(drawerEnq)}
        onClose={closeDrawer}
        title={`CRM Lead — ${drawerEnq?.enquiryCode ?? ''}`}
        subtitle={drawerEnq?.expeditionName || 'General Expedition Enquiry'}
      >
        {drawerEnq && (
          <div className="space-y-5">
            <div className="p-4 rounded-lg border border-line bg-ivory/70 space-y-2.5 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-ink">{drawerEnq.fullName}</p>
                  <p className="text-muted">Source: {drawerEnq.source || 'Website'} {drawerEnq.country ? `• ${drawerEnq.country}` : ''}</p>
                </div>
                <ATMBadge dot variant={drawerEnq.stage === 6 ? 'success' : 'primary'}>
                  {ENQUIRY_STAGE_LABELS[drawerEnq.stage]}
                </ATMBadge>
              </div>
              <div className="flex flex-wrap gap-3 pt-1">
                <a href={`mailto:${drawerEnq.email}`} className="inline-flex items-center gap-1.5 text-primary hover:underline font-medium">
                  <Mail className="h-3.5 w-3.5" />
                  {drawerEnq.email}
                </a>
                {drawerEnq.phone && (
                  <a href={`tel:${drawerEnq.phone}`} className="inline-flex items-center gap-1.5 text-primary hover:underline font-medium">
                    <Phone className="h-3.5 w-3.5" />
                    {drawerEnq.phone}
                  </a>
                )}
              </div>
              {drawerEnq.notes && (
                <p className="p-2.5 rounded-lg bg-surface border border-line text-ink leading-relaxed">
                  {drawerEnq.notes}
                </p>
              )}
              {drawerEnq.convertedBookingId && (
                <Link
                  to={`/bookings?open=${drawerEnq.convertedBookingId}`}
                  className="inline-flex items-center gap-1.5 font-semibold text-success hover:underline pt-1"
                >
                  View Converted Booking →
                </Link>
              )}
            </div>

            <ATMSelectField
              label="Update Pipeline Stage"
              value={String(drawerEnq.stage)}
              onChange={async (e) => {
                try {
                  const updated = await setStage({ id: drawerEnq.id, stage: Number(e.target.value) as EnquiryStage }).unwrap();
                  setActiveEnq(updated.data);
                  toast.success('Enquiry stage updated.');
                } catch (err) {
                  toast.error(extractApiError(err).message);
                }
              }}
              options={Object.entries(ENQUIRY_STAGE_LABELS).map(([k, v]) => ({ value: k, label: v }))}
            />

            <Formik
              initialValues={{ activityType: 'Call', summary: '' }}
              onSubmit={async (values, { resetForm, setSubmitting }) => {
                if (!values.summary.trim()) return;
                try {
                  await addActivity({ id: drawerEnq.id, ...values }).unwrap();
                  toast.success('Activity logged.');
                  resetForm();
                } catch (err) {
                  toast.error(extractApiError(err).message);
                } finally {
                  setSubmitting(false);
                }
              }}
            >
              {({ values, handleChange, isSubmitting }) => (
                <Form className="space-y-2.5 border-b border-line pb-4">
                  <ATMSelectField
                    label="Log Follow-up Activity"
                    name="activityType"
                    value={values.activityType}
                    onChange={handleChange}
                    options={[
                      { value: 'Call', label: 'Phone Call' },
                      { value: 'WhatsApp', label: 'WhatsApp' },
                      { value: 'Email', label: 'Email' },
                      { value: 'Quotation', label: 'Quotation Sent' },
                    ]}
                  />
                  <ATMTextarea name="summary" rows={2} placeholder="Call notes or quotation reference..." value={values.summary} onChange={handleChange} />
                  <ATMButton type="submit" size="sm" isLoading={isSubmitting}>Add Note</ATMButton>
                </Form>
              )}
            </Formik>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Activity History</p>
              {actLoading || actFetching ? (
                <ListRowsSkeleton rows={3} compact framed={false} />
              ) : (actRes?.data ?? []).length === 0 ? (
                <p className="text-xs text-muted">No follow-ups logged yet.</p>
              ) : (
                (actRes?.data ?? []).map((a) => (
                  <div key={a.id} className="p-3 rounded-xl border border-line bg-ivory/40 text-xs">
                    <span className="font-semibold text-primary">{a.activityType}</span>
                    <p className="text-ink mt-0.5">{a.summary}</p>
                    <p className="text-[11px] text-muted mt-1">{new Date(a.occurredAtUtc).toLocaleString()}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </ATMDrawer>

      <ATMModal open={Boolean(convertEnq)} onClose={() => setConvertEnq(null)} title={`Convert Enquiry ${convertEnq?.enquiryCode ?? ''} to Booking`}>
        {convertEnq && (
          <Formik
            initialValues={{
              departureId: departures[0]?.id ?? '',
              participantCount: 1,
              customUnitPrice: '',
              couponCode: '',
              roomPreference: 'Twin Sharing',
              specialRequirements: '',
            }}
            onSubmit={async (values, { setSubmitting }) => {
              try {
                const res = await convertToBooking({
                  id: convertEnq.id,
                  departureId: values.departureId,
                  participantCount: Number(values.participantCount),
                  roomPreference: values.roomPreference,
                  specialRequirements: values.specialRequirements,
                  couponCode: values.couponCode || undefined,
                  customUnitPrice: values.customUnitPrice ? Number(values.customUnitPrice) : null,
                }).unwrap();
                toast.success(`Booking ${res.data.bookingReference} created with 30-min seat hold.`);
                setConvertEnq(null);
              } catch (err) {
                toast.error(extractApiError(err).message);
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {({ values, handleChange, setFieldValue, isSubmitting }) => (
              <Form className="space-y-4">
                <ATMSelectField
                  label="Departure Batch"
                  name="departureId"
                  requiredMark
                  value={values.departureId}
                  onChange={handleChange}
                  options={departures.map((d) => ({
                    value: d.id,
                    label: `${d.departureName} (${d.availableSeats} seats left)`,
                  }))}
                />
                <div className="grid grid-cols-2 gap-4">
                  <ATMTextField
                    label="Participants"
                    name="participantCount"
                    type="number"
                    value={String(values.participantCount)}
                    onChange={(e) => setFieldValue('participantCount', Number(e.target.value))}
                  />
                  <ATMTextField
                    label="Quoted Price / Person"
                    name="customUnitPrice"
                    type="number"
                    helperText="Leave blank to use expedition/rule pricing"
                    value={values.customUnitPrice}
                    onChange={handleChange}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <ATMTextField label="Coupon Code" name="couponCode" value={values.couponCode} onChange={handleChange} />
                  <ATMTextField label="Room Preference" name="roomPreference" value={values.roomPreference} onChange={handleChange} />
                </div>
                <ATMTextarea label="Special Requirements" name="specialRequirements" value={values.specialRequirements} onChange={handleChange} />
                <div className="flex justify-end gap-2">
                  <ATMButton variant="secondary" onClick={() => setConvertEnq(null)}>Cancel</ATMButton>
                  <ATMButton type="submit" isLoading={isSubmitting}>Convert & Reserve Seats</ATMButton>
                </div>
              </Form>
            )}
          </Formik>
        )}
      </ATMModal>
    </div>
  );
};
