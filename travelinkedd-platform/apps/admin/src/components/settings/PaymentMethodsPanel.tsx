import React, { useMemo, useState } from 'react';
import { Building2, CreditCard, Image as ImageIcon, Landmark, Lock, QrCode, Receipt, Save } from 'lucide-react';
import { toast } from 'sonner';
import { ATMButton } from '@/components/atoms/ATMButton';
import { ATMBadge } from '@/components/atoms/ATMBadge';
import { ATMSwitch } from '@/components/atoms/ATMSwitch';
import { ATMTextField } from '@/components/atoms/ATMTextField';
import { ATMTextarea } from '@/components/atoms/ATMTextarea';
import { ATMSelectField } from '@/components/atoms/ATMSelectField';
import { SettingsPanelSkeleton } from '@/components/atoms/ATMSkeleton';
import { MediaPickerModal } from '@/components/cms/MediaPickerModal';
import { extractApiError } from '@/utils/apiError';
import { resolvePublicAssetPreviewUrl, triggerWebsiteRevalidate } from '@/utils/websiteSync';
import { useGetSettingsQuery, useUpsertSettingMutation } from '@/redux/services/cmsOperationsSystemApi';

function parseBool(raw: string | undefined, fallback: boolean): boolean {
  if (!raw) return fallback;
  const v = raw.trim().toLowerCase();
  if (v === 'true' || v === '1') return true;
  if (v === 'false' || v === '0') return false;
  return fallback;
}

