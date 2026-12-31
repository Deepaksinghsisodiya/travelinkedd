import React, { useMemo, useState } from 'react';
import { Formik, Form } from 'formik';
import type { ColumnDef } from '@tanstack/react-table';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/data-display/DataTable';
import { ATMButton } from '@/components/atoms/ATMButton';
import { ATMBadge } from '@/components/atoms/ATMBadge';
import { ATMTextField } from '@/components/atoms/ATMTextField';
import { ATMSelectField } from '@/components/atoms/ATMSelectField';
import { ATMCheckbox } from '@/components/atoms/ATMCheckbox';
import { ATMModal } from '@/components/atoms/ATMModal';
import { ConfirmDialog } from '@/components/feedback/ConfirmDialog';
import { extractApiError } from '@/utils/apiError';
import { couponSchema } from '@/validations/bookingFinanceSchemas';
import {
  useCreateCouponMutation,
  useDeleteCouponMutation,
  useGetCouponsQuery,
  useUpdateCouponMutation,
} from '@/redux/services/bookingFinanceApi';
import type { CouponDto, DiscountType } from '@/types/bookingFinance';

export const CouponsPage: React.FC = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CouponDto | null>(null);
  const [deleting, setDeleting] = useState<CouponDto | null>(null);
  const { data, isLoading } = useGetCouponsQuery();
  const [createCoupon] = useCreateCouponMutation();
  const [updateCoupon] = useUpdateCouponMutation();
  const [deleteCoupon, { isLoading: isDeleting }] = useDeleteCouponMutation();

  const columns = useMemo<ColumnDef<CouponDto, unknown>[]>(
    () => [
      {
        header: 'Code',
        cell: ({ row }) => <span className="font-mono font-semibold text-primary">{row.original.code}</span>,
      },
      {
        header: 'Discount',
        cell: ({ row }) => (
          <span className="text-sm font-medium text-ink">
            {row.original.discountType === 0
              ? `${row.original.discountValue}%`
              : `${row.original.currency} ${row.original.discountValue.toLocaleString()}`}
          </span>
        ),
      },
      {
        header: 'Redemptions',
        cell: ({ row }) => (
          <span className="text-xs text-muted">
            {row.original.usedCount} / {row.original.totalUsageLimit ?? '∞'}
          </span>
        ),
      },
      {
        header: 'Status',
        cell: ({ row }) => (
          <ATMBadge variant={row.original.isActive ? 'success' : 'default'}>
            {row.original.isActive ? 'Active' : 'Inactive'}
          </ATMBadge>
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
            <ATMButton
              variant="ghost"
              size="sm"
              onClick={() => setDeleting(row.original)}
            >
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
        title="Coupons & Promotions"
        subtitle="Internal promo codes used in Admin manual bookings & custom quotations (public website follows Enquire Now / bank transfer reservations)."
        actions={
          <ATMButton
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            Create Coupon
          </ATMButton>
        }
      />

      <DataTable data={data?.data ?? []} columns={columns} isLoading={isLoading} />

      <ATMModal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit Coupon — ${editing.code}` : 'Create Promotion Coupon'}>
        <Formik
          enableReinitialize
          initialValues={{
            code: editing?.code ?? '',
            discountType: editing?.discountType ?? (0 as DiscountType),
            discountValue: editing?.discountValue ?? 10,
            currency: editing?.currency ?? 'INR',
            minBookingAmount: editing?.minBookingAmount ? String(editing.minBookingAmount) : '',
            maxDiscountAmount: editing?.maxDiscountAmount ? String(editing.maxDiscountAmount) : '',
            totalUsageLimit: editing?.totalUsageLimit ? String(editing.totalUsageLimit) : '',
            perCustomerLimit: editing?.perCustomerLimit ? String(editing.perCustomerLimit) : '',
            isActive: editing?.isActive ?? true,
          }}
          validationSchema={couponSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              const body = {
                code: values.code,
                discountType: Number(values.discountType) as DiscountType,
                discountValue: Number(values.discountValue),
                currency: values.currency,
                minBookingAmount: values.minBookingAmount ? Number(values.minBookingAmount) : null,
                maxDiscountAmount: values.maxDiscountAmount ? Number(values.maxDiscountAmount) : null,
                totalUsageLimit: values.totalUsageLimit ? Number(values.totalUsageLimit) : null,
                perCustomerLimit: values.perCustomerLimit ? Number(values.perCustomerLimit) : null,
                expeditionId: editing?.expeditionId ?? null,
                departureId: editing?.departureId ?? null,
                expiresAtUtc: editing?.expiresAtUtc ?? null,
                isActive: values.isActive,
              };
              if (editing) {
                await updateCoupon({ id: editing.id, body }).unwrap();
                toast.success('Coupon updated.');
              } else {
                await createCoupon(body).unwrap();
                toast.success('Coupon created.');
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
              <div className="grid grid-cols-2 gap-4">
                <ATMTextField label="Code" name="code" requiredMark value={values.code} onChange={handleChange} error={errors.code} touched={touched.code} />
                <ATMSelectField
                  label="Discount Type"
                  name="discountType"
                  value={String(values.discountType)}
                  onChange={(e) => setFieldValue('discountType', Number(e.target.value))}
                  options={[
                    { value: '0', label: 'Percentage (%)' },
                    { value: '1', label: 'Fixed Amount' },
                  ]}
                />
                <ATMTextField label="Discount Value" name="discountValue" type="number" value={String(values.discountValue)} onChange={(e) => setFieldValue('discountValue', Number(e.target.value))} />
                <ATMTextField label="Currency" name="currency" value={values.currency} onChange={handleChange} />
                <ATMTextField label="Min Booking Amount" name="minBookingAmount" type="number" value={values.minBookingAmount} onChange={handleChange} />
                <ATMTextField label="Max Discount Cap" name="maxDiscountAmount" type="number" value={values.maxDiscountAmount} onChange={handleChange} />
                <ATMTextField label="Total Usage Limit" name="totalUsageLimit" type="number" value={values.totalUsageLimit} onChange={handleChange} />
                <ATMTextField label="Per Customer Limit" name="perCustomerLimit" type="number" value={values.perCustomerLimit} onChange={handleChange} />
              </div>
              <ATMCheckbox name="isActive" label="Coupon Active" checked={values.isActive} onChange={(e) => setFieldValue('isActive', e.target.checked)} />
              <div className="flex justify-end gap-2">
                <ATMButton variant="secondary" onClick={() => setModalOpen(false)}>Cancel</ATMButton>
                <ATMButton type="submit" isLoading={isSubmitting}>Save Coupon</ATMButton>
              </div>
            </Form>
          )}
        </Formik>
      </ATMModal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete Coupon"
        description={`Delete promotion coupon '${deleting?.code}'?`}
        isLoading={isDeleting}
        onConfirm={async () => {
          if (!deleting) return;
          try {
            await deleteCoupon(deleting.id).unwrap();
            toast.success('Coupon deleted.');
            setDeleting(null);
          } catch (err) {
            toast.error(extractApiError(err).message);
          }
        }}
      />
    </div>
  );
};
