import React, { useMemo, useState } from 'react';
import { Bell, Edit2, Mail, Save, Send } from 'lucide-react';
import { toast } from 'sonner';
import { ATMButton } from '@/components/atoms/ATMButton';
import { ATMBadge } from '@/components/atoms/ATMBadge';
import { ATMSwitch } from '@/components/atoms/ATMSwitch';
import { ATMTextField } from '@/components/atoms/ATMTextField';
import { ATMTextarea } from '@/components/atoms/ATMTextarea';
import { ATMSelectField } from '@/components/atoms/ATMSelectField';
import { ATMModal } from '@/components/atoms/ATMModal';
import { ListRowsSkeleton, SettingsPanelSkeleton, TableSkeleton } from '@/components/atoms/ATMSkeleton';
import { extractApiError } from '@/utils/apiError';
import {
  useGetNotificationHistoryQuery,
  useGetNotificationTemplatesQuery,
  useGetSettingsQuery,
  useSendTestNotificationMutation,
  useUpdateNotificationTemplateMutation,
  useUpsertSettingMutation,
} from '@/redux/services/cmsOperationsSystemApi';
import type { NotificationTemplateDto } from '@/types/cmsOperationsSystem';

const EMAIL_TRIGGERS = [
  { key: 'NotifyOnNewEnquiry', label: 'New Enquiry Alert', description: 'Send customer auto-reply and alert admin on enquiry form submission.' },
  { key: 'NotifyOnBookingRequest', label: 'Booking / Seat Hold Request', description: 'Send provisional seat hold summary and notify booking desk.' },
  { key: 'NotifyOnBookingConfirmed', label: 'Booking Confirmed', description: 'Email official confirmation & dossier when admin confirms booking.' },
  { key: 'NotifyOnPaymentReceived', label: 'Payment Receipt', description: 'Send payment receipt email once a bank transfer/payment is recorded.' },
  { key: 'NotifyOnRefundProcessed', label: 'Refund Confirmation', description: 'Notify customer when a refund request is completed.' },
  { key: 'NotifyOnNewsletterSignup', label: 'Newsletter Welcome Email', description: 'Send welcome message to new newsletter subscribers.' },
];

function parseBool(raw: string | undefined, fallback: boolean): boolean {
  if (!raw) return fallback;
  const v = raw.trim().toLowerCase();
  if (v === 'true' || v === '1') return true;
  if (v === 'false' || v === '0') return false;
  return fallback;
}

