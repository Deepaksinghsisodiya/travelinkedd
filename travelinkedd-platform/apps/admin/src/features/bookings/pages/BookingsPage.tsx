import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Formik, Form } from 'formik';
import type { ColumnDef } from '@tanstack/react-table';
import { CreditCard, Download, Eye, FileCheck2, Plus, RotateCcw, UserPlus } from 'lucide-react';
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
import { useAppSelector } from '@/redux/hooks';
import { extractApiError } from '@/utils/apiError';
import { downloadAuthorizedFile } from '@/utils/fileDownload';
import { createBookingSchema } from '@/validations/bookingFinanceSchemas';
import {
  useAddBookingParticipantMutation,
  useCreateBookingMutation,
  useGetBookingsQuery,
  useGetBookingTimelineQuery,
  useGetCustomersQuery,
  useGetInvoicesQuery,
  useTransitionBookingStatusMutation,
} from '@/redux/services/bookingFinanceApi';
import { useGetDeparturesQuery } from '@/redux/services/catalogApi';
import {
  ALLOWED_BOOKING_TRANSITIONS,
  BOOKING_STATUS_LABELS,
  type BookingDto,
  type BookingStatus,
} from '@/types/bookingFinance';

type DrawerTab = 'lifecycle' | 'participants' | 'invoices' | 'timeline';

