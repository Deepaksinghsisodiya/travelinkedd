import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  CreditCard,
  ExternalLink,
  Globe,
  LayoutGrid,
  Mail,
  RefreshCw,
  Save,
  SlidersHorizontal,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/PageHeader';
import { ATMButton } from '@/components/atoms/ATMButton';
import { ATMBadge } from '@/components/atoms/ATMBadge';
import { ATMSwitch } from '@/components/atoms/ATMSwitch';
import { ATMTextField } from '@/components/atoms/ATMTextField';
import { ATMTextarea } from '@/components/atoms/ATMTextarea';
import { ATMSkeleton } from '@/components/atoms/ATMSkeleton';
import { WebsiteTogglesTab } from '@/components/cms/WebsiteTogglesTab';
import { PaymentMethodsPanel } from '@/components/settings/PaymentMethodsPanel';
import { EmailNotificationsPanel } from '@/components/settings/EmailNotificationsPanel';
import { extractApiError } from '@/utils/apiError';
import { getPublicWebsiteUrl, triggerWebsiteRevalidate } from '@/utils/websiteSync';
import { useGetSettingsQuery, useUpsertSettingMutation } from '@/redux/services/cmsOperationsSystemApi';

type ConfigTab = 'overview' | 'brand' | 'ui' | 'payments' | 'email';

const VALID_TABS = new Set<ConfigTab>(['overview', 'brand', 'ui', 'payments', 'email']);

function parseBool(raw: string | undefined, fallback: boolean): boolean {
  if (!raw) return fallback;
  const v = raw.trim().toLowerCase();
  if (v === 'true' || v === '1') return true;
  if (v === 'false' || v === '0') return false;
  return fallback;
}

const BRAND_FIELDS: Array<{ key: string; section: string; label: string; isTextarea?: boolean }> = [
  { key: 'BrandName', section: 'General', label: 'Brand Name' },
  { key: 'CompanyLegalName', section: 'General', label: 'Registered Legal Name' },
  { key: 'GstNumber', section: 'General', label: 'GST Number' },
  { key: 'PartnerBadge', section: 'General', label: 'Official Partner Badge' },
  { key: 'ContactPhone', section: 'General', label: 'Primary Phone' },
  { key: 'WhatsappIndia', section: 'General', label: 'WhatsApp (India)' },
  { key: 'WhatsappUS', section: 'General', label: 'WhatsApp (International / US)' },
  { key: 'ContactEmail', section: 'General', label: 'Primary Email' },
  { key: 'SupportEmail', section: 'General', label: 'Support Email' },
  { key: 'AnnouncementBanner', section: 'Website', label: 'Top Announcement Bar Text' },
  { key: 'OfficeAddress', section: 'General', label: 'Registered Office Address', isTextarea: true },
];