export const PaymentMethodsPanel: React.FC = () => {
  const { data, isLoading } = useGetSettingsQuery({});
  const [upsertSetting] = useUpsertSettingMutation();
  const [qrPickerOpen, setQrPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const settingsMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const s of data?.data ?? []) {
      map[s.key] = s.isSecret ? '' : s.value;
    }
    return map;
  }, [data]);

  const maskedExists = useMemo(() => {
    const set = new Set<string>();
    for (const s of data?.data ?? []) {
      if (s.isSecret && s.value) set.add(s.key);
    }
    return set;
  }, [data]);

  const [draft, setDraft] = useState<Record<string, string> | null>(null);

  const getVal = (key: string, fallback = '') =>
    draft && key in draft ? draft[key] : settingsMap[key] ?? fallback;

  const getBool = (key: string, fallback: boolean) =>
    parseBool(getVal(key, fallback ? 'true' : 'false'), fallback);

  const setKey = (key: string, val: string) =>
    setDraft((prev) => ({ ...(prev ?? {}), [key]: val }));

  const saveAll = async () => {
    setSaving(true);
    try {
      const entries: Array<{ section: string; key: string; value: string; isSecret: boolean; desc: string }> = [
        // Booking rules
        { section: 'Payments', key: 'AllowOnlineBooking', value: getBool('AllowOnlineBooking', true) ? 'true' : 'false', isSecret: false, desc: 'Allow multi-step booking form publicly' },
        { section: 'Payments', key: 'ShowPricesPublicly', value: getBool('ShowPricesPublicly', true) ? 'true' : 'false', isSecret: false, desc: 'Display expedition prices publicly' },
        { section: 'Communication', key: 'EnableWhatsAppBookingHandoff', value: getBool('EnableWhatsAppBookingHandoff', true) ? 'true' : 'false', isSecret: false, desc: 'Show WhatsApp fast-track CTA after booking request' },
        { section: 'Payments', key: 'DepositPercentage', value: getVal('DepositPercentage', '30') || '30', isSecret: false, desc: 'Required advance deposit %' },
        { section: 'Payments', key: 'SeatHoldMinutes', value: getVal('SeatHoldMinutes', '30') || '30', isSecret: false, desc: 'Provisional seat hold window in minutes' },

        // Bank Transfer
        { section: 'Payments', key: 'PaymentBankTransferEnabled', value: getBool('PaymentBankTransferEnabled', true) ? 'true' : 'false', isSecret: false, desc: 'Bank transfer enabled' },
        { section: 'Payments', key: 'PaymentBankAccountName', value: getVal('PaymentBankAccountName', 'Travelinkedd Odysseys LLP'), isSecret: false, desc: 'Bank account holder name' },
        { section: 'Payments', key: 'PaymentBankName', value: getVal('PaymentBankName', ''), isSecret: false, desc: 'Bank name' },
        { section: 'Payments', key: 'PaymentBankAccountNumber', value: getVal('PaymentBankAccountNumber', ''), isSecret: false, desc: 'Bank account number' },
        { section: 'Payments', key: 'PaymentBankIfsc', value: getVal('PaymentBankIfsc', ''), isSecret: false, desc: 'IFSC / SWIFT code' },
        { section: 'Payments', key: 'PaymentBankInstructions', value: getVal('PaymentBankInstructions', 'Share transfer UTR / reference number with our expedition desk after payment.'), isSecret: false, desc: 'Bank transfer instructions' },

        // Cheque
        { section: 'Payments', key: 'PaymentChequeEnabled', value: getBool('PaymentChequeEnabled', true) ? 'true' : 'false', isSecret: false, desc: 'Cheque / DD payment enabled' },
        { section: 'Payments', key: 'PaymentChequePayableTo', value: getVal('PaymentChequePayableTo', 'Travelinkedd Odysseys LLP'), isSecret: false, desc: 'Cheque payable to' },
        { section: 'Payments', key: 'PaymentChequeInstructions', value: getVal('PaymentChequeInstructions', ''), isSecret: false, desc: 'Cheque instructions' },

        // UPI
        { section: 'Payments', key: 'PaymentUpiEnabled', value: getBool('PaymentUpiEnabled', false) ? 'true' : 'false', isSecret: false, desc: 'UPI / QR payment enabled' },
        { section: 'Payments', key: 'PaymentUpiId', value: getVal('PaymentUpiId', ''), isSecret: false, desc: 'Official UPI ID' },
        { section: 'Payments', key: 'PaymentUpiQrUrl', value: getVal('PaymentUpiQrUrl', ''), isSecret: false, desc: 'UPI QR image URL' },

        // Razorpay
        { section: 'Payments', key: 'PaymentRazorpayEnabled', value: getBool('PaymentRazorpayEnabled', false) ? 'true' : 'false', isSecret: false, desc: 'Razorpay gateway enabled' },
        { section: 'Payments', key: 'PaymentRazorpayMode', value: getVal('PaymentRazorpayMode', 'test'), isSecret: false, desc: 'Razorpay environment mode' },
        { section: 'Payments', key: 'PaymentRazorpayKeyId', value: getVal('PaymentRazorpayKeyId', ''), isSecret: false, desc: 'Razorpay public Key ID' },

        // Stripe
        { section: 'Payments', key: 'PaymentStripeEnabled', value: getBool('PaymentStripeEnabled', false) ? 'true' : 'false', isSecret: false, desc: 'Stripe gateway enabled' },
        { section: 'Payments', key: 'PaymentStripeMode', value: getVal('PaymentStripeMode', 'test'), isSecret: false, desc: 'Stripe environment mode' },
        { section: 'Payments', key: 'PaymentStripePublishableKey', value: getVal('PaymentStripePublishableKey', ''), isSecret: false, desc: 'Stripe publishable key' },
      ];

      // Save non-secret entries
      for (const e of entries) {
        if (settingsMap[e.key] !== e.value) {
          await upsertSetting({
            section: e.section,
            key: e.key,
            value: e.value,
            isSecret: false,
            description: e.desc,
          }).unwrap();
        }
      }

      // Save secret credentials ONLY when user typed a new value
      const secrets: Array<{ key: string; desc: string }> = [
        { key: 'PaymentRazorpayKeySecret', desc: 'Razorpay secret key (masked)' },
        { key: 'PaymentRazorpayWebhookSecret', desc: 'Razorpay webhook HMAC secret (masked)' },
        { key: 'PaymentStripeSecretKey', desc: 'Stripe secret key (masked)' },
        { key: 'PaymentStripeWebhookSecret', desc: 'Stripe webhook signing secret (masked)' },
      ];
      for (const s of secrets) {
        const typed = draft?.[s.key]?.trim();
        if (typed) {
          await upsertSetting({
            section: 'Payments',
            key: s.key,
            value: typed,
            isSecret: true,
            description: s.desc,
          }).unwrap();
        }
      }

      setDraft(null);
      await triggerWebsiteRevalidate();
      toast.success('Payment methods & booking rules saved.');
    } catch (err) {
      toast.error(extractApiError(err).message);
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) {
    return <SettingsPanelSkeleton cards={3} />;
  }

  const qrUrl = getVal('PaymentUpiQrUrl', '');

  return (
    <div className="space-y-6">
      <div className="saas-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm sm:text-base font-semibold text-ink">
            Payment Methods &amp; Booking Switchboard
          </h3>
          <p className="text-xs text-muted">
            Toggle payment methods ON/OFF and control checkout rules. Secret gateway keys are masked &amp; never sent to the public website.
          </p>
        </div>
        <ATMButton isLoading={saving} leftIcon={<Save className="h-4 w-4" />} onClick={saveAll}>
          Save Payment Settings
        </ATMButton>
      </div>

      {/* Booking & Pricing Rules */}
      <div className="saas-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Receipt className="h-4 w-4 text-primary" />
          <h4 className="text-sm font-semibold text-ink">Booking &amp; Pricing Rules</h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <ATMSwitch
            checked={getBool('AllowOnlineBooking', true)}
            onChange={(v) => setKey('AllowOnlineBooking', v ? 'true' : 'false')}
            label="Online Booking Form"
            description="When OFF, booking pages automatically show the Enquiry-Only form."
          />
          <ATMSwitch
            checked={getBool('ShowPricesPublicly', true)}
            onChange={(v) => setKey('ShowPricesPublicly', v ? 'true' : 'false')}
            label="Show Prices Publicly"
            description="When OFF, all expeditions display 'Enquire for Confirmed Pricing'."
          />
          <ATMSwitch
            checked={getBool('EnableWhatsAppBookingHandoff', true)}
            onChange={(v) => setKey('EnableWhatsAppBookingHandoff', v ? 'true' : 'false')}
            label="WhatsApp Booking Handoff"
            description="Show the WhatsApp Fast-Track button on booking confirmation."
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <ATMTextField
            label="Advance Deposit Percentage (%)"
            name="DepositPercentage"
            type="number"
            min={1}
            max={100}
            value={getVal('DepositPercentage', '30')}
            onChange={(e) => setKey('DepositPercentage', e.target.value)}
          />
          <ATMTextField
            label="Provisional Seat Hold Window (Minutes)"
            name="SeatHoldMinutes"
            type="number"
            min={5}
            max={1440}
            value={getVal('SeatHoldMinutes', '30')}
            onChange={(e) => setKey('SeatHoldMinutes', e.target.value)}
          />
        </div>
      </div>

      {/* Bank Transfer */}
      <div className="saas-card p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Landmark className="h-4 w-4 text-primary" />
            <h4 className="text-sm font-semibold text-ink">Bank Transfer / NEFT / RTGS / IMPS</h4>
          </div>
          <ATMBadge variant={getBool('PaymentBankTransferEnabled', true) ? 'success' : 'default'}>
            {getBool('PaymentBankTransferEnabled', true) ? 'Active' : 'Disabled'}
          </ATMBadge>
        </div>
        <ATMSwitch
          checked={getBool('PaymentBankTransferEnabled', true)}
          onChange={(v) => setKey('PaymentBankTransferEnabled', v ? 'true' : 'false')}
          label="Accept Bank Transfers"
          description="Shown on the public booking assurance sidebar & confirmation instructions."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ATMTextField label="Account Holder Name" name="PaymentBankAccountName" value={getVal('PaymentBankAccountName', 'Travelinkedd Odysseys LLP')} onChange={(e) => setKey('PaymentBankAccountName', e.target.value)} />
          <ATMTextField label="Bank Name" name="PaymentBankName" placeholder="e.g. HDFC Bank" value={getVal('PaymentBankName', '')} onChange={(e) => setKey('PaymentBankName', e.target.value)} />
          <ATMTextField label="Account Number" name="PaymentBankAccountNumber" value={getVal('PaymentBankAccountNumber', '')} onChange={(e) => setKey('PaymentBankAccountNumber', e.target.value)} />
          <ATMTextField label="IFSC / SWIFT Code" name="PaymentBankIfsc" value={getVal('PaymentBankIfsc', '')} onChange={(e) => setKey('PaymentBankIfsc', e.target.value)} />
        </div>
        <ATMTextarea label="Transfer Instructions" name="PaymentBankInstructions" rows={2} value={getVal('PaymentBankInstructions', 'Share transfer UTR / reference number with our expedition desk after payment.')} onChange={(e) => setKey('PaymentBankInstructions', e.target.value)} />
      </div>

      {/* Cheque & UPI */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="saas-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-primary" />
              <h4 className="text-sm font-semibold text-ink">Cheque / Demand Draft</h4>
            </div>
            <ATMBadge variant={getBool('PaymentChequeEnabled', true) ? 'success' : 'default'}>
              {getBool('PaymentChequeEnabled', true) ? 'Active' : 'Disabled'}
            </ATMBadge>
          </div>
          <ATMSwitch
            checked={getBool('PaymentChequeEnabled', true)}
            onChange={(v) => setKey('PaymentChequeEnabled', v ? 'true' : 'false')}
            label="Accept Cheque / DD"
            description="Display cheque acceptance policy on booking & terms pages."
          />
          <ATMTextField label="Payable To" name="PaymentChequePayableTo" value={getVal('PaymentChequePayableTo', 'Travelinkedd Odysseys LLP')} onChange={(e) => setKey('PaymentChequePayableTo', e.target.value)} />
          <ATMTextarea label="Instructions" name="PaymentChequeInstructions" rows={2} value={getVal('PaymentChequeInstructions', '')} onChange={(e) => setKey('PaymentChequeInstructions', e.target.value)} />
        </div>

        <div className="saas-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <QrCode className="h-4 w-4 text-primary" />
              <h4 className="text-sm font-semibold text-ink">UPI / QR Code</h4>
            </div>
            <ATMBadge variant={getBool('PaymentUpiEnabled', false) ? 'success' : 'default'}>
              {getBool('PaymentUpiEnabled', false) ? 'Active' : 'Disabled'}
            </ATMBadge>
          </div>
          <ATMSwitch
            checked={getBool('PaymentUpiEnabled', false)}
            onChange={(v) => setKey('PaymentUpiEnabled', v ? 'true' : 'false')}
            label="Accept UPI Payments"
            description="Shows your UPI ID and optional QR code image on the booking page."
          />
          <ATMTextField label="UPI ID" name="PaymentUpiId" placeholder="travelinkedd@okaxis" value={getVal('PaymentUpiId', '')} onChange={(e) => setKey('PaymentUpiId', e.target.value)} />
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <ATMTextField label="QR Image URL" name="PaymentUpiQrUrl" value={qrUrl} onChange={(e) => setKey('PaymentUpiQrUrl', e.target.value)} />
            </div>
            <ATMButton type="button" variant="outline" leftIcon={<ImageIcon className="h-3.5 w-3.5" />} onClick={() => setQrPickerOpen(true)}>
              Pick QR
            </ATMButton>
          </div>
          {qrUrl && (
            <img
              src={resolvePublicAssetPreviewUrl(qrUrl)}
              alt="UPI QR Preview"
              className="h-24 w-24 rounded-lg border border-line object-contain bg-white p-1"
            />
          )}
        </div>
      </div>

      {/* Online Gateways: Razorpay & Stripe */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="saas-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-accent" />
              <h4 className="text-sm font-semibold text-ink">Razorpay Gateway (India)</h4>
            </div>
            <ATMBadge variant={getBool('PaymentRazorpayEnabled', false) ? 'success' : 'default'}>
              {getBool('PaymentRazorpayEnabled', false) ? getVal('PaymentRazorpayMode', 'test').toUpperCase() : 'OFF'}
            </ATMBadge>
          </div>
          <ATMSwitch
            checked={getBool('PaymentRazorpayEnabled', false)}
            onChange={(v) => setKey('PaymentRazorpayEnabled', v ? 'true' : 'false')}
            label="Enable Razorpay Checkout"
            description="Requires backend webhook verification & live/test credentials."
          />
          <ATMSelectField
            label="Mode"
            name="PaymentRazorpayMode"
            value={getVal('PaymentRazorpayMode', 'test')}
            onChange={(e) => setKey('PaymentRazorpayMode', e.target.value)}
            options={[
              { value: 'test', label: 'Test / Sandbox Mode' },
              { value: 'live', label: 'Live Production Mode' },
            ]}
          />
          <ATMTextField label="Key ID (Public)" name="PaymentRazorpayKeyId" value={getVal('PaymentRazorpayKeyId', '')} onChange={(e) => setKey('PaymentRazorpayKeyId', e.target.value)} />
          <ATMTextField
            label="Key Secret (Masked)"
            name="PaymentRazorpayKeySecret"
            type="password"
            placeholder={maskedExists.has('PaymentRazorpayKeySecret') ? '•••••••• (Saved — enter to replace)' : 'Enter secret key'}
            value={draft?.PaymentRazorpayKeySecret ?? ''}
            onChange={(e) => setKey('PaymentRazorpayKeySecret', e.target.value)}
          />
          <ATMTextField
            label="Webhook Secret (Masked)"
            name="PaymentRazorpayWebhookSecret"
            type="password"
            placeholder={maskedExists.has('PaymentRazorpayWebhookSecret') ? '•••••••• (Saved — enter to replace)' : 'Enter webhook secret'}
            value={draft?.PaymentRazorpayWebhookSecret ?? ''}
            onChange={(e) => setKey('PaymentRazorpayWebhookSecret', e.target.value)}
          />
          <p className="text-[11px] text-muted flex items-center gap-1">
            <Lock className="h-3 w-3" /> Secrets are stored masked and never exposed to public APIs.
          </p>
        </div>

        <div className="saas-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-info" />
              <h4 className="text-sm font-semibold text-ink">Stripe Gateway (International)</h4>
            </div>
            <ATMBadge variant={getBool('PaymentStripeEnabled', false) ? 'success' : 'default'}>
              {getBool('PaymentStripeEnabled', false) ? getVal('PaymentStripeMode', 'test').toUpperCase() : 'OFF'}
            </ATMBadge>
          </div>
          <ATMSwitch
            checked={getBool('PaymentStripeEnabled', false)}
            onChange={(v) => setKey('PaymentStripeEnabled', v ? 'true' : 'false')}
            label="Enable Stripe Checkout"
            description="Accept international cards once Stripe API & webhook keys are configured."
          />
          <ATMSelectField
            label="Mode"
            name="PaymentStripeMode"
            value={getVal('PaymentStripeMode', 'test')}
            onChange={(e) => setKey('PaymentStripeMode', e.target.value)}
            options={[
              { value: 'test', label: 'Test / Sandbox Mode' },
              { value: 'live', label: 'Live Production Mode' },
            ]}
          />
          <ATMTextField label="Publishable Key" name="PaymentStripePublishableKey" value={getVal('PaymentStripePublishableKey', '')} onChange={(e) => setKey('PaymentStripePublishableKey', e.target.value)} />
          <ATMTextField
            label="Secret Key (Masked)"
            name="PaymentStripeSecretKey"
            type="password"
            placeholder={maskedExists.has('PaymentStripeSecretKey') ? '•••••••• (Saved — enter to replace)' : 'Enter secret key'}
            value={draft?.PaymentStripeSecretKey ?? ''}
            onChange={(e) => setKey('PaymentStripeSecretKey', e.target.value)}
          />
          <ATMTextField
            label="Webhook Signing Secret (Masked)"
            name="PaymentStripeWebhookSecret"
            type="password"
            placeholder={maskedExists.has('PaymentStripeWebhookSecret') ? '•••••••• (Saved — enter to replace)' : 'Enter webhook signing secret'}
            value={draft?.PaymentStripeWebhookSecret ?? ''}
            onChange={(e) => setKey('PaymentStripeWebhookSecret', e.target.value)}
          />
          <p className="text-[11px] text-muted flex items-center gap-1">
            <Lock className="h-3 w-3" /> Secrets are stored masked and never exposed to public APIs.
          </p>
        </div>
      </div>

      <MediaPickerModal
        open={qrPickerOpen}
        onClose={() => setQrPickerOpen(false)}
        acceptMode="image"
        uploadCategory="brand"
        onSelect={(url) => {
          setKey('PaymentUpiQrUrl', url);
          setQrPickerOpen(false);
        }}
      />
    </div>
  );
};