export const BookingsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState<BookingDto | null>(null);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('lifecycle');

  const isCreateRoute = searchParams.get('new') === '1';
  const openParamId = searchParams.get('open');
  const effectiveCreateOpen = createOpen || isCreateRoute;

  const { data, isLoading, isFetching } = useGetBookingsQuery({
    page,
    pageSize: 20,
    status: statusFilter !== '' ? (Number(statusFilter) as BookingStatus) : undefined,
    search,
  });

  const activeBooking = useMemo(
    () => selected ?? (openParamId ? (data?.data ?? []).find((b) => b.id === openParamId) ?? null : null),
    [selected, openParamId, data]
  );

  const accessToken = useAppSelector((s) => s.auth.accessToken);
  const { data: depRes } = useGetDeparturesQuery({ page: 1, pageSize: 100 });
  const { data: custRes } = useGetCustomersQuery({ page: 1, pageSize: 100 }, { skip: !effectiveCreateOpen });
  const {
    data: timelineRes,
    isLoading: timelineLoading,
    isFetching: timelineFetching,
  } = useGetBookingTimelineQuery(activeBooking?.id ?? '', { skip: !activeBooking });
  const {
    data: bookingInvoicesRes,
    isLoading: invoicesLoading,
    isFetching: invoicesFetching,
  } = useGetInvoicesQuery(
    { bookingId: activeBooking?.id },
    { skip: !activeBooking }
  );

  const [createBooking] = useCreateBookingMutation();
  const [transitionStatus] = useTransitionBookingStatusMutation();
  const [addParticipant] = useAddBookingParticipantMutation();

  const departures = depRes?.data ?? [];
  const customers = custRes?.data ?? [];

  const closeCreate = () => {
    setCreateOpen(false);
    if (isCreateRoute) {
      const next = new URLSearchParams(searchParams);
      next.delete('new');
      setSearchParams(next, { replace: true });
    }
  };

  const closeDrawer = () => {
    setSelected(null);
    if (openParamId) {
      const next = new URLSearchParams(searchParams);
      next.delete('open');
      setSearchParams(next, { replace: true });
    }
  };

  const columns = useMemo<ColumnDef<BookingDto, unknown>[]>(
    () => [
      {
        header: 'Reference & Traveller',
        cell: ({ row }) => (
          <div>
            <p className="font-semibold text-ink font-mono text-xs">{row.original.bookingReference}</p>
            <p className="text-xs font-medium text-ink mt-0.5">{row.original.customerName}</p>
            <p className="text-[11px] text-muted">{row.original.customerEmail}</p>
          </div>
        ),
      },
      {
        header: 'Expedition & Batch',
        cell: ({ row }) => (
          <div className="text-xs">
            <p className="font-medium text-ink">{row.original.expeditionName}</p>
            <p className="text-muted">
              {row.original.departureName} • <strong className="text-ink">{row.original.participantCount} pax</strong>
            </p>
          </div>
        ),
      },
      {
        header: 'Settlement',
        cell: ({ row }) => {
          const pct =
            row.original.totalAmount > 0
              ? Math.min(100, Math.round((row.original.paidAmount / row.original.totalAmount) * 100))
              : 0;
          return (
            <div className="text-xs min-w-[140px] space-y-1 tabular-nums">
              <div className="flex justify-between">
                <span className="font-semibold text-ink">
                  {row.original.currency} {row.original.totalAmount.toLocaleString()}
                </span>
                <span className="text-muted">{pct}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-ivory border border-line overflow-hidden">
                <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
              </div>
              <p className="text-[11px] text-muted">
                Due: {row.original.balanceDue.toLocaleString()}
              </p>
            </div>
          );
        },
      },
      {
        header: 'Status',
        cell: ({ row }) => (
          <ATMBadge
            dot
            variant={
              row.original.status === 4 || row.original.status === 8
                ? 'success'
                : row.original.status === 10 || row.original.status === 13 || row.original.status === 14
                  ? 'danger'
                  : 'warning'
            }
          >
            {BOOKING_STATUS_LABELS[row.original.status]}
          </ATMBadge>
        ),
      },
      {
        header: 'Actions',
        cell: ({ row }) => (
          <ATMButton
            variant="outline"
            size="sm"
            onClick={() => {
              setSelected(row.original);
              setDrawerTab('lifecycle');
            }}
          >
            <Eye className="h-3.5 w-3.5 mr-1" />
            Manage
          </ATMButton>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bookings"
        subtitle="Manage participant rosters, 30-minute concurrency seat locks, invoices, and the 16-state lifecycle."
        breadcrumbs={[{ label: 'CRM & Bookings' }, { label: 'Bookings' }]}
        actions={
          <PermissionGuard permission={PERMISSIONS.BOOKINGS_CREATE}>
            <ATMButton leftIcon={<Plus className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>
              New Manual Booking
            </ATMButton>
          </PermissionGuard>
        }
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="w-full sm:w-60">
          <ATMSelectField
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { value: '', label: 'All Booking Statuses' },
              ...Object.entries(BOOKING_STATUS_LABELS).map(([k, v]) => ({ value: k, label: v })),
            ]}
          />
        </div>
        <div className="w-full sm:w-72">
          <ATMInput
            placeholder="Search TLK ref or customer..."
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

      <ATMModal open={effectiveCreateOpen} onClose={closeCreate} title="Create Manual Booking" size="lg">
        <Formik
          initialValues={{
            customerPreset: '',
            fullName: '',
            email: '',
            phone: '',
            country: '',
            departureId: departures[0]?.id ?? '',
            participantCount: 1,
            customUnitPrice: '',
            couponCode: '',
            roomPreference: 'Twin Sharing',
            vehiclePreference: '',
            specialRequirements: '',
            internalRemarks: '',
          }}
          validationSchema={createBookingSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              const res = await createBooking({
                fullName: values.fullName,
                email: values.email,
                phone: values.phone,
                country: values.country,
                departureId: values.departureId,
                participantCount: Number(values.participantCount),
                customUnitPrice: values.customUnitPrice ? Number(values.customUnitPrice) : null,
                couponCode: values.couponCode || null,
                roomPreference: values.roomPreference,
                vehiclePreference: values.vehiclePreference,
                specialRequirements: values.specialRequirements,
                internalRemarks: values.internalRemarks,
              }).unwrap();
              toast.success(`Booking ${res.data.bookingReference} created with active seat hold.`);
              closeCreate();
              setSelected(res.data);
            } catch (err) {
              toast.error(extractApiError(err).message);
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ values, errors, touched, handleChange, setFieldValue, isSubmitting }) => {
            const matchedDep = departures.find((d) => d.id === values.departureId);
            return (
              <Form className="space-y-4">
                {customers.length > 0 && (
                  <div className="p-3 rounded-xl bg-ivory/60 border border-line">
                    <ATMSelectField
                      label="Prefill From Existing Customer (Optional)"
                      name="customerPreset"
                      value={values.customerPreset}
                      onChange={(e) => {
                        handleChange(e);
                        const cust = customers.find((c) => c.id === e.target.value);
                        if (cust) {
                          setFieldValue('fullName', cust.fullName);
                          setFieldValue('email', cust.email);
                          setFieldValue('phone', cust.phone || '');
                          setFieldValue('country', cust.country || '');
                        }
                      }}
                      options={[
                        { value: '', label: 'Enter new customer details manually...' },
                        ...customers.map((c) => ({ value: c.id, label: `${c.fullName} (${c.email})` })),
                      ]}
                    />
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-4">
                  <ATMTextField label="Lead Customer Name" name="fullName" requiredMark value={values.fullName} onChange={handleChange} error={errors.fullName} touched={touched.fullName} />
                  <ATMTextField label="Customer Email" name="email" type="email" requiredMark value={values.email} onChange={handleChange} error={errors.email} touched={touched.email} />
                  <ATMTextField label="Phone" name="phone" value={values.phone} onChange={handleChange} />
                  <ATMTextField label="Country" name="country" value={values.country} onChange={handleChange} />
                  <div className="sm:col-span-2 space-y-1.5">
                    <ATMSelectField
                      label="Departure Batch"
                      name="departureId"
                      requiredMark
                      value={values.departureId}
                      onChange={handleChange}
                      options={departures.map((d) => ({
                        value: d.id,
                        label: `${d.expeditionName} — ${d.departureName} (${d.availableSeats} avail)`,
                      }))}
                    />
                    {matchedDep && (
                      <p className="text-[11px] text-primary font-medium">
                        {matchedDep.availableSeats} of {matchedDep.maxCapacity} seats available •{' '}
                        {matchedDep.basePriceOverride
                          ? `${matchedDep.currency} ${matchedDep.basePriceOverride.toLocaleString()} per rider`
                          : 'Uses Expedition Rate / Custom Unit Quote'}
                      </p>
                    )}
                  </div>
                  <ATMTextField label="Participants" name="participantCount" type="number" value={String(values.participantCount)} onChange={(e) => setFieldValue('participantCount', Number(e.target.value))} />
                  <ATMTextField label="Custom Unit Price" name="customUnitPrice" type="number" value={values.customUnitPrice} onChange={handleChange} helperText="Required when expedition is On Request" />
                  <ATMTextField label="Coupon Code" name="couponCode" value={values.couponCode} onChange={handleChange} />
                  <ATMTextField label="Room Preference" name="roomPreference" value={values.roomPreference} onChange={handleChange} />
                  <ATMTextField label="Vehicle Preference" name="vehiclePreference" value={values.vehiclePreference} onChange={handleChange} />
                </div>
                <ATMTextarea label="Special Requirements" name="specialRequirements" rows={2} value={values.specialRequirements} onChange={handleChange} />
                <div className="flex justify-end gap-2">
                  <ATMButton variant="secondary" onClick={closeCreate}>Cancel</ATMButton>
                  <ATMButton type="submit" isLoading={isSubmitting}>Create Booking</ATMButton>
                </div>
              </Form>
            );
          }}
        </Formik>
      </ATMModal>

      <ATMDrawer
        open={Boolean(activeBooking)}
        onClose={closeDrawer}
        title={`Booking — ${activeBooking?.bookingReference ?? ''}`}
        subtitle={activeBooking ? `${activeBooking.customerName} • ${activeBooking.expeditionName}` : undefined}
        size="lg"
      >
        {activeBooking && (
          <div className="space-y-5 text-sm">
            {/* Summary + Settlement Meter */}
            <div className="p-4 rounded-lg border border-line bg-ivory/70 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-ink">{activeBooking.expeditionName}</p>
                  <p className="text-xs text-muted mt-0.5">
                    {activeBooking.departureName} • {activeBooking.customerName} ({activeBooking.customerEmail})
                  </p>
                </div>
                <ATMBadge dot variant="primary">
                  {BOOKING_STATUS_LABELS[activeBooking.status]}
                </ATMBadge>
              </div>
              <div className="h-2 rounded-full bg-surface border border-line overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{
                    width: `${
                      activeBooking.totalAmount > 0
                        ? Math.min(100, Math.round((activeBooking.paidAmount / activeBooking.totalAmount) * 100))
                        : 0
                    }%`,
                  }}
                />
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs tabular-nums">
                <div>
                  <span className="text-muted block">Total Value</span>
                  <strong className="text-ink">
                    {activeBooking.currency} {activeBooking.totalAmount.toLocaleString()}
                  </strong>
                </div>
                <div>
                  <span className="text-muted block">Collected</span>
                  <strong className="text-success">
                    {activeBooking.currency} {activeBooking.paidAmount.toLocaleString()}
                  </strong>
                </div>
                <div>
                  <span className="text-muted block">Balance Due</span>
                  <strong className="text-accent">
                    {activeBooking.currency} {activeBooking.balanceDue.toLocaleString()}
                  </strong>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  to={`/payments?bookingId=${activeBooking.id}`}
                  className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-surface border border-line hover:border-primary text-ink transition-colors"
                >
                  <CreditCard className="h-3.5 w-3.5 text-primary" />
                  Record Payment
                </Link>
                <Link
                  to={`/documents?bookingId=${activeBooking.id}`}
                  className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-surface border border-line hover:border-primary text-ink transition-colors"
                >
                  <FileCheck2 className="h-3.5 w-3.5 text-primary" />
                  Documents
                </Link>
                <Link
                  to={`/refunds?bookingId=${activeBooking.id}`}
                  className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-surface border border-line hover:border-danger text-ink transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-danger" />
                  Refunds
                </Link>
              </div>
            </div>

            {/* Clean Drawer Sub-Tabs */}
            <div className="flex gap-1 bg-ivory border border-line rounded-xl p-1">
              {(
                [
                  { id: 'lifecycle', label: 'Lifecycle' },
                  { id: 'participants', label: `Participants (${activeBooking.participants.length})` },
                  { id: 'invoices', label: `Invoices (${bookingInvoicesRes?.data?.length ?? 0})` },
                  { id: 'timeline', label: 'Timeline' },
                ] as Array<{ id: DrawerTab; label: string }>
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDrawerTab(t.id)}
                  className={`flex-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    drawerTab === t.id ? 'bg-surface text-ink shadow-2xs' : 'text-muted hover:text-ink'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {drawerTab === 'lifecycle' && (
              <div className="space-y-4">
                <PermissionGuard permission={PERMISSIONS.BOOKINGS_UPDATE}>
                  {(() => {
                    const allowedNext = ALLOWED_BOOKING_TRANSITIONS[activeBooking.status] ?? [];
                    if (allowedNext.length === 0) {
                      return (
                        <div className="p-4 rounded-xl border border-line bg-surface text-xs text-muted">
                          Booking is in terminal status <strong className="text-ink">{BOOKING_STATUS_LABELS[activeBooking.status]}</strong>; no further status transitions are permitted.
                        </div>
                      );
                    }
                    return (
                      <Formik
                        enableReinitialize
                        initialValues={{ targetStatus: String(allowedNext[0]), reason: '' }}
                        onSubmit={async (values, { resetForm }) => {
                          try {
                            const res = await transitionStatus({
                              id: activeBooking.id,
                              targetStatus: Number(values.targetStatus) as BookingStatus,
                              reason: values.reason || undefined,
                            }).unwrap();
                            setSelected(res.data);
                            toast.success('Booking status transitioned.');
                            resetForm();
                          } catch (err) {
                            toast.error(extractApiError(err).message);
                          }
                        }}
                      >
                        {({ values, handleChange, isSubmitting }) => (
                          <Form className="space-y-3 p-4 rounded-xl border border-line bg-surface">
                            <ATMSelectField
                              label="Transition Lifecycle Status (Valid Next States)"
                              name="targetStatus"
                              value={values.targetStatus}
                              onChange={handleChange}
                              options={allowedNext.map((s) => ({
                                value: String(s),
                                label: `${BOOKING_STATUS_LABELS[activeBooking.status]} → ${BOOKING_STATUS_LABELS[s]}`,
                              }))}
                            />
                            <ATMInput name="reason" placeholder="Operational reason for transition..." value={values.reason} onChange={handleChange} />
                            <ATMButton type="submit" size="sm" isLoading={isSubmitting}>
                              Apply State Transition
                            </ATMButton>
                          </Form>
                        )}
                      </Formik>
                    );
                  })()}
                </PermissionGuard>
                <div className="p-4 rounded-xl border border-line bg-ivory/40 text-xs space-y-1.5">
                  <p><span className="text-muted">Room Preference:</span> {activeBooking.roomPreference || '—'}</p>
                  <p><span className="text-muted">Special Requirements:</span> {activeBooking.specialRequirements || 'None specified'}</p>
                </div>
              </div>
            )}

            {drawerTab === 'participants' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  {activeBooking.participants.length === 0 ? (
                    <p className="text-xs text-muted">No individual rider/traveller roster added yet.</p>
                  ) : (
                    activeBooking.participants.map((p) => (
                      <div key={p.id} className="p-3 rounded-xl border border-line bg-ivory/40 text-xs">
                        <p className="font-semibold text-ink">{p.fullName}</p>
                        <p className="text-muted mt-0.5">{p.nationality || '—'} • {p.phone || '—'}</p>
                      </div>
                    ))
                  )}
                </div>
                <PermissionGuard permission={PERMISSIONS.BOOKINGS_UPDATE}>
                  <Formik
                    initialValues={{ fullName: '', phone: '', nationality: '' }}
                    onSubmit={async (values, { resetForm }) => {
                      if (!values.fullName.trim()) return;
                      try {
                        const res = await addParticipant({ id: activeBooking.id, ...values }).unwrap();
                        setSelected(res.data);
                        toast.success('Participant added.');
                        resetForm();
                      } catch (err) {
                        toast.error(extractApiError(err).message);
                      }
                    }}
                  >
                    {({ values, handleChange }) => (
                      <Form className="grid grid-cols-2 gap-2.5 p-3 rounded-xl border border-line bg-ivory/40">
                        <ATMInput name="fullName" placeholder="Participant name" value={values.fullName} onChange={handleChange} />
                        <ATMInput name="nationality" placeholder="Nationality" value={values.nationality} onChange={handleChange} />
                        <div className="col-span-2">
                          <ATMButton type="submit" size="sm" variant="secondary" leftIcon={<UserPlus className="h-3.5 w-3.5" />}>
                            Add Participant
                          </ATMButton>
                        </div>
                      </Form>
                    )}
                  </Formik>
                </PermissionGuard>
              </div>
            )}

            {drawerTab === 'invoices' && (
              <div className="space-y-2.5">
                {invoicesLoading || invoicesFetching ? (
                  <ListRowsSkeleton rows={2} compact framed={false} />
                ) : bookingInvoicesRes?.data?.length ? (
                  bookingInvoicesRes.data.map((inv) => (
                    <div key={inv.id} className="flex items-center justify-between gap-2 p-3 rounded-xl border border-line text-xs">
                      <div>
                        <p className="font-semibold text-ink">{inv.invoiceNumber}</p>
                        <p className="text-muted tabular-nums">
                          Paid {inv.currency} {inv.paidAmount.toLocaleString()} / {inv.totalAmount.toLocaleString()}
                        </p>
                      </div>
                      <ATMButton
                        size="sm"
                        variant="outline"
                        leftIcon={<Download className="h-3.5 w-3.5" />}
                        onClick={async () => {
                          const ok = await downloadAuthorizedFile(
                            `/invoices/${inv.id}/pdf`,
                            `${inv.invoiceNumber}.pdf`,
                            accessToken
                          );
                          if (!ok) toast.error('Unable to download invoice PDF.');
                        }}
                      >
                        PDF
                      </ATMButton>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-muted p-4 rounded-xl border border-line bg-ivory/40">
                    Invoices are generated automatically once payment is recorded.
                  </p>
                )}
              </div>
            )}

            {drawerTab === 'timeline' && (
              <div className="space-y-2">
                {timelineLoading || timelineFetching ? (
                  <ListRowsSkeleton rows={3} compact framed={false} />
                ) : (timelineRes?.data ?? []).length === 0 ? (
                  <p className="text-xs text-muted">No status transitions recorded yet.</p>
                ) : (
                  (timelineRes?.data ?? []).map((h) => (
                    <div key={h.id} className="p-3 rounded-xl border border-line bg-ivory/40 text-xs">
                      <p className="font-semibold text-ink">
                        {BOOKING_STATUS_LABELS[h.fromStatus]} → {BOOKING_STATUS_LABELS[h.toStatus]}
                      </p>
                      {h.reason && <p className="text-muted mt-0.5">{h.reason}</p>}
                      <p className="text-[11px] text-muted mt-1">{new Date(h.changedAtUtc).toLocaleString()}</p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </ATMDrawer>
    </div>
  );
};