export const PlatformConfigPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const paramTab = searchParams.get('tab') as ConfigTab | null;
  const activeTab: ConfigTab = paramTab && VALID_TABS.has(paramTab) ? paramTab : 'overview';

  const setActiveTab = (tab: ConfigTab) => {
    setSearchParams(tab === 'overview' ? {} : { tab });
  };

  const { data: settingsRes, isLoading } = useGetSettingsQuery({});
  const [upsertSetting] = useUpsertSettingMutation();

  const [syncing, setSyncing] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [brandDraft, setBrandDraft] = useState<Record<string, string> | null>(null);
  const [savingBrand, setSavingBrand] = useState(false);

  const settingsMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const s of settingsRes?.data ?? []) {
      if (!s.isSecret) map[s.key] = s.value;
    }
    return map;
  }, [settingsRes]);

  const handleSyncWebsite = async () => {
    setSyncing(true);
    const ok = await triggerWebsiteRevalidate();
    setSyncing(false);
    if (ok) toast.success('Live website synced with latest configuration.');
    else toast.info('Saved in DB. Website will refresh automatically when reachable.');
  };

  const quickToggle = async (section: string, key: string, nextValue: boolean, desc: string) => {
    setBusyKey(key);
    try {
      await upsertSetting({
        section,
        key,
        value: nextValue ? 'true' : 'false',
        isSecret: false,
        description: desc,
      }).unwrap();
      await triggerWebsiteRevalidate();
      toast.success(`${desc} turned ${nextValue ? 'ON' : 'OFF'}.`);
    } catch (err) {
      toast.error(extractApiError(err).message);
    } finally {
      setBusyKey(null);
    }
  };

  const saveBrandSetup = async () => {
    if (!brandDraft) {
      toast.info('No changes to save.');
      return;
    }
    setSavingBrand(true);
    try {
      for (const field of BRAND_FIELDS) {
        if (field.key in brandDraft && brandDraft[field.key] !== settingsMap[field.key]) {
          await upsertSetting({
            section: field.section,
            key: field.key,
            value: brandDraft[field.key],
            isSecret: false,
            description: `Setup & Config: ${field.key}`,
          }).unwrap();
        }
      }
      setBrandDraft(null);
      await triggerWebsiteRevalidate();
      toast.success('Brand & contact setup saved live.');
    } catch (err) {
      toast.error(extractApiError(err).message);
    } finally {
      setSavingBrand(false);
    }
  };

  const brandReady = Boolean(
    settingsMap.BrandName?.trim() && settingsMap.ContactPhone?.trim() && settingsMap.ContactEmail?.trim()
  );
  const maintenanceOn = parseBool(settingsMap.MaintenanceMode, false);
  const onlineBookingOn = parseBool(settingsMap.AllowOnlineBooking, true);
  const showPricesOn = parseBool(settingsMap.ShowPricesPublicly, true);
  const emailSendingOn = parseBool(settingsMap.EmailSendingEnabled, false);
  const emailReady = emailSendingOn && Boolean(settingsMap.SmtpHost?.trim());

  const activePaymentModes = [
    parseBool(settingsMap.PaymentBankTransferEnabled, true) ? 'Bank Transfer' : null,
    parseBool(settingsMap.PaymentChequeEnabled, true) ? 'Cheque / DD' : null,
    parseBool(settingsMap.PaymentUpiEnabled, false) ? 'UPI / QR' : null,
    parseBool(settingsMap.PaymentRazorpayEnabled, false) ? 'Razorpay' : null,
    parseBool(settingsMap.PaymentStripeEnabled, false) ? 'Stripe' : null,
  ].filter(Boolean) as string[];
  const paymentsReady = activePaymentModes.length > 0;

  const readinessItems = [
    { label: 'Brand & Contact', done: brandReady },
    { label: 'Website Live', done: !maintenanceOn },
    { label: 'Payment Methods', done: paymentsReady },
    { label: 'Booking Flow', done: onlineBookingOn },
    { label: 'Email Service', done: emailReady },
  ];
  const readyCount = readinessItems.filter((i) => i.done).length;
  const readyPct = Math.round((readyCount / readinessItems.length) * 100);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <ATMSkeleton className="h-14 w-72" />
        <ATMSkeleton className="h-32 w-full" />
        <ATMSkeleton className="h-72 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Setup & Configuration"
        subtitle="Single control center to configure first-time setup and toggle Website UI sections, Payment Methods, Booking Rules, and Email Service ON/OFF anytime."
        breadcrumbs={[{ label: 'Setup & Configuration' }]}
        actions={
          <div className="flex flex-wrap gap-2">
            <ATMButton
              variant="outline"
              leftIcon={<RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />}
              onClick={handleSyncWebsite}
            >
              Sync Live Website
            </ATMButton>
            <a
              href={getPublicWebsiteUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-deep transition-colors"
            >
              <span>Preview Live Site</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        }
      />

      {/* Setup Readiness Meter */}
      <div className="saas-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
              First-Time Setup Readiness
            </p>
            <h2 className="text-base sm:text-lg font-semibold text-ink mt-0.5">
              {readyCount} / {readinessItems.length} Core Modules Active ({readyPct}%)
            </h2>
          </div>
          <ATMBadge variant={readyCount === readinessItems.length ? 'success' : 'warning'}>
            {readyCount === readinessItems.length ? 'Fully Configured' : 'Needs Review'}
          </ATMBadge>
        </div>

        <div className="h-2.5 w-full bg-[#EAE3D6] rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${readyPct}%` }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="h-full bg-gradient-to-r from-[#174233] via-[#BE5224] to-[#D6A24C] rounded-full"
          />
        </div>

        <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
          {readinessItems.map((item) => (
            <span
              key={item.label}
              className={`inline-flex items-center gap-1.5 font-medium ${
                item.done ? 'text-success' : 'text-muted'
              }`}
            >
              {item.done ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <Circle className="h-3.5 w-3.5 shrink-0" />
              )}
              {item.label}
            </span>
          ))}
        </div>
      </div>

      {/* Animated 5-Tab Switcher */}
      <div className="flex flex-wrap gap-1 bg-surface border border-line rounded-lg p-1 w-full sm:w-fit">
        {[
          { id: 'overview' as ConfigTab, label: 'Overview & Quick Switches', icon: LayoutGrid },
          { id: 'brand' as ConfigTab, label: 'Brand & Contact', icon: Globe },
          { id: 'ui' as ConfigTab, label: 'Website UI (ON/OFF)', icon: SlidersHorizontal },
          { id: 'payments' as ConfigTab, label: 'Payment Methods', icon: CreditCard },
          { id: 'email' as ConfigTab, label: 'Email Service', icon: Mail },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                active ? 'text-white' : 'text-muted hover:text-ink hover:bg-ivory'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="platform-config-tab-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-md bg-primary"
                />
              )}
              <Icon className="relative z-10 h-3.5 w-3.5" />
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW & QUICK MASTER SWITCHES */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="saas-card p-5 space-y-4">
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-ink">
                Instant Master Switches
              </h3>
              <p className="text-xs text-muted">
                Toggle core platform services ON or OFF immediately—changes save to the backend and sync the live website automatically.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <ATMSwitch
                checked={maintenanceOn}
                disabled={busyKey === 'MaintenanceMode'}
                danger
                onChange={(v) =>
                  quickToggle('Features', 'MaintenanceMode', v, 'Maintenance Mode')
                }
                label="Maintenance Mode"
                description="When ON, visitors see the branded maintenance screen with Phone / WhatsApp contact."
                badge={
                  <ATMBadge variant={maintenanceOn ? 'danger' : 'success'}>
                    {maintenanceOn ? 'MAINTENANCE' : 'SITE LIVE'}
                  </ATMBadge>
                }
              />
              <ATMSwitch
                checked={onlineBookingOn}
                disabled={busyKey === 'AllowOnlineBooking'}
                onChange={(v) =>
                  quickToggle('Payments', 'AllowOnlineBooking', v, 'Online Booking Form')
                }
                label="Online Booking Form"
                description="When OFF, booking URLs automatically switch to Enquiry-Only mode."
                badge={
                  <ATMBadge variant={onlineBookingOn ? 'success' : 'warning'}>
                    {onlineBookingOn ? 'ON' : 'Enquiry Only'}
                  </ATMBadge>
                }
              />
              <ATMSwitch
                checked={showPricesOn}
                disabled={busyKey === 'ShowPricesPublicly'}
                onChange={(v) =>
                  quickToggle('Payments', 'ShowPricesPublicly', v, 'Public Pricing Display')
                }
                label="Show Prices Publicly"
                description="When OFF, all expeditions display 'Enquire for Confirmed Pricing'."
                badge={
                  <ATMBadge variant={showPricesOn ? 'success' : 'default'}>
                    {showPricesOn ? 'Visible' : 'Hidden'}
                  </ATMBadge>
                }
              />
              <ATMSwitch
                checked={emailSendingOn}
                disabled={busyKey === 'EmailSendingEnabled'}
                onChange={(v) =>
                  quickToggle('Communication', 'EmailSendingEnabled', v, 'Email Service')
                }
                label="Email Service (SMTP / Alerts)"
                description="Master switch for automated customer receipts & admin alert emails."
                badge={
                  <ATMBadge variant={emailReady ? 'success' : emailSendingOn ? 'warning' : 'default'}>
                    {emailReady ? 'ACTIVE' : emailSendingOn ? 'Needs SMTP Host' : 'OFF'}
                  </ATMBadge>
                }
              />
            </div>
          </div>

          {/* Guided 4-Card Setup Hub */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                step: 'STEP 01',
                title: 'Brand Identity & Contact Desk',
                desc: 'Set company legal name, GST number, official phone, WhatsApp numbers, emails, and office address.',
                status: brandReady ? 'Configured' : 'Action Needed',
                variant: (brandReady ? 'success' : 'warning') as 'success' | 'warning',
                tab: 'brand' as ConfigTab,
                icon: Globe,
                tile: 'from-[#174233] to-[#235C48]',
              },
              {
                step: 'STEP 02',
                title: 'Website Sections & UI Toggles',
                desc: 'Show or hide any of the 16 homepage sections, WhatsApp button, Compare tool, PDF dossier, or Elevation chart.',
                status: maintenanceOn ? 'Maintenance ON' : 'Live & Editable',
                variant: (maintenanceOn ? 'danger' : 'success') as 'danger' | 'success',
                tab: 'ui' as ConfigTab,
                icon: SlidersHorizontal,
                tile: 'from-[#BE5224] to-[#D96B38]',
              },
              {
                step: 'STEP 03',
                title: 'Payment Methods & Checkout',
                desc: `Active modes: ${activePaymentModes.join(', ') || 'None'}. Configure Bank details, Cheque, UPI QR, Razorpay, or Stripe.`,
                status: paymentsReady ? `${activePaymentModes.length} Active` : 'None Enabled',
                variant: (paymentsReady ? 'success' : 'warning') as 'success' | 'warning',
                tab: 'payments' as ConfigTab,
                icon: CreditCard,
                tile: 'from-[#B8862D] to-[#D6A24C]',
              },
              {
                step: 'STEP 04',
                title: 'Email Service & Notification Triggers',
                desc: 'Configure SMTP / Resend / SendGrid credentials, event-wise ON/OFF switches, templates, and test dispatch.',
                status: emailReady ? 'Sending Active' : 'Paused / Dry-Run',
                variant: (emailReady ? 'success' : 'warning') as 'success' | 'warning',
                tab: 'email' as ConfigTab,
                icon: Mail,
                tile: 'from-[#2D6A5F] to-[#3B8577]',
              },
            ].map((card, idx) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.step}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                  className="saas-card saas-card-hover p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                        <span
                          className={`h-8 w-8 rounded-xl bg-gradient-to-br ${card.tile} text-white flex items-center justify-center shadow-sm`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        {card.step}
                      </span>
                      <ATMBadge variant={card.variant}>{card.status}</ATMBadge>
                    </div>
                    <h4 className="text-base font-semibold text-ink">{card.title}</h4>
                    <p className="text-xs text-muted leading-relaxed">{card.desc}</p>
                  </div>
                  <div>
                    <ATMButton
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setActiveTab(card.tab)}
                    >
                      Configure
                      <ArrowRight className="h-3.5 w-3.5" />
                    </ATMButton>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="saas-card p-4 flex flex-wrap items-center justify-between gap-3 bg-primary/5 border-primary/20">
            <p className="text-xs text-ink">
              Want to edit Hero slides, Expedition Format panels, Mega-Menu navigation, Gallery, or Legal pages?
            </p>
            <Link
              to="/website-builder"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline shrink-0"
            >
              Open Full Website Studio →
            </Link>
          </div>
        </div>
      )}

      {/* TAB 2: BRAND & CONTACT QUICK SETUP */}
      {activeTab === 'brand' && (
        <div className="saas-card p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-ink">
                Brand &amp; Contact First-Setup
              </h3>
              <p className="text-xs text-muted">
                Used across Navbar, Footer, Contact page, Booking assurance sidebar, and SEO JSON-LD schema.
              </p>
            </div>
            <ATMButton
              isLoading={savingBrand}
              leftIcon={<Save className="h-4 w-4" />}
              onClick={saveBrandSetup}
            >
              Save Brand Setup
            </ATMButton>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {BRAND_FIELDS.filter((f) => !f.isTextarea).map((field) => (
              <ATMTextField
                key={field.key}
                label={field.label}
                name={field.key}
                value={
                  brandDraft && field.key in brandDraft
                    ? brandDraft[field.key]
                    : settingsMap[field.key] ?? ''
                }
                onChange={(e) =>
                  setBrandDraft((prev) => ({ ...(prev ?? {}), [field.key]: e.target.value }))
                }
              />
            ))}
          </div>

          {BRAND_FIELDS.filter((f) => f.isTextarea).map((field) => (
            <ATMTextarea
              key={field.key}
              label={field.label}
              name={field.key}
              rows={2}
              value={
                brandDraft && field.key in brandDraft
                  ? brandDraft[field.key]
                  : settingsMap[field.key] ?? ''
              }
              onChange={(e) =>
                setBrandDraft((prev) => ({ ...(prev ?? {}), [field.key]: e.target.value }))
              }
            />
          ))}
        </div>
      )}

      {/* TAB 3: WEBSITE UI ON/OFF */}
      {activeTab === 'ui' && (
        <WebsiteTogglesTab
          settingsMap={settingsMap}
          onSaved={async () => {
            await triggerWebsiteRevalidate();
          }}
        />
      )}

      {/* TAB 4: PAYMENT METHODS */}
      {activeTab === 'payments' && <PaymentMethodsPanel />}

      {/* TAB 5: EMAIL SERVICE */}
      {activeTab === 'email' && <EmailNotificationsPanel />}

      {/* Linear Step Wizard Footer (Zero-Loop Guided Setup) */}
      {activeTab !== 'overview' && (() => {
        const order: Array<{ id: ConfigTab; label: string }> = [
          { id: 'brand', label: 'Step 1: Brand & Contact' },
          { id: 'ui', label: 'Step 2: Website UI (ON/OFF)' },
          { id: 'payments', label: 'Step 3: Payment Methods' },
          { id: 'email', label: 'Step 4: Email Service' },
        ];
        const idx = order.findIndex((s) => s.id === activeTab);
        const prev = idx > 0 ? order[idx - 1] : null;
        const next = idx >= 0 && idx < order.length - 1 ? order[idx + 1] : null;

        return (
          <div className="saas-card p-4 flex flex-wrap items-center justify-between gap-3">
            <ATMButton
              type="button"
              variant="outline"
              onClick={() => setActiveTab(prev ? prev.id : 'overview')}
            >
              ← {prev ? prev.label : 'Back to Overview'}
            </ATMButton>
            <p className="text-xs text-muted hidden sm:block">
              Step {idx + 1} of {order.length}
            </p>
            {next ? (
              <ATMButton
                type="button"
                onClick={() => setActiveTab(next.id)}
              >
                Next: {next.label}
                <ArrowRight className="h-3.5 w-3.5" />
              </ATMButton>
            ) : (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-deep transition-colors"
              >
                Finish &amp; Go to Dashboard
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        );
      })()}
    </div>
  );
};