export const EmailNotificationsPanel: React.FC = () => {
  const { data: settingsData, isLoading: settingsLoading } = useGetSettingsQuery({});
  const { data: templatesData, isLoading: templatesLoading } = useGetNotificationTemplatesQuery();
  const { data: historyData, isLoading: historyLoading } = useGetNotificationHistoryQuery();
  const [upsertSetting] = useUpsertSettingMutation();
  const [updateTemplate] = useUpdateNotificationTemplateMutation();
  const [sendTest] = useSendTestNotificationMutation();

  const [draft, setDraft] = useState<Record<string, string> | null>(null);
  const [saving, setSaving] = useState(false);

  const [editingTemplate, setEditingTemplate] = useState<NotificationTemplateDto | null>(null);
  const [tplSubject, setTplSubject] = useState('');
  const [tplBody, setTplBody] = useState('');
  const [tplActive, setTplActive] = useState(true);

  const [testTarget, setTestTarget] = useState<NotificationTemplateDto | null>(null);
  const [testEmail, setTestEmail] = useState('info@travelinkedd.com');

  const settingsMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const s of settingsData?.data ?? []) {
      map[s.key] = s.isSecret ? '' : s.value;
    }
    return map;
  }, [settingsData]);

  const hasSmtpPassword = useMemo(
    () => Boolean((settingsData?.data ?? []).find((s) => s.key === 'SmtpPassword' && s.isSecret && s.value)),
    [settingsData]
  );

  const getVal = (key: string, fallback = '') =>
    draft && key in draft ? draft[key] : settingsMap[key] ?? fallback;

  const getBool = (key: string, fallback: boolean) =>
    parseBool(getVal(key, fallback ? 'true' : 'false'), fallback);

  const setKey = (key: string, val: string) =>
    setDraft((prev) => ({ ...(prev ?? {}), [key]: val }));

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      const items = [
        { key: 'EmailSendingEnabled', value: getBool('EmailSendingEnabled', false) ? 'true' : 'false', desc: 'Master email sending switch' },
        { key: 'EmailProvider', value: getVal('EmailProvider', 'SMTP'), desc: 'Email provider driver' },
        { key: 'SmtpHost', value: getVal('SmtpHost', ''), desc: 'SMTP host server' },
        { key: 'SmtpPort', value: getVal('SmtpPort', '587'), desc: 'SMTP port' },
        { key: 'SmtpUseSsl', value: getBool('SmtpUseSsl', true) ? 'true' : 'false', desc: 'SMTP TLS/SSL switch' },
        { key: 'SmtpUsername', value: getVal('SmtpUsername', ''), desc: 'SMTP username / API key user' },
        { key: 'EmailFromName', value: getVal('EmailFromName', 'Travelinkedd Expeditions'), desc: 'From display name' },
        { key: 'EmailFromAddress', value: getVal('EmailFromAddress', 'info@travelinkedd.com'), desc: 'From email address' },
        { key: 'AdminNotificationEmail', value: getVal('AdminNotificationEmail', 'info@travelinkedd.com'), desc: 'Admin recipient for lead & booking alerts' },
        ...EMAIL_TRIGGERS.map((t) => ({
          key: t.key,
          value: getBool(t.key, true) ? 'true' : 'false',
          desc: t.label,
        })),
      ];
      for (const item of items) {
        if (settingsMap[item.key] !== item.value) {
          await upsertSetting({
            section: 'Communication',
            key: item.key,
            value: item.value,
            isSecret: false,
            description: item.desc,
          }).unwrap();
        }
      }
      const typedPass = draft?.SmtpPassword?.trim();
      if (typedPass) {
        await upsertSetting({
          section: 'Communication',
          key: 'SmtpPassword',
          value: typedPass,
          isSecret: true,
          description: 'SMTP password / API token (masked)',
        }).unwrap();
      }
      setDraft(null);
      toast.success('Email & notification settings saved.');
    } catch (err) {
      toast.error(extractApiError(err).message);
    } finally {
      setSaving(false);
    }
  };

  const openEditTemplate = (tpl: NotificationTemplateDto) => {
    setEditingTemplate(tpl);
    setTplSubject(tpl.subject);
    setTplBody(tpl.bodyTemplate);
    setTplActive(tpl.isActive);
  };

  const handleSaveTemplate = async () => {
    if (!editingTemplate) return;
    try {
      await updateTemplate({
        id: editingTemplate.id,
        subject: tplSubject,
        bodyTemplate: tplBody,
        isActive: tplActive,
      }).unwrap();
      toast.success(`Template "${editingTemplate.templateKey}" updated.`);
      setEditingTemplate(null);
    } catch (err) {
      toast.error(extractApiError(err).message);
    }
  };

  const handleToggleTemplate = async (tpl: NotificationTemplateDto, nextActive: boolean) => {
    try {
      await updateTemplate({
        id: tpl.id,
        subject: tpl.subject,
        bodyTemplate: tpl.bodyTemplate,
        isActive: nextActive,
      }).unwrap();
      toast.success(`${tpl.templateKey} turned ${nextActive ? 'ON' : 'OFF'}.`);
    } catch (err) {
      toast.error(extractApiError(err).message);
    }
  };

  const handleSendTest = async () => {
    if (!testTarget || !testEmail.trim()) return;
    try {
      await sendTest({ id: testTarget.id, recipient: testEmail.trim() }).unwrap();
      toast.success(`Test notification queued for ${testEmail.trim()}.`);
      setTestTarget(null);
    } catch (err) {
      toast.error(extractApiError(err).message);
    }
  };

  if (settingsLoading) {
    return <SettingsPanelSkeleton cards={3} />;
  }

  const templates = templatesData?.data ?? [];
  const history = (historyData?.data ?? []).slice(0, 8);

  return (
    <div className="space-y-6">
      <div className="saas-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm sm:text-base font-semibold text-ink">
            Email &amp; Notification Control Center
          </h3>
          <p className="text-xs text-muted">
            Configure SMTP/email provider, toggle event-wise email triggers ON/OFF, edit templates, and dispatch test notifications.
          </p>
        </div>
        <ATMButton isLoading={saving} leftIcon={<Save className="h-4 w-4" />} onClick={handleSaveSettings}>
          Save Email Settings
        </ATMButton>
      </div>

      {/* SMTP / Provider Card */}
      <div className="saas-card p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-primary" />
            <h4 className="text-sm font-semibold text-ink">Email Provider &amp; SMTP Configuration</h4>
          </div>
          <ATMBadge variant={getBool('EmailSendingEnabled', false) ? 'success' : 'warning'}>
            {getBool('EmailSendingEnabled', false) ? 'Sending ON' : 'Paused / Dry-Run'}
          </ATMBadge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <ATMSwitch
            checked={getBool('EmailSendingEnabled', false)}
            onChange={(v) => setKey('EmailSendingEnabled', v ? 'true' : 'false')}
            label="Master Email Sending Switch"
            description="Turn ON after configuring valid SMTP / API credentials below."
          />
          <ATMSwitch
            checked={getBool('SmtpUseSsl', true)}
            onChange={(v) => setKey('SmtpUseSsl', v ? 'true' : 'false')}
            label="Use TLS / SSL Encryption"
            description="Recommended for ports 465 and 587."
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <ATMSelectField
            label="Provider"
            name="EmailProvider"
            value={getVal('EmailProvider', 'SMTP')}
            onChange={(e) => setKey('EmailProvider', e.target.value)}
            options={[
              { value: 'SMTP', label: 'Standard SMTP' },
              { value: 'Resend', label: 'Resend' },
              { value: 'SendGrid', label: 'SendGrid' },
              { value: 'Amazon SES', label: 'Amazon SES' },
            ]}
          />
          <ATMTextField label="SMTP Host" name="SmtpHost" placeholder="smtp.gmail.com" value={getVal('SmtpHost', '')} onChange={(e) => setKey('SmtpHost', e.target.value)} />
          <ATMTextField label="SMTP Port" name="SmtpPort" placeholder="587" value={getVal('SmtpPort', '587')} onChange={(e) => setKey('SmtpPort', e.target.value)} />
          <ATMTextField label="SMTP Username" name="SmtpUsername" value={getVal('SmtpUsername', '')} onChange={(e) => setKey('SmtpUsername', e.target.value)} />
          <ATMTextField
            label="SMTP Password / API Key (Masked)"
            name="SmtpPassword"
            type="password"
            placeholder={hasSmtpPassword ? '•••••••• (Saved — enter to replace)' : 'Enter app password or API key'}
            value={draft?.SmtpPassword ?? ''}
            onChange={(e) => setKey('SmtpPassword', e.target.value)}
          />
          <ATMTextField label="Admin Alert Recipient" name="AdminNotificationEmail" value={getVal('AdminNotificationEmail', 'info@travelinkedd.com')} onChange={(e) => setKey('AdminNotificationEmail', e.target.value)} />
          <ATMTextField label="From Name" name="EmailFromName" value={getVal('EmailFromName', 'Travelinkedd Expeditions')} onChange={(e) => setKey('EmailFromName', e.target.value)} />
          <ATMTextField label="From Email" name="EmailFromAddress" value={getVal('EmailFromAddress', 'info@travelinkedd.com')} onChange={(e) => setKey('EmailFromAddress', e.target.value)} />
        </div>
      </div>

      {/* Event-Wise Triggers */}
      <div className="saas-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-accent" />
          <h4 className="text-sm font-semibold text-ink">Event-Wise Email Triggers (ON / OFF)</h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {EMAIL_TRIGGERS.map((item) => (
            <ATMSwitch
              key={item.key}
              checked={getBool(item.key, true)}
              onChange={(v) => setKey(item.key, v ? 'true' : 'false')}
              label={item.label}
              description={item.description}
              badge={
                <ATMBadge variant={getBool(item.key, true) ? 'success' : 'default'}>
                  {getBool(item.key, true) ? 'ON' : 'OFF'}
                </ATMBadge>
              }
            />
          ))}
        </div>
      </div>

      {/* Notification Templates */}
      <div className="saas-card p-5 space-y-4">
        <h4 className="text-sm font-semibold text-ink">Notification Templates ({templates.length})</h4>
        {templatesLoading ? (
          <ListRowsSkeleton rows={4} compact framed={false} />
        ) : templates.length === 0 ? (
          <p className="text-xs text-muted">No templates loaded yet.</p>
        ) : (
          <div className="space-y-3">
            {templates.map((tpl) => (
              <div
                key={tpl.id}
                className="border border-line rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 bg-ivory/30"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-ink">{tpl.templateKey}</span>
                    <ATMBadge variant={tpl.isActive ? 'success' : 'default'}>
                      {tpl.isActive ? 'Active' : 'Muted'}
                    </ATMBadge>
                  </div>
                  <p className="text-xs text-muted truncate">{tpl.subject}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <ATMButton
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleToggleTemplate(tpl, !tpl.isActive)}
                  >
                    {tpl.isActive ? 'Turn OFF' : 'Turn ON'}
                  </ATMButton>
                  <ATMButton
                    type="button"
                    variant="ghost"
                    size="sm"
                    leftIcon={<Edit2 className="h-3.5 w-3.5" />}
                    onClick={() => openEditTemplate(tpl)}
                  >
                    Edit
                  </ATMButton>
                  <ATMButton
                    type="button"
                    variant="secondary"
                    size="sm"
                    leftIcon={<Send className="h-3.5 w-3.5" />}
                    onClick={() => setTestTarget(tpl)}
                  >
                    Test
                  </ATMButton>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Dispatch History */}
      {historyLoading ? (
        <div className="saas-card p-5 space-y-3">
          <h4 className="text-sm font-semibold text-ink">Recent Dispatch History</h4>
          <TableSkeleton columns={4} rows={4} showFooter={false} />
        </div>
      ) : history.length > 0 && (
        <div className="saas-card p-5 space-y-3">
          <h4 className="text-sm font-semibold text-ink">Recent Dispatch History</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-line text-muted uppercase tracking-wider text-[10px]">
                  <th className="py-2 pr-3">Template</th>
                  <th className="py-2 pr-3">Recipient</th>
                  <th className="py-2 pr-3">Subject</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {history.map((rec) => (
                  <tr key={rec.id}>
                    <td className="py-2.5 pr-3 font-mono text-ink">{rec.templateKey}</td>
                    <td className="py-2.5 pr-3 text-ink">{rec.recipient}</td>
                    <td className="py-2.5 pr-3 text-muted max-w-xs truncate">{rec.subject}</td>
                    <td className="py-2.5">
                      <ATMBadge variant={rec.status === 'Sent' ? 'success' : 'default'}>
                        {rec.status}
                      </ATMBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Template Modal */}
      <ATMModal
        open={Boolean(editingTemplate)}
        onClose={() => setEditingTemplate(null)}
        title={`Edit Template — ${editingTemplate?.templateKey ?? ''}`}
      >
        <div className="space-y-4">
          <ATMSwitch
            checked={tplActive}
            onChange={setTplActive}
            label="Template Active"
            description="When OFF, this template will not dispatch automatically."
          />
          <ATMTextField
            label="Email Subject"
            name="tplSubject"
            value={tplSubject}
            onChange={(e) => setTplSubject(e.target.value)}
          />
          <ATMTextarea
            label="Body Template"
            name="tplBody"
            rows={5}
            value={tplBody}
            onChange={(e) => setTplBody(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <ATMButton variant="secondary" onClick={() => setEditingTemplate(null)}>Cancel</ATMButton>
            <ATMButton onClick={handleSaveTemplate}>Save Template</ATMButton>
          </div>
        </div>
      </ATMModal>

      {/* Send Test Email Modal */}
      <ATMModal
        open={Boolean(testTarget)}
        onClose={() => setTestTarget(null)}
        title={`Send Test Email — ${testTarget?.templateKey ?? ''}`}
      >
        <div className="space-y-4">
          <p className="text-xs text-muted">
            Dispatches a test notification record using your selected template. In local dry-run mode it logs to Dispatch History.
          </p>
          <ATMTextField
            label="Recipient Email"
            name="testEmail"
            type="email"
            value={testEmail}
            onChange={(e) => setTestEmail(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <ATMButton variant="secondary" onClick={() => setTestTarget(null)}>Cancel</ATMButton>
            <ATMButton leftIcon={<Send className="h-3.5 w-3.5" />} onClick={handleSendTest}>
              Send Test
            </ATMButton>
          </div>
        </div>
      </ATMModal>
    </div>
  );
};
