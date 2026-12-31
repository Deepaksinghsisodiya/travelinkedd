import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Formik, Form } from 'formik';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import type { ColumnDef } from '@tanstack/react-table';
import { Calendar, ClipboardList, Edit2, History, List, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/data-display/DataTable';
import { ATMButton } from '@/components/atoms/ATMButton';
import { ATMBadge } from '@/components/atoms/ATMBadge';
import { ATMTextField } from '@/components/atoms/ATMTextField';
import { ATMSelectField } from '@/components/atoms/ATMSelectField';
import { ATMTextarea } from '@/components/atoms/ATMTextarea';
import { ATMModal } from '@/components/atoms/ATMModal';
import { ATMDrawer } from '@/components/atoms/ATMDrawer';
import { CalendarSkeleton, ListRowsSkeleton } from '@/components/atoms/ATMSkeleton';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { PermissionGuard } from '@/app/guards/RouteGuards';
import { PERMISSIONS } from '@/constants/permissions';
import { extractApiError } from '@/utils/apiError';
import { triggerWebsiteRevalidate } from '@/utils/websiteSync';
import { departureSchema } from '@/validations/catalogSchemas';
import {
  useCreateDepartureMutation,
  useDeleteDepartureMutation,
  useGetDepartureAvailabilityHistoryQuery,
  useGetDeparturesQuery,
  useGetExpeditionsQuery,
  useUpdateDepartureMutation,
} from '@/redux/services/catalogApi';
import {
  DEPARTURE_STATUS_LABELS,
  type DepartureDto,
  type DepartureStatus,
} from '@/types/catalog';

const toDateInput = (iso?: string | null) => (iso ? iso.slice(0, 10) : '');

export const DeparturesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [view, setView] = useState<'table' | 'calendar'>('table');
  const [page, setPage] = useState(1);
  const [expeditionFilter, setExpeditionFilter] = useState(() => searchParams.get('expeditionId') ?? '');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DepartureDto | null>(null);
  const [deleting, setDeleting] = useState<DepartureDto | null>(null);
  const [historyDep, setHistoryDep] = useState<DepartureDto | null>(null);

  const isCreateRoute = searchParams.get('new') === '1';
  const effectiveModalOpen = modalOpen || isCreateRoute;

  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
    if (isCreateRoute) {
      const next = new URLSearchParams(searchParams);
      next.delete('new');
      setSearchParams(next, { replace: true });
    }
  };

  const { data: depRes, isLoading, isFetching } = useGetDeparturesQuery({
    page,
    pageSize: 50,
    expeditionId: expeditionFilter || undefined,
    status: statusFilter !== '' ? (Number(statusFilter) as DepartureStatus) : undefined,
  });
  const { data: expRes } = useGetExpeditionsQuery({ page: 1, pageSize: 100 });
  const {
    data: historyRes,
    isLoading: historyLoading,
    isFetching: historyFetching,
  } = useGetDepartureAvailabilityHistoryQuery(historyDep?.id ?? '', { skip: !historyDep });

  const [createDep] = useCreateDepartureMutation();
  const [updateDep] = useUpdateDepartureMutation();
  const [deleteDep, { isLoading: isDeleting }] = useDeleteDepartureMutation();

  const departures = useMemo(() => depRes?.data ?? [], [depRes]);
  const expeditions = useMemo(() => expRes?.data ?? [], [expRes]);

  const columns = useMemo<ColumnDef<DepartureDto, unknown>[]>(
    () => [
      {
        header: 'Departure Batch',
        cell: ({ row }) => (
          <div>
            <p className="font-semibold text-ink">{row.original.departureName}</p>
            <p className="text-xs text-muted">{row.original.expeditionName}</p>
          </div>
        ),
      },
      {
        header: 'Schedule (UTC)',
        cell: ({ row }) => (
          <span className="text-xs text-ink tabular-nums">
            {toDateInput(row.original.startDateUtc)} → {toDateInput(row.original.endDateUtc)}
          </span>
        ),
      },
      {
        header: 'Occupancy & Seats',
        cell: ({ row }) => {
          const used = row.original.confirmedSeats + row.original.reservedSeats;
          const pct =
            row.original.maxCapacity > 0
              ? Math.min(100, Math.round((used / row.original.maxCapacity) * 100))
              : 0;
          return (
            <div className="min-w-[145px] space-y-1">
              <div className="flex justify-between text-xs tabular-nums">
                <span className="font-semibold text-ink">{row.original.availableSeats} open</span>
                <span className="text-muted">
                  {used}/{row.original.maxCapacity}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-ivory border border-line overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    row.original.availableSeats === 0 ? 'bg-danger' : 'bg-primary'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="text-[11px] text-muted tabular-nums">
                Confirmed {row.original.confirmedSeats} • Hold {row.original.reservedSeats}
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
              row.original.status === 0
                ? 'primary'
                : row.original.status === 1
                  ? 'warning'
                  : row.original.status === 5
                    ? 'danger'
                    : 'success'
            }
          >
            {DEPARTURE_STATUS_LABELS[row.original.status]}
          </ATMBadge>
        ),
      },
      {
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex items-center gap-1">
            <Link
              to={`/operations?departureId=${row.original.id}`}
              title="Open Operations Manifest"
              className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-line bg-surface hover:border-primary text-xs font-medium text-ink transition-colors"
            >
              <ClipboardList className="h-3.5 w-3.5 text-primary" />
              <span className="hidden xl:inline">Manifest</span>
            </Link>
            <ATMButton variant="ghost" size="sm" title="Capacity History" onClick={() => setHistoryDep(row.original)}>
              <History className="h-3.5 w-3.5" />
            </ATMButton>
            <PermissionGuard permission={PERMISSIONS.DEPARTURES_MANAGE}>
              <ATMButton
                variant="ghost"
                size="sm"
                title="Edit Departure"
                onClick={() => {
                  setEditing(row.original);
                  setModalOpen(true);
                }}
              >
                <Edit2 className="h-3.5 w-3.5" />
              </ATMButton>
              <ATMButton variant="ghost" size="sm" title="Delete Departure" onClick={() => setDeleting(row.original)}>
                <Trash2 className="h-3.5 w-3.5 text-danger" />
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
        title="Departures & Seat Inventory"
        subtitle="Manage scheduled expedition batches with backend-controlled seat capacity and direct manifest dispatch."
        breadcrumbs={[{ label: 'Catalog' }, { label: 'Departures' }]}
        actions={
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl border border-line bg-surface p-1">
              <button
                type="button"
                onClick={() => setView('table')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  view === 'table' ? 'bg-primary text-white' : 'text-muted hover:text-ink'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                List
              </button>
              <button
                type="button"
                onClick={() => setView('calendar')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  view === 'calendar' ? 'bg-primary text-white' : 'text-muted hover:text-ink'
                }`}
              >
                <Calendar className="h-3.5 w-3.5" />
                Calendar
              </button>
            </div>
            <PermissionGuard permission={PERMISSIONS.DEPARTURES_MANAGE}>
              <ATMButton
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={() => {
                  setEditing(null);
                  setModalOpen(true);
                }}
              >
                Schedule Departure
              </ATMButton>
            </PermissionGuard>
          </div>
        }
      />

      <div className="flex flex-wrap gap-3">
        <div className="w-64">
          <ATMSelectField
            value={expeditionFilter}
            onChange={(e) => {
              setExpeditionFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { value: '', label: 'All Expeditions' },
              ...expeditions.map((e) => ({ value: e.id, label: e.name })),
            ]}
          />
        </div>
        <div className="w-48">
          <ATMSelectField
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { value: '', label: 'All Batch Statuses' },
              ...Object.entries(DEPARTURE_STATUS_LABELS).map(([k, v]) => ({ value: k, label: v })),
            ]}
          />
        </div>
      </div>

      {view === 'table' ? (
        <DataTable
          data={departures}
          columns={columns}
          isLoading={isLoading || (isFetching && departures.length === 0)}
          page={depRes?.meta?.page ?? 1}
          totalPages={depRes?.meta?.totalPages ?? 1}
          totalCount={depRes?.meta?.totalCount}
          onPageChange={setPage}
        />
      ) : isLoading ? (
        <CalendarSkeleton />
      ) : (
        <div className="saas-card p-5">
          <p className="text-xs text-muted mb-3">
            Tip: Click any scheduled batch on the calendar to edit capacity or inspect status.
          </p>
          <FullCalendar
            plugins={[dayGridPlugin]}
            initialView="dayGridMonth"
            initialDate="2027-01-01"
            events={departures.map((d) => ({
              id: d.id,
              title: `${d.departureName} (${d.availableSeats}/${d.maxCapacity} seats)`,
              start: toDateInput(d.startDateUtc),
              end: toDateInput(d.endDateUtc),
              backgroundColor: d.availableSeats === 0 ? '#D94B4B' : '#245C45',
              borderColor: '#173D30',
            }))}
            eventClick={(info) => {
              const found = departures.find((d) => d.id === info.event.id);
              if (found) {
                setEditing(found);
                setModalOpen(true);
              }
            }}
            height="auto"
          />
        </div>
      )}

      <ATMModal
        open={effectiveModalOpen}
        onClose={closeModal}
        title={editing ? `Edit Departure — ${editing.departureName}` : 'Schedule New Departure'}
        size="lg"
      >
        <Formik
          enableReinitialize
          initialValues={{
            expeditionId: editing?.expeditionId ?? expeditions[0]?.id ?? '',
            departureName: editing?.departureName ?? '',
            startDateUtc: toDateInput(editing?.startDateUtc),
            endDateUtc: toDateInput(editing?.endDateUtc),
            bookingDeadlineUtc: toDateInput(editing?.bookingDeadlineUtc),
            maxCapacity: editing?.maxCapacity ?? 6,
            minParticipants: editing?.minParticipants ?? 1,
            basePriceOverride: editing?.basePriceOverride ?? (null as number | null),
            currency: editing?.currency ?? 'INR',
            status: editing?.status ?? (0 as DepartureStatus),
            operationalNotes: editing?.operationalNotes ?? '',
          }}
          validationSchema={departureSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              const payload = {
                ...values,
                startDateUtc: `${values.startDateUtc}T00:00:00Z`,
                endDateUtc: `${values.endDateUtc}T23:59:00Z`,
                bookingDeadlineUtc: values.bookingDeadlineUtc ? `${values.bookingDeadlineUtc}T23:59:00Z` : null,
                basePriceOverride: values.basePriceOverride ? Number(values.basePriceOverride) : null,
                status: Number(values.status) as DepartureStatus,
              };
              if (editing) {
                await updateDep({ id: editing.id, body: payload }).unwrap();
                toast.success('Departure updated.');
              } else {
                await createDep(payload).unwrap();
                toast.success('Departure scheduled.');
              }
              void triggerWebsiteRevalidate();
              closeModal();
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
                <ATMSelectField
                  label="Expedition"
                  name="expeditionId"
                  requiredMark
                  disabled={Boolean(editing)}
                  value={values.expeditionId}
                  onChange={handleChange}
                  options={expeditions.map((e) => ({ value: e.id, label: e.name }))}
                />
                <ATMTextField
                  label="Departure Batch Name"
                  name="departureName"
                  requiredMark
                  value={values.departureName}
                  onChange={handleChange}
                  error={errors.departureName}
                  touched={touched.departureName}
                />
                <ATMTextField
                  label="Start Date"
                  name="startDateUtc"
                  type="date"
                  requiredMark
                  value={values.startDateUtc}
                  onChange={handleChange}
                  error={errors.startDateUtc}
                  touched={touched.startDateUtc}
                />
                <ATMTextField
                  label="End Date"
                  name="endDateUtc"
                  type="date"
                  requiredMark
                  value={values.endDateUtc}
                  onChange={handleChange}
                  error={errors.endDateUtc}
                  touched={touched.endDateUtc}
                />
                <ATMTextField
                  label="Booking Deadline"
                  name="bookingDeadlineUtc"
                  type="date"
                  value={values.bookingDeadlineUtc}
                  onChange={handleChange}
                />
                <ATMSelectField
                  label="Status"
                  name="status"
                  value={String(values.status)}
                  onChange={(e) => setFieldValue('status', Number(e.target.value))}
                  options={Object.entries(DEPARTURE_STATUS_LABELS).map(([k, v]) => ({ value: k, label: v }))}
                />
                <ATMTextField
                  label="Max Capacity"
                  name="maxCapacity"
                  type="number"
                  value={String(values.maxCapacity)}
                  onChange={(e) => setFieldValue('maxCapacity', Number(e.target.value))}
                  error={errors.maxCapacity}
                  touched={touched.maxCapacity}
                />
                <ATMTextField
                  label="Min Participants"
                  name="minParticipants"
                  type="number"
                  value={String(values.minParticipants)}
                  onChange={(e) => setFieldValue('minParticipants', Number(e.target.value))}
                  error={errors.minParticipants}
                  touched={touched.minParticipants}
                />
                <ATMTextField
                  label="Price Override (optional)"
                  name="basePriceOverride"
                  type="number"
                  value={values.basePriceOverride ? String(values.basePriceOverride) : ''}
                  onChange={(e) => setFieldValue('basePriceOverride', e.target.value ? Number(e.target.value) : null)}
                />
                <ATMTextField label="Currency" name="currency" value={values.currency} onChange={handleChange} />
              </div>

              <ATMTextarea label="Operational Notes" name="operationalNotes" value={values.operationalNotes} onChange={handleChange} />

              <div className="flex justify-end gap-2">
                <ATMButton variant="secondary" onClick={closeModal}>
                  Cancel
                </ATMButton>
                <ATMButton type="submit" isLoading={isSubmitting}>
                  Save Departure
                </ATMButton>
              </div>
            </Form>
          )}
        </Formik>
      </ATMModal>

      <ATMDrawer
        open={Boolean(historyDep)}
        onClose={() => setHistoryDep(null)}
        title={`Availability History — ${historyDep?.departureName ?? ''}`}
      >
        {historyLoading || historyFetching ? (
          <ListRowsSkeleton rows={4} compact framed={false} />
        ) : (historyRes?.data ?? []).length === 0 ? (
          <p className="text-sm text-muted">No seat reservation or confirmation mutations recorded yet.</p>
        ) : (
          <div className="space-y-3">
            {(historyRes?.data ?? []).map((h) => (
              <div key={h.id} className="p-3 rounded-xl border border-line bg-ivory/40 text-xs">
                <p className="font-medium text-ink">{h.reason}</p>
                <p className="text-muted mt-1">
                  Confirmed: {h.deltaConfirmed >= 0 ? `+${h.deltaConfirmed}` : h.deltaConfirmed} • Reserved:{' '}
                  {h.deltaReserved >= 0 ? `+${h.deltaReserved}` : h.deltaReserved}
                </p>
                <p className="text-[11px] text-muted mt-0.5">{new Date(h.createdAtUtc).toLocaleString()}</p>
              </div>
            ))}
          </div>
        )}
      </ATMDrawer>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete Departure"
        description={`Delete '${deleting?.departureName}'? Departures with confirmed or reserved seats cannot be deleted.`}
        isLoading={isDeleting}
        onConfirm={async () => {
          if (!deleting) return;
          try {
            await deleteDep(deleting.id).unwrap();
            toast.success('Departure deleted.');
            void triggerWebsiteRevalidate();
            setDeleting(null);
          } catch (err) {
            toast.error(extractApiError(err).message);
          }
        }}
      />
    </div>
  );
};
