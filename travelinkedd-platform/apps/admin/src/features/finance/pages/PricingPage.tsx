import React, { useMemo, useState } from 'react';
import { Formik, Form } from 'formik';
import type { ColumnDef } from '@tanstack/react-table';
import { Calculator, Edit2, Plus, Trash2 } from 'lucide-react';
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
import { pricingRuleSchema } from '@/validations/bookingFinanceSchemas';
import {
  useCalculateQuoteMutation,
  useCreatePricingRuleMutation,
  useDeletePricingRuleMutation,
  useGetPricingRulesQuery,
  useUpdatePricingRuleMutation,
} from '@/redux/services/bookingFinanceApi';
import { useGetExpeditionsQuery } from '@/redux/services/catalogApi';
import type { PricingRuleDto, QuoteCalculationResult } from '@/types/bookingFinance';

export const PricingPage: React.FC = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PricingRuleDto | null>(null);
  const [deleting, setDeleting] = useState<PricingRuleDto | null>(null);
  const [quote, setQuote] = useState<QuoteCalculationResult | null>(null);

  const { data: rulesRes, isLoading } = useGetPricingRulesQuery({});
  const { data: expRes } = useGetExpeditionsQuery({ page: 1, pageSize: 100 });
  const [createRule] = useCreatePricingRuleMutation();
  const [updateRule] = useUpdatePricingRuleMutation();
  const [deleteRule, { isLoading: isDeleting }] = useDeletePricingRuleMutation();
  const [calculateQuote, { isLoading: calculating }] = useCalculateQuoteMutation();

  const expeditions = expRes?.data ?? [];

  const columns = useMemo<ColumnDef<PricingRuleDto, unknown>[]>(
    () => [
      {
        header: 'Rule',
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-ink">{row.original.name}</p>
            <p className="text-xs text-muted">{row.original.expeditionName} • {row.original.ruleType}</p>
          </div>
        ),
      },
      {
        header: 'Amount',
        cell: ({ row }) => (
          <span className="font-medium text-ink">
            {row.original.isPercentage ? `${row.original.amount}%` : `${row.original.currency} ${row.original.amount.toLocaleString()}`}
          </span>
        ),
      },
      {
        header: 'Status',
        cell: ({ row }) => <ATMBadge variant={row.original.isActive ? 'success' : 'default'}>{row.original.isActive ? 'Active' : 'Inactive'}</ATMBadge>,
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
        title="Dynamic Pricing Engine"
        subtitle="Configure seasonal adjustments, group tiers, tax percentages, and simulate quotes."
        actions={
          <ATMButton
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            Add Pricing Rule
          </ATMButton>
        }
      />

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <DataTable data={rulesRes?.data ?? []} columns={columns} isLoading={isLoading} />
        </div>

        <div className="bg-surface border border-line rounded-2xl p-5 space-y-4 h-fit">
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold text-ink">Backend Quote Simulator</h3>
          </div>
          <Formik
            enableReinitialize
            initialValues={{
              expeditionId: expeditions[0]?.id ?? '',
              participantCount: 2,
              couponCode: '',
              customUnitPrice: '',
            }}
            onSubmit={async (values) => {
              try {
                const res = await calculateQuote({
                  expeditionId: values.expeditionId,
                  participantCount: Number(values.participantCount),
                  couponCode: values.couponCode || undefined,
                  customUnitPrice: values.customUnitPrice ? Number(values.customUnitPrice) : null,
                }).unwrap();
                setQuote(res.data);
              } catch (err) {
                toast.error(extractApiError(err).message);
              }
            }}
          >
            {({ values, handleChange, setFieldValue }) => (
              <Form className="space-y-3">
                <ATMSelectField
                  label="Expedition"
                  name="expeditionId"
                  value={values.expeditionId}
                  onChange={handleChange}
                  options={expeditions.map((e) => ({ value: e.id, label: e.name }))}
                />
                <div className="grid grid-cols-2 gap-3">
                  <ATMTextField
                    label="Participants"
                    name="participantCount"
                    type="number"
                    value={String(values.participantCount)}
                    onChange={(e) => setFieldValue('participantCount', Number(e.target.value))}
                  />
                  <ATMTextField label="Base Quote Override" name="customUnitPrice" type="number" value={values.customUnitPrice} onChange={handleChange} />
                </div>
                <ATMTextField label="Coupon Code" name="couponCode" value={values.couponCode} onChange={handleChange} />
                <ATMButton type="submit" className="w-full" isLoading={calculating}>
                  Calculate Server Quote
                </ATMButton>
              </Form>
            )}
          </Formik>

          {quote && (
            <div className="p-3.5 rounded-xl bg-ivory/70 border border-line text-xs space-y-1.5">
              <div className="flex justify-between"><span className="text-muted">Unit Price</span><span>{quote.currency} {quote.unitPrice.toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>{quote.currency} {quote.subtotalAmount.toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-muted">Discount</span><span className="text-success">-{quote.currency} {quote.discountAmount.toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-muted">Tax</span><span>{quote.currency} {quote.taxAmount.toLocaleString()}</span></div>
              <div className="flex justify-between font-semibold text-ink border-t border-line pt-1.5">
                <span>Total Quote</span>
                <span>{quote.currency} {quote.totalAmount.toLocaleString()}</span>
              </div>
              {quote.notes && <p className="text-warning pt-1">{quote.notes}</p>}
            </div>
          )}
        </div>
      </div>

      <ATMModal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit Rule — ${editing.name}` : 'Create Pricing Rule'}>
        <Formik
          enableReinitialize
          initialValues={{
            expeditionId: editing?.expeditionId ?? expeditions[0]?.id ?? '',
            ruleType: editing?.ruleType ?? 'Seasonal',
            name: editing?.name ?? '',
            amount: editing?.amount ?? 0,
            isPercentage: editing?.isPercentage ?? true,
            currency: editing?.currency ?? 'INR',
            minGroupSize: editing?.minGroupSize ? String(editing.minGroupSize) : '',
            isActive: editing?.isActive ?? true,
          }}
          validationSchema={pricingRuleSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              const body = {
                ...values,
                amount: Number(values.amount),
                minGroupSize: values.minGroupSize ? Number(values.minGroupSize) : null,
              };
              if (editing) {
                await updateRule({ id: editing.id, body }).unwrap();
                toast.success('Pricing rule updated.');
              } else {
                await createRule(body).unwrap();
                toast.success('Pricing rule added.');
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
              <ATMSelectField
                label="Expedition"
                name="expeditionId"
                value={values.expeditionId}
                onChange={handleChange}
                options={expeditions.map((e) => ({ value: e.id, label: e.name }))}
              />
              <ATMTextField label="Rule Name" name="name" requiredMark value={values.name} onChange={handleChange} error={errors.name} touched={touched.name} />
              <div className="grid grid-cols-2 gap-4">
                <ATMSelectField
                  label="Rule Type"
                  name="ruleType"
                  value={values.ruleType}
                  onChange={handleChange}
                  options={[
                    { value: 'Seasonal', label: 'Seasonal' },
                    { value: 'Group', label: 'Group Discount (-ve) / Tier' },
                    { value: 'Tax', label: 'Tax Slab' },
                  ]}
                />
                <ATMTextField label="Amount / %" name="amount" type="number" value={String(values.amount)} onChange={(e) => setFieldValue('amount', Number(e.target.value))} />
                <ATMTextField label="Currency" name="currency" value={values.currency} onChange={handleChange} />
                <ATMTextField label="Min Group Size" name="minGroupSize" type="number" value={values.minGroupSize} onChange={handleChange} />
              </div>
              <ATMCheckbox name="isPercentage" label="Percentage Rule" checked={values.isPercentage} onChange={(e) => setFieldValue('isPercentage', e.target.checked)} />
              <div className="flex justify-end gap-2">
                <ATMButton variant="secondary" onClick={() => setModalOpen(false)}>Cancel</ATMButton>
                <ATMButton type="submit" isLoading={isSubmitting}>Save Rule</ATMButton>
              </div>
            </Form>
          )}
        </Formik>
      </ATMModal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete Pricing Rule"
        description={`Delete pricing rule '${deleting?.name}'?`}
        isLoading={isDeleting}
        onConfirm={async () => {
          if (!deleting) return;
          try {
            await deleteRule(deleting.id).unwrap();
            toast.success('Pricing rule deleted.');
            setDeleting(null);
          } catch (err) {
            toast.error(extractApiError(err).message);
          }
        }}
      />
    </div>
  );
};
