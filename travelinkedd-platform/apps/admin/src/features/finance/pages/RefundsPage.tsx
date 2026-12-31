import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Formik, Form } from 'formik';
import type { ColumnDef } from '@tanstack/react-table';
import { CheckCircle2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/data-display/DataTable';
import { ATMButton } from '@/components/atoms/ATMButton';
import { ATMBadge } from '@/components/atoms/ATMBadge';
import { ATMTextField } from '@/components/atoms/ATMTextField';
import { ATMSelectField } from '@/components/atoms/ATMSelectField';
import { ATMTextarea } from '@/components/atoms/ATMTextarea';
import { ATMModal } from '@/components/atoms/ATMModal';
import { PermissionGuard } from '@/app/guards/RouteGuards';
import { PERMISSIONS } from '@/constants/permissions';
import { extractApiError } from '@/utils/apiError';
import { refundRequestSchema } from '@/validations/bookingFinanceSchemas';
import {
  useApproveRefundMutation,
  useCreateRefundRequestMutation,
  useGetBookingsQuery,
  useGetRefundsQuery,
  useInitiateRefundMutation,
  useReconcileRefundMutation,
} from '@/redux/services/bookingFinanceApi';
import { REFUND_STATUS_LABELS, type RefundRequestDto } from '@/types/bookingFinance';

export const RefundsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [modalOpen, setModalOpen] = useState(false);
  const [idemKey, setIdemKey] = useState(() => `ref-${Date.now()}`);
  const [reconciling, setReconciling] = useState<RefundRequestDto | null>(null);

  const paramBookingId = searchParams.get('bookingId');
  const effectiveModalOpen = modalOpen || Boolean(paramBookingId);

  const { data: refundsRes, isLoading } = useGetRefundsQuery({});
  const { data: bookingsRes } = useGetBookingsQuery({ page: 1, pageSize: 100 });
  const [createRefund] = useCreateRefundRequestMutation();
  const [approveRefund] = useApproveRefundMutation();
  const [initiateRefund] = useInitiateRefundMutation();
  const [reconcileRefund] = useReconcileRefundMutation();

  const paidBookings = (bookingsRes?.data ?? []).filter((b) => b.paidAmount > b.refundedAmount);
  const defaultBooking = paidBookings.find((b) => b.id === paramBookingId) ?? paidBookings[0];

  const closeModal = () => {
    setModalOpen(false);
    if (paramBookingId) {
      const next = new URLSearchParams(searchParams);
      next.delete('bookingId');
      setSearchParams(next, { replace: true });
    }
  };

  const columns = useMemo<ColumnDef<RefundRequestDto, unknown>[]>(
    () => [
      {
        header: 'Booking & Reason',
        cell: ({ row }) => (
          <div>
            <p className="font-semibold text-ink font-mono text-xs">{row.original.bookingReference}</p>
            <p className="text-xs text-muted mt-0.5 max-w-xs truncate">{row.original.reason}</p>
          </div>
        ),
      },
      {
        header: 'Refund / Cancellation Fee',
        cell: ({ row }) => (
          <div className="text-xs tabular-nums">
            <p className="font-semibold text-ink">
              {row.original.currency} {row.original.refundAmount.toLocaleString()}
            </p>
            <p className="text-muted">Fee: {row.original.cancellationCharge.toLocaleString()}</p>
          </div>
        ),
      },
      {
        header: 'Governance Stage',
        cell: ({ row }) => (
          <ATMBadge
            dot
            variant={row.original.status === 4 ? 'success' : row.original.status === 5 ? 'danger' : 'warning'}
          >
            {REFUND_STATUS_LABELS[row.original.status]}
          </ATMBadge>
        ),
      },
      {
        header: 'Actions',
        cell: ({ row }) => (
          <PermissionGuard permission={PERMISSIONS.REFUNDS_APPROVE}>
            <div className="flex gap-1.5">
              {row.original.status === 0 && (
                <ATMButton
                  size="sm"
                  onClick={async () => {
                    try {
                      await approveRefund(row.original.id).unwrap();
                      toast.success('Refund approved.');
                    } catch (err) {
                      toast.error(extractApiError(err).message);
                    }
                  }}
                >
                  Approve
                </ATMButton>
              )}
              {row.original.status === 1 && (
                <ATMButton
                  size="sm"
                  variant="accent"
                  onClick={async () => {
                    try {
                      await initiateRefund(row.original.id).unwrap();
                      toast.success('Refund dispatched to gateway/bank; confirm settlement when received.');
                    } catch (err) {
                      toast.error(extractApiError(err).message);
                    }
                  }}
                >
                  Initiate
                </ATMButton>
              )}
              {row.original.status === 3 && (
                <ATMButton
                  size="sm"
                  variant="primary"
                  leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                  onClick={() => setReconciling(row.original)}
                >
                  Reconcile
                </ATMButton>
              )}
            </div>
          </PermissionGuard>
        ),
      },
    ],
    [approveRefund, initiateRefund]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cancellations & Refunds"
        subtitle="7-step refund governance: Request → Eligibility → Approval → Gateway Initiation → Settlement Reconciliation."
        breadcrumbs={[{ label: 'Finance & Pricing' }, { label: 'Refunds' }]}
        actions={
          <PermissionGuard permission={PERMISSIONS.BOOKINGS_CANCEL}>
            <ATMButton
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => {
                setIdemKey(`ref-${Date.now()}`);
                setModalOpen(true);
              }}
            >
              Request Refund
            </ATMButton>
          </PermissionGuard>
        }
      />

      <DataTable data={refundsRes?.data ?? []} columns={columns} isLoading={isLoading} />

      <ATMModal open={effectiveModalOpen} onClose={closeModal} title="Submit Refund Request">
        <Formik
          enableReinitialize
          initialValues={{
            bookingId: defaultBooking?.id ?? '',
            cancellationCharge: 0,
            requestedRefundAmount: defaultBooking ? defaultBooking.paidAmount - defaultBooking.refundedAmount : 0,
            reason: '',
            idempotencyKey: idemKey,
          }}
          validationSchema={refundRequestSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              await createRefund({
                ...values,
                cancellationCharge: Number(values.cancellationCharge),
                requestedRefundAmount: Number(values.requestedRefundAmount),
              }).unwrap();
              toast.success('Refund request created & eligibility verified.');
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
              <ATMSelectField
                label="Paid Booking"
                name="bookingId"
                requiredMark
                value={values.bookingId}
                onChange={handleChange}
                options={paidBookings.map((b) => ({
                  value: b.id,
                  label: `${b.bookingReference} — Paid ${b.currency} ${b.paidAmount}`,
                }))}
              />
              <div className="grid grid-cols-2 gap-4">
                <ATMTextField label="Cancellation Charge" name="cancellationCharge" type="number" value={String(values.cancellationCharge)} onChange={(e) => setFieldValue('cancellationCharge', Number(e.target.value))} />
                <ATMTextField label="Refund Amount" name="requestedRefundAmount" type="number" value={String(values.requestedRefundAmount)} onChange={(e) => setFieldValue('requestedRefundAmount', Number(e.target.value))} error={errors.requestedRefundAmount} touched={touched.requestedRefundAmount} />
              </div>
              <ATMTextarea label="Cancellation / Refund Reason" name="reason" requiredMark value={values.reason} onChange={handleChange} error={errors.reason} touched={touched.reason} />
              <div className="flex justify-end gap-2">
                <ATMButton variant="secondary" onClick={closeModal}>Cancel</ATMButton>
                <ATMButton type="submit" isLoading={isSubmitting}>Submit Request</ATMButton>
              </div>
            </Form>
          )}
        </Formik>
      </ATMModal>

      <ATMModal open={Boolean(reconciling)} onClose={() => setReconciling(null)} title="Reconcile Gateway / Bank Refund" size="sm">
        {reconciling && (
          <Formik
            initialValues={{ gatewayRefundId: reconciling.gatewayRefundId ?? '' }}
            onSubmit={async (values, { setSubmitting }) => {
              try {
                await reconcileRefund({ id: reconciling.id, gatewayRefundId: values.gatewayRefundId }).unwrap();
                toast.success('Refund reconciled & booking ledger updated.');
                setReconciling(null);
              } catch (err) {
                toast.error(extractApiError(err).message);
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {({ values, handleChange, isSubmitting }) => (
              <Form className="space-y-4">
                <ATMTextField
                  label="Confirmed Gateway / Bank Reference ID"
                  name="gatewayRefundId"
                  requiredMark
                  value={values.gatewayRefundId}
                  onChange={handleChange}
                />
                <div className="flex justify-end gap-2">
                  <ATMButton variant="secondary" onClick={() => setReconciling(null)}>Cancel</ATMButton>
                  <ATMButton type="submit" isLoading={isSubmitting}>Confirm Reconciliation</ATMButton>
                </div>
              </Form>
            )}
          </Formik>
        )}
      </ATMModal>
    </div>
  );
};
