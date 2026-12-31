import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCheck, RotateCcw, Save, SlidersHorizontal, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { ATMButton } from '@/components/atoms/ATMButton';
import { ATMBadge } from '@/components/atoms/ATMBadge';
import { ATMSwitch } from '@/components/atoms/ATMSwitch';
import { ATMTextarea } from '@/components/atoms/ATMTextarea';
import { extractApiError } from '@/utils/apiError';
import { useUpsertSettingMutation } from '@/redux/services/cmsOperationsSystemApi';

interface ToggleDef {
  key: string;
  label: string;
  description: string;
}

const HOMEPAGE_SECTION_TOGGLES: ToggleDef[] = [
  { key: 'ShowAnnouncementBar', label: 'Announcement Utility Bar', description: 'Slim gold bar above the navbar with badge, phone & WhatsApp.' },
  { key: 'ShowQuickFinder', label: 'Hero Quick Expedition Finder', description: 'Search & filter dock anchored at the bottom of the hero stage.' },
  { key: 'ShowTrustBar', label: 'Trust Credentials Bar', description: 'Royal Enfield Authorised, LLP, years & Google review strip.' },
  { key: 'ShowStoryStrip', label: 'Quick Destination Strip', description: 'Scrollable top 10 destination shortcut cards.' },
  { key: 'ShowUpcomingTrips', label: 'Upcoming 2027 Expeditions', description: 'Interactive split selector rail & spotlight departure card.' },
  { key: 'ShowFormatPanels', label: 'Expedition Format Panels', description: '4 expanding photo panels (Motorcycle, 4WD, Guided, Private).' },
  { key: 'ShowAboutSection', label: 'About Travelinkedd + Film', description: 'Story, counters, Glimpse Deck button & video film poster.' },
  { key: 'ShowMotorcycleGrid', label: 'Flagship Motorcycle Grid', description: 'Asymmetric editorial magazine grid for motorcycle tours.' },
  { key: 'ShowRouteMarquee', label: 'High-Pass Route Marquee', description: 'Animated ticker strip of iconic Himalayan & Asian passes.' },
  { key: 'ShowRouteMap', label: 'Interactive Route Atlas Map', description: 'Topographic SVG corridor map with destination previews.' },
  { key: 'ShowInboundSection', label: 'Inbound Tours Carousel', description: 'Curated India & Nepal destination filter carousel.' },
  { key: 'ShowFounderAndStandards', label: 'Founder (ADG) & 4 Standards', description: 'Meet Arpan Dasgupta portrait & sticky 01–04 standards showcase.' },
  { key: 'ShowTravelMemories', label: 'Travel Memories Filmstrip', description: 'Horizontal scroll-driven photography gallery with lightbox.' },
  { key: 'ShowTestimonials', label: 'Traveller Testimonials', description: 'Full-bleed rotating field dispatches spotlight.' },
  { key: 'ShowAssociates', label: 'International Associates', description: 'Global representatives & regional desk directory.' },
  { key: 'ShowClosingCta', label: 'Closing Pre-Footer Banner', description: 'Final high-contrast conversion CTA band above the footer.' },
];

const UI_FEATURE_TOGGLES: ToggleDef[] = [
  { key: 'EnableIntroCurtain', label: 'First-Visit Intro Curtain', description: 'Short cinematic brand reveal curtain on initial session load.' },
  { key: 'EnableWhatsAppButton', label: 'Floating WhatsApp Button', description: 'Bottom-right sticky WhatsApp desk button across all pages.' },
  { key: 'EnableCompareFeature', label: 'Compare Expeditions Tool', description: 'Compare pill on cards, floating compare tray & side-by-side modal.' },
  { key: 'EnableNewsletter', label: 'Footer Newsletter Signup', description: 'Email subscription input in the dark global footer.' },
  { key: 'EnableShareAndPdf', label: 'Share & Save PDF Dossier', description: 'PDF print, WhatsApp share & copy link bar on expedition pages.' },
  { key: 'EnableElevationProfile', label: 'Elevation / Stage Chart', description: 'Interactive SVG elevation profile above day-wise itineraries.' },
];

