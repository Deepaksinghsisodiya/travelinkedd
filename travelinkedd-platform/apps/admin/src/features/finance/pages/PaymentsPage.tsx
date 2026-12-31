import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Formik, Form } from 'formik';
import type { ColumnDef } from '@tanstack/react-table';
import { Download, Plus } from 'lucide-react';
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
import { KpiCardsSkeleton } from '@/components/atoms/ATMSkeleton';
import { PermissionGuard } from '@/app/guards/RouteGuards';
import { PERMISSIONS } from '@/constants/permissions';
import { useAppSelector } from '@/redux/hooks';
import { extractApiError } from '@/utils/apiError';
import { downloadAuthorizedFile } from '@/utils/fileDownload';
import { manualPaymentSchema } from '@/validations/bookingFinanceSchemas';
import {
  useGetBookingsQuery,
  useGetFinanceSummaryQuery,
  useGetInvoicesQuery,
  useGetPaymentsQuery,
  useRecordManualPaymentMutation,
} from '@/redux/services/bookingFinanceApi';
import { PAYMENT_STATUS_LABELS, type InvoiceDto, type PaymentDto } from '@/types/bookingFinance';

export const PaymentsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState<'payments' | 'invoices'>('payments');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [idemKey, setIdemKey] = useState(() => `manual-${Date.now()}`);
  const accessToken = useAppSelector((s) => s.auth.accessToken);

  const paramBookingId = searchParams.get('bookingId');
  const effectiveModalOpen = modalOpen || Boolean(paramBookingId);

  const { data: payRes, isLoading: payLoading } = useGetPaymentsQuery({});
  const { data: invRes, isLoading: invLoading } = useGetInvoicesQuery({});
  const { data: sumRes, isLoading: sumLoading } = useGetFinanceSummaryQuery();
  const { data: bookingsRes } = useGetBookingsQuery({ page: 1, pageSize: 100 });
  const [recordManual] = useRecordManualPaymentMutation();

  const bookings = bookingsRes?.data ?? [];
  const defaultBooking = bookings.find((b) => b.id === paramBookingId) ?? bookings[0];

  const closeModal = () => {
    setModalOpen(false);
    if (paramBookingId) {
      const next = new URLSearchParams(searchParams);
      next.delete('bookingId');
      setSearchParams(next, { replace: true });
    }
  };

  const filteredPayments = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = payRes?.data ?? [];
    if (!q) return list;
    return list.filter(
      (p) =>
        p.bookingReference.toLowerCase().includes(q) ||
        p.paymentMethod.toLowerCase().includes(q) ||
        p.provider.toLowerCase().includes(q)
    );
  }, [payRes, search]);

  const filteredInvoices = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = invRes?.data ?? [];
    if (!q) return list;
    return list.filter(
      (inv) =>
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.bookingReference.toLowerCase().includes(q)
    );
  }, [invRes, search]);

  const paymentColumns = useMemo<ColumnDef<PaymentDto, unknown>[]>(
    () => [
      {
        header: 'Booking Ref',
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold text-ink">{row.original.bookingReference}</span>
        ),
      },
      {
        header: 'Method / Provider',
        cell: ({ row }) => (
          <span className="text-xs text-ink">
            {row.original.paymentMethod} <span className="text-muted">({row.original.provider})</span>
          </span>
        ),
      },
      {
        header: 'Amount',
        cell: ({ row }) => (
          <span className="font-semibold text-ink tabular-nums">
            {row.original.currency} {row.original.amount.toLocaleString()}
          </span>
        ),
      },
      {
        header: 'Status',
        cell: ({ row }) => (
          <ATMBadge dot variant={row.original.status === 2 ? 'success' : row.original.status === 3 ? 'danger' : 'warning'}>
            {PAYMENT_STATUS_LABELS[row.original.status]}
          </ATMBadge>
        ),
      },
      {
        header: 'Paid At',
        cell: ({ row }) => (
          <span className="text-xs text-muted tabular-nums">
            {row.original.paidAtUtc ? new Date(row.original.paidAtUtc).toLocaleDateString() : '—'}
          </span>
        ),
      },
    ],
    []
  );

  const invoiceColumns = useMemo<ColumnDef<InvoiceDto, unknown>[]>(
    () => [
      {
        header: 'Invoice #',
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold text-primary">{row.original.invoiceNumber}</span>
        ),
      },
      { header: 'Booking Ref', accessorKey: 'bookingReference' },
      {
        header: 'Total',
        cell: ({ row }) => (
          <span className="tabular-nums font-medium">
            {row.original.currency} {row.original.totalAmount.toLocaleString()}
          </span>
        ),
      },
      {
        header: 'Paid',
        cell: ({ row }) => (
          <span className="tabular-nums font-semibold text-success">
            {row.original.currency} {row.original.paidAmount.toLocaleString()}
          </span>
        ),
      },
      {
        header: 'Issued',
        cell: ({ row }) => (
          <span className="text-xs text-muted tabular-nums">
            {new Date(row.original.issuedAtUtc).toLocaleDateString()}
          </span>
        ),
      },
      {
        header: 'PDF',
        cell: ({ row }) => (
          <ATMButton
            size="sm"
            variant="outline"
            leftIcon={<Download className="h-3.5 w-3.5" />}
            onClick={async () => {
              const ok = await downloadAuthorizedFile(
                `/invoices/${row.original.id}/pdf`,
                `${row.original.invoiceNumber}.pdf`,
                accessToken
              );
              if (!ok) toast.error('Unable to download invoice PDF.');
            }}
          >
            PDF
          </ATMButton>
        ),
      },
    ],
    [accessToken]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments & Invoices"
        subtitle="Multi-currency ledger distinguishing booked value, collected revenue, outstanding balances, and PDF invoices."
        breadcrumbs={[{ label: 'Finance & Pricing' }, { label: 'Payments & Invoices' }]}
        actions={
          <PermissionGuard permission={PERMISSIONS.PAYMENTS_RECORD}>
            <ATMButton
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => {
                setIdemKey(`manual-${Date.now()}`);
                setModalOpen(true);
              }}
            >
              Record Bank Transfer / Check
            </ATMButton>
          </PermissionGuard>
        }
      />

      {sumLoading ? (
        <KpiCardsSkeleton count={2} columnsClass="grid sm:grid-cols-2 lg:grid-cols-4" />
      ) : (sumRes?.data ?? []).length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {sumRes!.data.map((s) => {
            const pct =
              s.bookedValue > 0 ? Math.min(100, Math.round((s.collectedRevenue / s.bookedValue) * 100)) : 0;
            return (
              <div key={s.currency} className="saas-card p-5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-primary uppercase">{s.currency} Ledger</p>
                  <ATMBadge variant="primary">{pct}%</ATMBadge>
                </div>
                <p className="text-xl font-display font-semibold text-ink tabular-nums">
                  {s.currency} {s.collectedRevenue.toLocaleString()}
                </p>
                <div className="h-1.5 rounded-full bg-ivory border border-line overflow-hidden">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                </div>
                <p className="text-[11px] text-muted tabular-nums">
                  Booked: {s.bookedValue.toLocaleString()} • Due: {s.outstandingBalance.toLocaleString()} • Refunded: {s.refundedAmount.toLocaleString()}
                </p>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-line bg-surface p-1">
          <button
            type="button"
            onClick={() => setTab('payments')}
            className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors ${
              tab === 'payments' ? 'bg-primary text-white' : 'text-muted hover:text-ink'
            }`}
          >
            Payments Ledger
          </button>
          <button
            type="button"
            onClick={() => setTab('invoices')}
            className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors ${
              tab === 'invoices' ? 'bg-primary text-white' : 'text-muted hover:text-ink'
            }`}
          >
            Invoices
          </button>
        </div>

        <div className="w-full sm:w-64">
          <ATMInput
            placeholder="Filter by ref or invoice #..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {tab === 'payments' ? (
        <DataTable data={filteredPayments} columns={paymentColumns} isLoading={payLoading} />
      ) : (
        <DataTable data={filteredInvoices} columns={invoiceColumns} isLoading={invLoading} />
      )}

      <ATMModal open={effectiveModalOpen} onClose={closeModal} title="Record Verified Payment">
        <Formik
          enableReinitialize
          initialValues={{
            bookingId: defaultBooking?.id ?? '',
            paymentMethod: 'BankTransfer',
            amount: defaultBooking?.balanceDue || 0,
            currency: defaultBooking?.currency ?? 'INR',
            idempotencyKey: idemKey,
            referenceNumber: '',
            notes: '',
          }}
          validationSchema={manualPaymentSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              await recordManual({
                ...values,
                amount: Number(values.amount),
              }).unwrap();
              toast.success('Payment recorded & invoice updated.');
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
                label="Booking"
                name="bookingId"
                requiredMark
                value={values.bookingId}
                onChange={(e) => {
                  handleChange(e);
                  const match = bookings.find((b) => b.id === e.target.value);
                  if (match) {
                    setFieldValue('currency', match.currency);
                    setFieldValue('amount', match.balanceDue || match.totalAmount);
                  }
                }}
                options={bookings.map((b) => ({
                  value: b.id,
                  label: `${b.bookingReference} — ${b.customerName} (Due: ${b.currency} ${b.balanceDue})`,
                }))}
              />
              <div className="grid grid-cols-2 gap-4">
                <ATMSelectField
                  label="Method"
                  name="paymentMethod"
                  value={values.paymentMethod}
                  onChange={handleChange}
                  options={[
                    { value: 'BankTransfer', label: 'Bank Transfer (NEFT/RTGS/Wire)' },
                    { value: 'Check', label: 'Bank Check' },
                  ]}
                />
                <ATMTextField label="Amount" name="amount" type="number" value={String(values.amount)} onChange={(e) => setFieldValue('amount', Number(e.target.value))} error={errors.amount} touched={touched.amount} />
                <ATMTextField label="Currency" name="currency" value={values.currency} onChange={handleChange} />
                <ATMTextField label="UTR / Bank Reference" name="referenceNumber" value={values.referenceNumber} onChange={handleChange} />
              </div>
              <ATMTextarea label="Notes" name="notes" rows={2} value={values.notes} onChange={handleChange} />
              <div className="flex justify-end gap-2">
                <ATMButton variant="secondary" onClick={closeModal}>Cancel</ATMButton>
                <ATMButton type="submit" isLoading={isSubmitting}>Record Payment</ATMButton>
              </div>
            </Form>
          )}
        </Formik>
      </ATMModal>
    </div>
  );
};
