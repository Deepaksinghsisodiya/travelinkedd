import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Formik, Form } from 'formik';
import { Edit2, Globe, Lock, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/PageHeader';
import { ATMButton } from '@/components/atoms/ATMButton';
import { ATMBadge } from '@/components/atoms/ATMBadge';
import { ATMTextField } from '@/components/atoms/ATMTextField';
import { ATMSelectField } from '@/components/atoms/ATMSelectField';
import { ATMCheckbox } from '@/components/atoms/ATMCheckbox';
import { ATMModal } from '@/components/atoms/ATMModal';
import { ListRowsSkeleton } from '@/components/atoms/ATMSkeleton';
import { PaymentMethodsPanel } from '@/components/settings/PaymentMethodsPanel';
import { EmailNotificationsPanel } from '@/components/settings/EmailNotificationsPanel';
import { extractApiError } from '@/utils/apiError';
import { triggerWebsiteRevalidate } from '@/utils/websiteSync';
import { useGetSettingsQuery, useUpsertSettingMutation } from '@/redux/services/cmsOperationsSystemApi';
import type { SystemSettingDto } from '@/types/cmsOperationsSystem';

const SECTIONS = [
  'General',
  'Payment Methods',
  'Email & Notifications',
  'Website',
  'Features',
  'Payments',
  'Social',
  'Business',
  'Financial',
  'Communication',
  'Storage',
  'Security',
];

export const SettingsPage: React.FC = () => {
  const [section, setSection] = useState('General');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SystemSettingDto | null>(null);

  const { data, isLoading, isFetching } = useGetSettingsQuery({ section });
  const [upsertSetting] = useUpsertSettingMutation();

  return (
    <div className="space-y-6">
      <PageHeader
        title="System Settings"
        subtitle="Manage Travelinkedd core company, booking policy, financial, communication, storage, and security settings."
        breadcrumbs={[{ label: 'Governance' }, { label: 'System Settings' }]}
        actions={
          <ATMButton
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            Add / Update Setting
          </ATMButton>
        }
      />

      <div className="saas-card px-4 py-3 flex flex-wrap items-center justify-between gap-3 bg-primary/5 border-primary/20">
        <p className="text-xs text-ink">
          Looking for the guided first-time setup hub for Website UI ON/OFF, Payment Methods, and Email Service?
        </p>
        <div className="flex flex-wrap items-center gap-4 shrink-0">
          <Link
            to="/configuration"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
          >
            Open Setup &amp; Config →
          </Link>
          <Link
            to="/website-builder"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
          >
            <Globe className="h-3.5 w-3.5" />
            Website Studio →
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 bg-surface border border-line rounded-xl p-1.5 w-full sm:w-fit">
        {SECTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSection(s)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
              section === s ? 'bg-primary text-white shadow-2xs' : 'text-muted hover:text-ink'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {section === 'Payment Methods' ? (
        <PaymentMethodsPanel />
      ) : section === 'Email & Notifications' ? (
        <EmailNotificationsPanel />
      ) : (
        <div className="space-y-3">
          {isLoading || isFetching ? (
            <ListRowsSkeleton rows={6} />
          ) : (
            (data?.data ?? []).map((s) => (
              <div
                key={s.id}
                className="saas-card p-4 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-ink font-mono">{s.key}</p>
                    {s.isSecret && (
                      <ATMBadge variant="warning">
                        <Lock className="h-3 w-3 mr-1" />
                        Secret Masked
                      </ATMBadge>
                    )}
                  </div>
                  {s.description && <p className="text-xs text-muted mt-0.5">{s.description}</p>}
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-sm text-primary font-medium max-w-xs truncate">{s.value}</p>
                  <ATMButton
                    variant="ghost"
                    size="sm"
                    title="Edit Setting"
                    onClick={() => {
                      setEditing(s);
                      setModalOpen(true);
                    }}
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </ATMButton>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      <ATMModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Setting — ${editing.key}` : `Save Setting (${section})`}
      >
        <Formik
          enableReinitialize
          initialValues={{
            section: editing?.section ?? section,
            key: editing?.key ?? '',
            value: editing?.isSecret ? '' : editing?.value ?? '',
            isSecret: editing?.isSecret ?? false,
            description: editing?.description ?? '',
          }}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              await upsertSetting(values).unwrap();
              toast.success('System setting updated.');
              if (['General', 'Website', 'Social', 'Features', 'Payments', 'Communication'].includes(values.section)) {
                void triggerWebsiteRevalidate();
              }
              setModalOpen(false);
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
                label="Section"
                name="section"
                value={values.section}
                onChange={handleChange}
                options={SECTIONS.map((s) => ({ value: s, label: s }))}
              />
              <ATMTextField label="Key" name="key" requiredMark disabled={Boolean(editing)} value={values.key} onChange={handleChange} />
              <ATMTextField
                label="Value"
                name="value"
                type={values.isSecret ? 'password' : 'text'}
                requiredMark
                placeholder={editing?.isSecret ? 'Enter new secret value...' : ''}
                value={values.value}
                onChange={handleChange}
              />
              <ATMTextField label="Description" name="description" value={values.description} onChange={handleChange} />
              <ATMCheckbox
                name="isSecret"
                label="Mark as Secret Credential"
                description="API responses will never expose raw secret values."
                checked={values.isSecret}
                onChange={(e) => setFieldValue('isSecret', e.target.checked)}
              />
              <div className="flex justify-end gap-2">
                <ATMButton variant="secondary" onClick={() => setModalOpen(false)}>Cancel</ATMButton>
                <ATMButton type="submit" isLoading={isSubmitting}>Save Setting</ATMButton>
              </div>
            </Form>
          )}
        </Formik>
      </ATMModal>
    </div>
  );
};