const ALL_BOOL_DEFAULTS: Record<string, boolean> = Object.fromEntries([
  ...HOMEPAGE_SECTION_TOGGLES.map((t) => [t.key, true]),
  ...UI_FEATURE_TOGGLES.map((t) => [t.key, true]),
  ['MaintenanceMode', false],
]);

const DEFAULT_MAINTENANCE_MSG =
  'We are currently updating our expedition schedules and digital desk. Please reach us directly on WhatsApp or phone for immediate bookings.';

function parseBool(raw: string | undefined, fallback: boolean): boolean {
  if (!raw) return fallback;
  const v = raw.trim().toLowerCase();
  if (v === 'true' || v === '1') return true;
  if (v === 'false' || v === '0') return false;
  return fallback;
}

export const WebsiteTogglesTab: React.FC<{
  settingsMap: Record<string, string>;
  onSaved: () => Promise<void>;
}> = ({ settingsMap, onSaved }) => {
  const initialBools = useMemo(() => {
    const out: Record<string, boolean> = {};
    for (const [k, def] of Object.entries(ALL_BOOL_DEFAULTS)) {
      out[k] = parseBool(settingsMap[k], def);
    }
    return out;
  }, [settingsMap]);

  const [toggles, setToggles] = useState<Record<string, boolean>>(initialBools);
  const [maintenanceMessage, setMaintenanceMessage] = useState(
    settingsMap.MaintenanceMessage || DEFAULT_MAINTENANCE_MSG
  );
  const [saving, setSaving] = useState(false);
  const [upsertSetting] = useUpsertSettingMutation();

  const dirtyCount = useMemo(() => {
    let count = 0;
    for (const k of Object.keys(ALL_BOOL_DEFAULTS)) {
      if (toggles[k] !== initialBools[k]) count++;
    }
    if (maintenanceMessage !== (settingsMap.MaintenanceMessage || DEFAULT_MAINTENANCE_MSG)) {
      count++;
    }
    return count;
  }, [toggles, initialBools, maintenanceMessage, settingsMap.MaintenanceMessage]);

  const handleSave = async () => {
    setSaving(true);
    try {
      for (const [key, value] of Object.entries(toggles)) {
        const nextStr = value ? 'true' : 'false';
        if (settingsMap[key] !== nextStr && !(settingsMap[key] === undefined && value === ALL_BOOL_DEFAULTS[key])) {
          await upsertSetting({
            section: 'Features',
            key,
            value: nextStr,
            isSecret: false,
            description: `Website UI Toggle: ${key}`,
          }).unwrap();
        }
      }
      if (maintenanceMessage !== (settingsMap.MaintenanceMessage || DEFAULT_MAINTENANCE_MSG)) {
        await upsertSetting({
          section: 'Features',
          key: 'MaintenanceMessage',
          value: maintenanceMessage.trim() || DEFAULT_MAINTENANCE_MSG,
          isSecret: false,
          description: 'Website maintenance mode message',
        }).unwrap();
      }
      await onSaved();
      toast.success('Website sections & feature toggles published live.');
    } catch (err) {
      toast.error(extractApiError(err).message);
    } finally {
      setSaving(false);
    }
  };

  const setGroup = (items: ToggleDef[], value: boolean) => {
    setToggles((prev) => {
      const next = { ...prev };
      for (const item of items) next[item.key] = value;
      return next;
    });
  };

  const enabledSections = HOMEPAGE_SECTION_TOGGLES.filter((t) => toggles[t.key]).length;
  const enabledFeatures = UI_FEATURE_TOGGLES.filter((t) => toggles[t.key]).length;

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="saas-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <SlidersHorizontal className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-ink">
              Zero-Code Section &amp; Feature Switchboard
            </h3>
            <p className="text-xs text-muted">
              {enabledSections}/{HOMEPAGE_SECTION_TOGGLES.length} homepage sections ON ·{' '}
              {enabledFeatures}/{UI_FEATURE_TOGGLES.length} UI features ON
              {dirtyCount > 0 ? ` · ${dirtyCount} unsaved change(s)` : ''}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ATMButton
            type="button"
            variant="outline"
            size="sm"
            leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
            onClick={() => {
              setToggles(ALL_BOOL_DEFAULTS);
              setMaintenanceMessage(DEFAULT_MAINTENANCE_MSG);
            }}
          >
            Reset Defaults
          </ATMButton>
          <ATMButton
            type="button"
            isLoading={saving}
            leftIcon={<Save className="h-4 w-4" />}
            onClick={handleSave}
          >
            Save &amp; Publish Toggles
          </ATMButton>
        </div>
      </div>

      {/* Maintenance Mode Warning Card */}
      <div
        className={`saas-card p-5 space-y-4 ${
          toggles.MaintenanceMode ? 'border-danger/50 bg-danger/[0.03]' : ''
        }`}
      >
        <div className="flex items-center gap-2">
          <AlertTriangle className={`h-4 w-4 ${toggles.MaintenanceMode ? 'text-danger' : 'text-warning'}`} />
          <h4 className="text-sm font-semibold text-ink">Site Maintenance Mode</h4>
          <ATMBadge variant={toggles.MaintenanceMode ? 'danger' : 'success'}>
            {toggles.MaintenanceMode ? 'MAINTENANCE ON' : 'SITE LIVE'}
          </ATMBadge>
        </div>
        <ATMSwitch
          checked={toggles.MaintenanceMode}
          onChange={(v) => setToggles((p) => ({ ...p, MaintenanceMode: v }))}
          danger
          label="Enable Maintenance Mode"
          description="Temporarily replaces the public website with a branded notice & direct phone/WhatsApp buttons."
        />
        <ATMTextarea
          label="Maintenance Notice Message"
          name="MaintenanceMessage"
          rows={2}
          value={maintenanceMessage}
          onChange={(e) => setMaintenanceMessage(e.target.value)}
        />
      </div>

      {/* Homepage Section Visibility */}
      <div className="saas-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm sm:text-base font-semibold text-ink">
              Homepage Sections Visibility (16)
            </h4>
            <p className="text-xs text-muted">
              Turn any section OFF to hide it immediately without deleting its content.
            </p>
          </div>
          <ATMButton
            type="button"
            variant="ghost"
            size="sm"
            leftIcon={<CheckCheck className="h-3.5 w-3.5" />}
            onClick={() => setGroup(HOMEPAGE_SECTION_TOGGLES, true)}
          >
            Enable All
          </ATMButton>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {HOMEPAGE_SECTION_TOGGLES.map((item) => (
            <ATMSwitch
              key={item.key}
              checked={toggles[item.key]}
              onChange={(v) => setToggles((p) => ({ ...p, [item.key]: v }))}
              label={item.label}
              description={item.description}
              badge={
                <ATMBadge variant={toggles[item.key] ? 'success' : 'default'}>
                  {toggles[item.key] ? 'Visible' : 'Hidden'}
                </ATMBadge>
              }
            />
          ))}
        </div>
      </div>

      {/* Global Interactive UI Features */}
      <div className="saas-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-accent" />
            <div>
              <h4 className="text-sm sm:text-base font-semibold text-ink">
                Interactive UI Features (6)
              </h4>
              <p className="text-xs text-muted">
                Toggle overlays, interactive utilities, and detail-page tools globally.
              </p>
            </div>
          </div>
          <ATMButton
            type="button"
            variant="ghost"
            size="sm"
            leftIcon={<CheckCheck className="h-3.5 w-3.5" />}
            onClick={() => setGroup(UI_FEATURE_TOGGLES, true)}
          >
            Enable All
          </ATMButton>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {UI_FEATURE_TOGGLES.map((item) => (
            <ATMSwitch
              key={item.key}
              checked={toggles[item.key]}
              onChange={(v) => setToggles((p) => ({ ...p, [item.key]: v }))}
              label={item.label}
              description={item.description}
              badge={
                <ATMBadge variant={toggles[item.key] ? 'success' : 'default'}>
                  {toggles[item.key] ? 'ON' : 'OFF'}
                </ATMBadge>
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
};
