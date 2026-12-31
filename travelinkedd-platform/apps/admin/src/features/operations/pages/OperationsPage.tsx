import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Formik, Form } from 'formik';
import { CheckSquare, ClipboardList, Square, Truck, Users } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/PageHeader';
import { ATMButton } from '@/components/atoms/ATMButton';
import { ATMBadge } from '@/components/atoms/ATMBadge';
import { ATMInput } from '@/components/atoms/ATMInput';
import { ATMSelectField } from '@/components/atoms/ATMSelectField';
import { ATMSkeleton, ListRowsSkeleton } from '@/components/atoms/ATMSkeleton';
import { extractApiError } from '@/utils/apiError';
import { useGetDeparturesQuery } from '@/redux/services/catalogApi';
import {
  useAddChecklistItemMutation,
  useAssignToDepartureMutation,
  useGetDepartureManifestQuery,
  useGetTeamQuery,
  useToggleChecklistItemMutation,
} from '@/redux/services/cmsOperationsSystemApi';
import { BOOKING_STATUS_LABELS, type BookingStatus } from '@/types/bookingFinance';

export const OperationsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { data: depRes, isLoading: depLoading } = useGetDeparturesQuery({ page: 1, pageSize: 100 });
  const { data: teamRes } = useGetTeamQuery();
  const departures = depRes?.data ?? [];
  const team = teamRes?.data ?? [];

  const [selectedDepId, setSelectedDepId] = useState<string>('');
  const activeDepId = selectedDepId || searchParams.get('departureId') || departures[0]?.id || '';

  const {
    data: manifestRes,
    isLoading: manifestLoading,
    isFetching: manifestFetching,
  } = useGetDepartureManifestQuery(activeDepId, { skip: !activeDepId });
  const [assignLeader] = useAssignToDepartureMutation();
  const [addChecklist] = useAddChecklistItemMutation();
  const [toggleChecklist] = useToggleChecklistItemMutation();

  const manifest = manifestRes?.data;
  const totalSeatsManifested = (manifest?.bookings ?? []).reduce((acc, b) => acc + b.seats, 0);
  const completedChecks = (manifest?.checklists ?? []).filter((c) => c.isCompleted).length;
  const totalChecks = manifest?.checklists.length ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Expedition Operations"
        subtitle="Departure participant manifests, marshal & vehicle dispatch, and pre-departure readiness checklists."
        breadcrumbs={[{ label: 'Operations & Content' }, { label: 'Operations' }]}
      />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="w-full max-w-md">
          {depLoading ? (
            <div className="space-y-1.5">
              <ATMSkeleton className="h-3 w-36 rounded" />
              <ATMSkeleton className="h-10 w-full rounded-lg" />
            </div>
          ) : (
            <ATMSelectField
              label="Active Departure Batch"
              value={activeDepId}
              onChange={(e) => setSelectedDepId(e.target.value)}
              options={departures.map((d) => ({
                value: d.id,
                label: `${d.departureName} (${d.startDateUtc.slice(0, 10)})`,
              }))}
            />
          )}
        </div>

        {depLoading || (activeDepId && (manifestLoading || manifestFetching)) ? (
          <div className="flex flex-wrap gap-3" aria-hidden="true">
            {Array.from({ length: 3 }).map((_, i) => (
              <ATMSkeleton key={i} className="h-10 w-32 rounded-xl" />
            ))}
          </div>
        ) : (
          manifest && (
            <div className="flex flex-wrap gap-3">
              <div className="saas-card px-4 py-2.5 flex items-center gap-2 text-xs">
                <Users className="h-4 w-4 text-primary" />
                <span className="text-muted">Roster:</span>
                <strong className="text-ink tabular-nums">{totalSeatsManifested} seats</strong>
              </div>
              <div className="saas-card px-4 py-2.5 flex items-center gap-2 text-xs">
                <Truck className="h-4 w-4 text-accent" />
                <span className="text-muted">Crew:</span>
                <strong className="text-ink tabular-nums">{manifest.assignments.length} assigned</strong>
              </div>
              <div className="saas-card px-4 py-2.5 flex items-center gap-2 text-xs">
                <ClipboardList className="h-4 w-4 text-success" />
                <span className="text-muted">Checklist:</span>
                <strong className="text-ink tabular-nums">
                  {completedChecks}/{totalChecks}
                </strong>
              </div>
            </div>
          )
        )}
      </div>

      {(depLoading || (activeDepId && (manifestLoading || manifestFetching))) && (
        <div className="grid lg:grid-cols-2 gap-6" aria-hidden="true">
          <div className="saas-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <ATMSkeleton className="h-4 w-48 rounded" />
              <ATMSkeleton className="h-3.5 w-20 rounded" />
            </div>
            <ListRowsSkeleton rows={5} framed={false} />
          </div>
          <div className="space-y-6">
            <div className="saas-card p-5 space-y-4">
              <ATMSkeleton className="h-4 w-56 rounded" />
              <ListRowsSkeleton rows={3} compact framed={false} />
              <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-line">
                <ATMSkeleton className="h-10 w-full rounded-lg" />
                <ATMSkeleton className="h-10 w-full rounded-lg" />
                <ATMSkeleton className="h-10 w-full rounded-lg" />
                <ATMSkeleton className="h-10 w-full rounded-lg" />
              </div>
            </div>
            <div className="saas-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <ATMSkeleton className="h-4 w-52 rounded" />
                <ATMSkeleton className="h-4 w-10 rounded" />
              </div>
              <ListRowsSkeleton rows={4} compact framed={false} />
            </div>
          </div>
        </div>
      )}

      {!depLoading && !manifestLoading && !manifestFetching && manifest && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="saas-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-semibold text-ink">
                  Participant Manifest ({manifest.bookings.length} Bookings)
                </h3>
              </div>
              <Link to="/bookings" className="text-xs font-medium text-primary hover:underline">
                Bookings →
              </Link>
            </div>
            {manifest.bookings.length === 0 ? (
              <p className="text-xs text-muted py-6 text-center">No active bookings yet for this departure.</p>
            ) : (
              <div className="space-y-2.5">
                {manifest.bookings.map((b) => (
                  <div
                    key={b.bookingReference}
                    className="p-3.5 rounded-xl border border-line bg-ivory/40 flex justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-ink">
                        <span className="font-mono">{b.bookingReference}</span> • {b.customerName}
                      </p>
                      <p className="text-muted mt-0.5">
                        {b.customerEmail} • <strong className="text-ink">{b.seats} seat(s)</strong>
                      </p>
                      {b.specialRequirements && (
                        <p className="text-accent mt-1 font-medium">Note: {b.specialRequirements}</p>
                      )}
                    </div>
                    <ATMBadge dot variant="primary">
                      {BOOKING_STATUS_LABELS[b.bookingStatus as BookingStatus]}
                    </ATMBadge>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="saas-card p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-semibold text-ink">Staff, Vehicle &amp; Supplier Assignments</h3>
              </div>

              <div className="space-y-2">
                {manifest.assignments.length === 0 ? (
                  <p className="text-xs text-muted">No crew assigned yet to this batch.</p>
                ) : (
                  manifest.assignments.map((a) => (
                    <div key={a.id} className="p-3 rounded-xl border border-line bg-ivory/40 text-xs">
                      <p className="font-semibold text-ink">
                        {a.employeeName} — <span className="text-primary">{a.roleOnExpedition}</span>
                      </p>
                      <p className="text-muted mt-0.5">
                        Vehicle: {a.vehicleInfo || '—'} • Stay: {a.accommodationInfo || '—'}
                      </p>
                    </div>
                  ))
                )}
              </div>

              <Formik
                enableReinitialize
                initialValues={{
                  employeeId: team[0]?.id ?? '',
                  roleOnExpedition: 'Lead Marshal',
                  vehicleInfo: '',
                  accommodationInfo: '',
                }}
                onSubmit={async (values, { resetForm }) => {
                  if (!values.employeeId) return;
                  try {
                    await assignLeader({ departureId: activeDepId, ...values }).unwrap();
                    toast.success('Operational assignment saved.');
                    resetForm();
                  } catch (err) {
                    toast.error(extractApiError(err).message);
                  }
                }}
              >
                {({ values, handleChange }) => (
                  <Form className="grid grid-cols-2 gap-2.5 pt-3 border-t border-line">
                    <ATMSelectField
                      name="employeeId"
                      value={values.employeeId}
                      onChange={handleChange}
                      options={team.map((m) => ({ value: m.id, label: m.fullName }))}
                    />
                    <ATMInput name="roleOnExpedition" placeholder="Role (e.g. Mechanic)" value={values.roleOnExpedition} onChange={handleChange} />
                    <ATMInput name="vehicleInfo" placeholder="Backup 4x4 / Bike fleet" value={values.vehicleInfo} onChange={handleChange} />
                    <ATMInput name="accommodationInfo" placeholder="Camp / Hotel info" value={values.accommodationInfo} onChange={handleChange} />
                    <div className="col-span-2">
                      <ATMButton type="submit" size="sm">Assign to Departure</ATMButton>
                    </div>
                  </Form>
                )}
              </Formik>
            </div>

            <div className="saas-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-ink">Pre-Departure Readiness Checklist</h3>
                <span className="text-xs font-semibold text-primary tabular-nums">
                  {totalChecks > 0 ? Math.round((completedChecks / totalChecks) * 100) : 0}%
                </span>
              </div>
              <div className="space-y-2">
                {manifest.checklists.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={async () => {
                      try {
                        await toggleChecklist(c.id).unwrap();
                      } catch (err) {
                        toast.error(extractApiError(err).message);
                      }
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl border border-line hover:border-primary text-left text-xs transition-colors"
                  >
                    <span className="flex items-center gap-2 font-medium text-ink">
                      {c.isCompleted ? (
                        <CheckSquare className="h-4 w-4 text-success shrink-0" />
                      ) : (
                        <Square className="h-4 w-4 text-muted shrink-0" />
                      )}
                      <span className={c.isCompleted ? 'line-through text-muted' : ''}>{c.title}</span>
                    </span>
                    <ATMBadge>{c.category}</ATMBadge>
                  </button>
                ))}
              </div>
              <Formik
                initialValues={{ title: '', category: 'Permits' }}
                onSubmit={async (values, { resetForm }) => {
                  if (!values.title.trim()) return;
                  try {
                    await addChecklist({ departureId: activeDepId, ...values }).unwrap();
                    toast.success('Checklist item added.');
                    resetForm();
                  } catch (err) {
                    toast.error(extractApiError(err).message);
                  }
                }}
              >
                {({ values, handleChange }) => (
                  <Form className="flex gap-2">
                    <ATMInput name="title" placeholder="e.g. Verify Inner Line Permits" value={values.title} onChange={handleChange} />
                    <ATMButton type="submit" size="sm">Add</ATMButton>
                  </Form>
                )}
              </Formik>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
