import React, { useMemo, useState } from 'react';
import { Formik, Form } from 'formik';
import { motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  FileText,
  Film,
  Globe,
  Image as ImageIcon,
  Layers,
  Navigation,
  Plus,
  RefreshCw,
  Save,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/PageHeader';
import { ATMButton } from '@/components/atoms/ATMButton';
import { ATMBadge } from '@/components/atoms/ATMBadge';
import { ATMTextField } from '@/components/atoms/ATMTextField';
import { ATMTextarea } from '@/components/atoms/ATMTextarea';
import { ATMInput } from '@/components/atoms/ATMInput';
import { ATMSkeleton } from '@/components/atoms/ATMSkeleton';
import { RichTextEditor } from '@/components/forms/RichTextEditor';
import { MediaPickerModal } from '@/components/cms/MediaPickerModal';
import { WebsiteTogglesTab } from '@/components/cms/WebsiteTogglesTab';
import { extractApiError } from '@/utils/apiError';
import { getPublicWebsiteUrl, resolvePublicAssetPreviewUrl, triggerWebsiteRevalidate } from '@/utils/websiteSync';
import {
  useCreateCmsEntryMutation,
  useGetCmsEntriesQuery,
  useGetSettingsQuery,
  useUpdateCmsEntryMutation,
  useUpsertSettingMutation,
} from '@/redux/services/cmsOperationsSystemApi';
import type { CmsEntryDto } from '@/types/cmsOperationsSystem';
import type { PublicationStatus } from '@/types/catalog';

type StudioTab = 'identity' | 'homepage' | 'navigation' | 'pages' | 'gallery' | 'toggles';

interface FormatPanelItem {
  num: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  href: string;
  tag: string;
}

interface RouteMarqueeStop {
  label: string;
  href: string;
}

interface HeroMetadata {
  primaryCtaLabel?: string;
  primaryCtaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  backgroundVideoUrl?: string;
  backgroundVideoPoster?: string;
  slides?: Array<{ src: string; alt: string; label: string }>;
  pillars?: Array<{ title: string; subtitle: string; href: string }>;
  formatPanels?: FormatPanelItem[];
}

interface WhyItem {
  title: string;
  desc: string;
  image?: string;
}

interface GalleryItem {
  src: string;
  caption: string;
}

interface StoryStripItem {
  name: string;
  img: string;
  href: string;
}

interface InboundTourItem {
  country: string;
  title: string;
  subtitle: string;
  image: string;
  href: string;
}

interface DeckSlideItem {
  src: string;
  title: string;
}

interface PastMemoryItem {
  title: string;
  image: string;
}

interface NavChild {
  label: string;
  href: string;
  description?: string;
  image?: string;
}

interface NavItemConfig {
  label: string;
  href: string;
  children?: NavChild[];
}

function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw?.trim()) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function moveItem<T>(list: T[], idx: number, delta: -1 | 1): T[] {
  const target = idx + delta;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(idx, 1);
  next.splice(target, 0, item);
  return next;
}

const DEFAULT_FORMAT_PANELS: FormatPanelItem[] = [
  {
    num: '01',
    eyebrow: 'Royal Enfield Authorised',
    title: 'Motorcycle Expeditions',
    subtitle: 'High-altitude Himalayan & trans-border rides across Ladakh, Bhutan, Upper Mustang & Tibet.',
    image: '/images/expeditions/bhutan.jpg',
    href: '/expeditions/motorcycle',
    tag: 'Guided Convoys',
  },
  {
    num: '02',
    eyebrow: 'Overland Convoys',
    title: '4WD / AWD Self-Drive',
    subtitle: 'Technical mountain tracks, high passes, and steppe trails in Kyrgyzstan, Zanskar & Spiti.',
    image: '/images/expeditions/kyrgyzstan.jpg',
    href: '/expeditions/4wd',
    tag: 'SUV Expeditions',
  },
  {
    num: '03',
    eyebrow: 'Curated Small Groups',
    title: 'Guided Himalayan Tours',
    subtitle: 'Boutique lodges, backup mechanics, medical oxygen & seasoned expedition captains.',
    image: '/images/expeditions/ladakh.jpg',
    href: '/expeditions',
    tag: 'All-Inclusive Support',
  },
  {
    num: '04',
    eyebrow: 'Bespoke Departures',
    title: 'Private & Tailor-Made',
    subtitle: "Custom dates, private convoys, and curated stays built around your group's pace.",
    image: '/images/expeditions/spiti-drone.jpg',
    href: '/expeditions/private',
    tag: 'Custom Routes',
  },
];

const DEFAULT_ROUTE_MARQUEE: RouteMarqueeStop[] = [
  { label: 'KHARDUNG LA • 5,359M', href: '/expeditions/ladakh-expedition' },
  { label: 'PANGONG TSO • LADAKH', href: '/expeditions/ladakh-expedition' },
  { label: 'DOCHULA PASS • BHUTAN', href: '/expeditions/bhutan-motorcycle-expedition' },
  { label: 'LO MANTHANG • UPPER MUSTANG', href: '/expeditions/upper-mustang-expedition' },
  { label: 'ISSYK-KÖL • KYRGYZSTAN', href: '/expeditions/kyrgyzstan-winter-4x4-expedition' },
  { label: 'EVEREST BASE CAMP • TIBET', href: '/expeditions/tibet-expedition' },
  { label: 'GURUDONGMAR LAKE • 5,430M', href: '/expeditions/sikkim-luxury-motorcycle-expedition' },
  { label: 'ZANSKAR VALLEY • HIMALAYAS', href: '/expeditions/zanskar-4wd-motorcycle-expedition' },
  { label: 'SPITI VALLEY • WINTER 4×4', href: '/expeditions/spiti-valley-expedition' },
];

export const WebsiteBuilderPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<StudioTab>('identity');
  const [syncing, setSyncing] = useState(false);
  const [pickerState, setPickerState] = useState<{
    cb: (url: string) => void;
    mode: 'image' | 'video';
    category: string;
  } | null>(null);

  const openImagePicker = (cb: (url: string) => void, category = 'hero') => {
    setPickerState({ cb, mode: 'image', category });
  };
  const openVideoPicker = (cb: (url: string) => void, category = 'hero-video') => {
    setPickerState({ cb, mode: 'video', category });
  };

  const { data: settingsRes, isLoading: settingsLoading } = useGetSettingsQuery({});
  const { data: cmsRes, isLoading: cmsLoading } = useGetCmsEntriesQuery({});
  const [upsertSetting] = useUpsertSettingMutation();
  const [updateCms] = useUpdateCmsEntryMutation();
  const [createCms] = useCreateCmsEntryMutation();

  const settingsMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const s of settingsRes?.data ?? []) {
      if (!s.isSecret) map[s.key] = s.value;
    }
    return map;
  }, [settingsRes]);

  const cmsList = useMemo(() => cmsRes?.data ?? [], [cmsRes]);
  const findCms = (type: string, slug: string): CmsEntryDto | undefined =>
    cmsList.find((c) => c.contentType === type && c.slug === slug);

  const heroEntry = findCms('HomepageSection', 'hero-main');
  const whyEntry = findCms('HomepageSection', 'home-why-travelinkedd');
  const galleryEntry = findCms('HomepageSection', 'home-gallery');
  const storyStripEntry = findCms('HomepageSection', 'home-story-strip');
  const inboundEntry = findCms('HomepageSection', 'home-inbound-tours');
  const glimpseDeckEntry = findCms('HomepageSection', 'home-glimpse-deck');
  const memoriesEntry = findCms('HomepageSection', 'home-travel-memories');
  const marqueeEntry = findCms('HomepageSection', 'home-route-marquee');
  const navEntry = findCms('Navigation', 'primary-nav');

  const editablePages = useMemo(
    () =>
      cmsList.filter(
        (c) =>
          (c.contentType === 'Page' || c.contentType === 'Legal') &&
          ['about-us', 'founder-story', 'privacy-policy', 'terms-and-conditions', 'disclaimer'].includes(c.slug)
      ),
    [cmsList]
  );
  const [selectedPageSlug, setSelectedPageSlug] = useState('about-us');
  const activePageEntry = editablePages.find((p) => p.slug === selectedPageSlug) ?? editablePages[0];

  const handleSyncWebsite = async (silent = false) => {
    setSyncing(true);
    const ok = await triggerWebsiteRevalidate();
    setSyncing(false);
    if (!silent) {
      if (ok) toast.success('Live website caches synced with Admin changes.');
      else toast.info('Saved to Backend DB. Live website will sync automatically when reachable.');
    }
  };

  const heroMeta = safeParseJson<HeroMetadata>(heroEntry?.metadataJson, {
    primaryCtaLabel: 'Explore Expeditions',
    primaryCtaHref: '/expeditions',
    secondaryCtaLabel: 'Plan Your Journey',
    secondaryCtaHref: '/contact',
    slides: [],
    pillars: [],
  });
  const whyList = safeParseJson<WhyItem[]>(whyEntry?.metadataJson, []);
  const galleryList = safeParseJson<GalleryItem[]>(galleryEntry?.metadataJson, []);
  const storyStripList = safeParseJson<StoryStripItem[]>(storyStripEntry?.metadataJson, []);
  const inboundList = safeParseJson<InboundTourItem[]>(inboundEntry?.metadataJson, []);
  const glimpseDeckList = safeParseJson<DeckSlideItem[]>(glimpseDeckEntry?.metadataJson, []);
  const memoriesList = safeParseJson<PastMemoryItem[]>(memoriesEntry?.metadataJson, []);
  const marqueeList = safeParseJson<RouteMarqueeStop[]>(marqueeEntry?.metadataJson, DEFAULT_ROUTE_MARQUEE);
  const navList = safeParseJson<NavItemConfig[]>(navEntry?.metadataJson, []);

  const saveCmsSection = async (
    existing: CmsEntryDto | undefined,
    fallback: { contentType: string; slug: string; displayOrder: number },
    patch: {
      title: string;
      subtitle?: string;
      summary?: string;
      bodyHtml?: string;
      metadataJson?: string;
      seoTitle?: string;
      seoDescription?: string;
    }
  ) => {
    const body = {
      contentType: existing?.contentType ?? fallback.contentType,
      slug: existing?.slug ?? fallback.slug,
      title: patch.title,
      subtitle: patch.subtitle ?? existing?.subtitle ?? '',
      summary: patch.summary ?? existing?.summary ?? '',
      bodyHtml: patch.bodyHtml ?? existing?.bodyHtml ?? '<p></p>',
      metadataJson: patch.metadataJson ?? existing?.metadataJson ?? undefined,
      seoTitle: patch.seoTitle ?? existing?.seoTitle ?? undefined,
      seoDescription: patch.seoDescription ?? existing?.seoDescription ?? undefined,
      canonicalUrl: existing?.canonicalUrl ?? undefined,
      status: 1 as PublicationStatus,
      displayOrder: existing?.displayOrder ?? fallback.displayOrder,
    };
    if (existing) {
      await updateCms({ id: existing.id, body }).unwrap();
    } else {
      await createCms(body).unwrap();
    }
    await handleSyncWebsite(true);
  };

  if (settingsLoading || cmsLoading) {
    return (
      <div className="space-y-4">
        <ATMSkeleton className="h-14 w-72" />
        <ATMSkeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Website Studio & Live Customizer"
        subtitle="Customize every section, contact channel, navigation menu, gallery, and legal page on travelinkedd-next without editing code."
        breadcrumbs={[{ label: 'Operations & Content' }, { label: 'Website Studio' }]}
        actions={
          <div className="flex flex-wrap gap-2">
            <ATMButton
              variant="outline"
              leftIcon={<RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />}
              onClick={() => handleSyncWebsite(false)}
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

      {/* Animated Studio Section Switcher */}
      <div className="flex flex-wrap gap-1 bg-surface border border-line rounded-lg p-1 w-full sm:w-fit">
        {[
          { id: 'identity' as StudioTab, label: 'Brand, Contact & Social', icon: Globe },
          { id: 'homepage' as StudioTab, label: 'Hero & Homepage Sections', icon: Layers },
          { id: 'navigation' as StudioTab, label: 'Navbar & Mega-Menu', icon: Navigation },
          { id: 'pages' as StudioTab, label: 'About, Founder & Legal', icon: FileText },
          { id: 'gallery' as StudioTab, label: 'Photography & Glimpses', icon: ImageIcon },
          { id: 'toggles' as StudioTab, label: 'Sections & Toggles', icon: SlidersHorizontal },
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
                  layoutId="studio-tab-pill"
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

      {/* TAB 1: BRAND, CONTACT & SOCIAL SETTINGS */}
      {activeTab === 'identity' && (
        <div className="saas-card p-5 sm:p-6">
          <Formik
            enableReinitialize
            initialValues={{
              BrandName: settingsMap.BrandName || 'Travelinkedd',
              CompanyLegalName: settingsMap.CompanyLegalName || 'Travelinkedd Odysseys LLP',
              PartnerBadge: settingsMap.PartnerBadge || '',
              Tagline: settingsMap.Tagline || '',
              Description: settingsMap.Description || '',
              GstNumber: settingsMap.GstNumber || '',
              AnnouncementBanner: settingsMap.AnnouncementBanner || '',
              ContactPhone: settingsMap.ContactPhone || '',
              WhatsappIndia: settingsMap.WhatsappIndia || '',
              WhatsappUS: settingsMap.WhatsappUS || '',
              ContactEmail: settingsMap.ContactEmail || '',
              SupportEmail: settingsMap.SupportEmail || '',
              OfficeAddress: settingsMap.OfficeAddress || '',
              FounderName: settingsMap.FounderName || '',
              FounderAlias: settingsMap.FounderAlias || '',
              FounderTitle: settingsMap.FounderTitle || '',
              FounderQuote:
                settingsMap.FounderQuote ||
                'It’s not just about the destination—it’s about the premium experience, safety, and camaraderie of getting there.',
              FounderImage: settingsMap.FounderImage || '',
              FounderYoutubeId: settingsMap.FounderYoutubeId || '',
              BrandLogoUrl: settingsMap.BrandLogoUrl || '/images/logo/logo-travelinkedd.svg',
              ExperienceYears: settingsMap.ExperienceYears || '22',
              CopyrightYear: settingsMap.CopyrightYear || '2026',
              HeaderCtaLabel: settingsMap.HeaderCtaLabel || 'Plan Your Trip',
              HeaderCtaHref: settingsMap.HeaderCtaHref || '/booking/kyrgyzstan-winter-4x4-expedition',
              ClosingCtaEyebrow: settingsMap.ClosingCtaEyebrow || 'Begin Your Journey',
              ClosingCtaTitle: settingsMap.ClosingCtaTitle || 'Your Next Great Expedition Starts Here.',
              ClosingCtaDescription:
                settingsMap.ClosingCtaDescription ||
                'Join our small-group motorcycle and 4WD self-drive convoys or let our expedition desk design a private departure tailored to your dates.',
              ClosingCtaPrimaryLabel: settingsMap.ClosingCtaPrimaryLabel || 'Explore Expeditions',
              ClosingCtaPrimaryHref: settingsMap.ClosingCtaPrimaryHref || '/expeditions',
              ClosingCtaSecondaryLabel: settingsMap.ClosingCtaSecondaryLabel || 'Plan Your Journey',
              ClosingCtaSecondaryHref: settingsMap.ClosingCtaSecondaryHref || '/contact',
              AboutSectionImage: settingsMap.AboutSectionImage || '/images/hero/intro-expeditions.png',
              AboutVideoPoster: settingsMap.AboutVideoPoster || '/images/hero/himalaya-trek.jpg',
              TestimonialsBackdropImage: settingsMap.TestimonialsBackdropImage || '/images/expeditions/pangong.jpg',
              SocialInstagram: settingsMap.SocialInstagram || '',
              SocialFacebook: settingsMap.SocialFacebook || '',
              SocialYoutube: settingsMap.SocialYoutube || '',
              SocialLinkedin: settingsMap.SocialLinkedin || '',
            }}
            onSubmit={async (values, { setSubmitting }) => {
              const websiteKeys = new Set([
                'FounderName',
                'FounderAlias',
                'FounderTitle',
                'FounderQuote',
                'FounderImage',
                'FounderYoutubeId',
                'AnnouncementBanner',
                'BrandLogoUrl',
                'ExperienceYears',
                'CopyrightYear',
                'HeaderCtaLabel',
                'HeaderCtaHref',
                'ClosingCtaEyebrow',
                'ClosingCtaTitle',
                'ClosingCtaDescription',
                'ClosingCtaPrimaryLabel',
                'ClosingCtaPrimaryHref',
                'ClosingCtaSecondaryLabel',
                'ClosingCtaSecondaryHref',
                'AboutSectionImage',
                'AboutVideoPoster',
                'TestimonialsBackdropImage',
              ]);
              const socialKeys = new Set([
                'SocialInstagram',
                'SocialFacebook',
                'SocialYoutube',
                'SocialLinkedin',
              ]);
              try {
                for (const [key, value] of Object.entries(values)) {
                  const section = socialKeys.has(key)
                    ? 'Social'
                    : websiteKeys.has(key)
                      ? 'Website'
                      : 'General';
                  if (settingsMap[key] !== value) {
                    await upsertSetting({
                      section,
                      key,
                      value,
                      isSecret: false,
                      description: `Website Studio: ${key}`,
                    }).unwrap();
                  }
                }
                await handleSyncWebsite(true);
                toast.success('Website identity & contact settings published.');
              } catch (err) {
                toast.error(extractApiError(err).message);
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {({ values, handleChange, setFieldValue, isSubmitting }) => (
              <Form className="space-y-6">
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <ATMTextField label="Brand Name" name="BrandName" value={values.BrandName} onChange={handleChange} />
                  <ATMTextField label="Registered Legal Name" name="CompanyLegalName" value={values.CompanyLegalName} onChange={handleChange} />
                  <ATMTextField label="Partner Badge" name="PartnerBadge" value={values.PartnerBadge} onChange={handleChange} />
                  <ATMTextField label="GST Number" name="GstNumber" value={values.GstNumber} onChange={handleChange} />
                  <ATMTextField label="Site Tagline" name="Tagline" value={values.Tagline} onChange={handleChange} />
                  <ATMTextField label="Top Utility / Announcement Banner" name="AnnouncementBanner" value={values.AnnouncementBanner} onChange={handleChange} />
                </div>

                <ATMTextarea label="Meta Description" name="Description" rows={2} value={values.Description} onChange={handleChange} />

                <div className="pt-4 border-t border-line">
                  <h3 className="text-sm font-semibold text-ink mb-3">Contact, Desk & Registered Address</h3>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <ATMTextField label="Primary Phone" name="ContactPhone" value={values.ContactPhone} onChange={handleChange} />
                    <ATMTextField label="WhatsApp (India)" name="WhatsappIndia" value={values.WhatsappIndia} onChange={handleChange} />
                    <ATMTextField label="WhatsApp (International / US)" name="WhatsappUS" value={values.WhatsappUS} onChange={handleChange} />
                    <ATMTextField label="Primary Email" name="ContactEmail" value={values.ContactEmail} onChange={handleChange} />
                    <ATMTextField label="Support Email" name="SupportEmail" value={values.SupportEmail} onChange={handleChange} />
                  </div>
                  <div className="mt-4">
                    <ATMTextarea label="Office Address" name="OfficeAddress" rows={2} value={values.OfficeAddress} onChange={handleChange} />
                  </div>
                </div>

                <div className="pt-4 border-t border-line">
                  <h3 className="text-sm font-semibold text-ink mb-3">Founder & Social Channels</h3>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <ATMTextField label="Founder Name" name="FounderName" value={values.FounderName} onChange={handleChange} />
                    <ATMTextField label="Founder Alias" name="FounderAlias" value={values.FounderAlias} onChange={handleChange} />
                    <ATMTextField label="Founder Title" name="FounderTitle" value={values.FounderTitle} onChange={handleChange} />
                    <ATMTextField label="Founder Feature YouTube ID" name="FounderYoutubeId" value={values.FounderYoutubeId} onChange={handleChange} />
                    <ATMTextField label="Experience Counter (Years)" name="ExperienceYears" type="number" value={values.ExperienceYears} onChange={handleChange} />
                    <ATMTextField label="Instagram URL" name="SocialInstagram" value={values.SocialInstagram} onChange={handleChange} />
                    <ATMTextField label="Facebook URL" name="SocialFacebook" value={values.SocialFacebook} onChange={handleChange} />
                    <ATMTextField label="YouTube URL" name="SocialYoutube" value={values.SocialYoutube} onChange={handleChange} />
                    <ATMTextField label="LinkedIn URL" name="SocialLinkedin" value={values.SocialLinkedin} onChange={handleChange} />
                  </div>
                  <div className="mt-4">
                    <ATMTextarea
                      label="Founder Quote (Displayed on Founder Page)"
                      name="FounderQuote"
                      rows={2}
                      value={values.FounderQuote}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4 mt-4">
                    {[
                      { name: 'FounderImage', label: 'Founder Portrait Image', value: values.FounderImage },
                      { name: 'BrandLogoUrl', label: 'Brand Logo URL', value: values.BrandLogoUrl },
                      { name: 'AboutSectionImage', label: 'About Us Page Image', value: values.AboutSectionImage },
                      { name: 'AboutVideoPoster', label: 'Homepage Video Film Poster', value: values.AboutVideoPoster },
                      { name: 'TestimonialsBackdropImage', label: 'Testimonials Section Backdrop', value: values.TestimonialsBackdropImage },
                    ].map((imgField) => (
                      <div key={imgField.name} className="flex items-end gap-2">
                        <div className="flex-1">
                          <ATMTextField label={imgField.label} name={imgField.name} value={imgField.value} onChange={handleChange} />
                        </div>
                        <ATMButton
                          type="button"
                          variant="outline"
                          leftIcon={<ImageIcon className="h-3.5 w-3.5" />}
                          onClick={() => openImagePicker((url) => setFieldValue(imgField.name, url), 'brand')}
                        >
                          Pick
                        </ATMButton>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-line space-y-4">
                  <div>
                    <h3 className="text-sm font-semibold text-ink">Header CTA, Footer Year &amp; Closing Conversion Band</h3>
                    <p className="text-xs text-muted mt-0.5">
                      Control the primary Navbar button, footer copyright year, and the pre-footer CTA banner on the homepage.
                    </p>
                  </div>
                  <div className="grid md:grid-cols-3 gap-4">
                    <ATMTextField label="Header CTA Label" name="HeaderCtaLabel" value={values.HeaderCtaLabel} onChange={handleChange} />
                    <ATMTextField label="Header CTA Link" name="HeaderCtaHref" value={values.HeaderCtaHref} onChange={handleChange} />
                    <ATMTextField label="Footer Copyright Year" name="CopyrightYear" value={values.CopyrightYear} onChange={handleChange} />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <ATMTextField label="Closing Banner Eyebrow" name="ClosingCtaEyebrow" value={values.ClosingCtaEyebrow} onChange={handleChange} />
                    <ATMTextField label="Closing Banner Headline" name="ClosingCtaTitle" value={values.ClosingCtaTitle} onChange={handleChange} />
                  </div>
                  <ATMTextarea label="Closing Banner Description" name="ClosingCtaDescription" rows={2} value={values.ClosingCtaDescription} onChange={handleChange} />
                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <ATMTextField label="Primary Button Label" name="ClosingCtaPrimaryLabel" value={values.ClosingCtaPrimaryLabel} onChange={handleChange} />
                    <ATMTextField label="Primary Button Link" name="ClosingCtaPrimaryHref" value={values.ClosingCtaPrimaryHref} onChange={handleChange} />
                    <ATMTextField label="Secondary Button Label" name="ClosingCtaSecondaryLabel" value={values.ClosingCtaSecondaryLabel} onChange={handleChange} />
                    <ATMTextField label="Secondary Button Link" name="ClosingCtaSecondaryHref" value={values.ClosingCtaSecondaryHref} onChange={handleChange} />
                  </div>
                </div>

                <div className="flex justify-end">
                  <ATMButton type="submit" isLoading={isSubmitting} leftIcon={<Save className="h-4 w-4" />}>
                    Save & Publish Identity
                  </ATMButton>
                </div>
              </Form>
            )}
          </Formik>
        </div>
      )}

      {/* TAB 2: HOMEPAGE HERO, SLIDES & SPECIALS */}
      {activeTab === 'homepage' && (
        <div className="space-y-6">
          <div className="saas-card p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-ink">Homepage Hero Banner & Category Pillars</h3>
                <p className="text-xs text-muted">Controls the full-bleed hero headline, subtitle, CTAs, slideshow photography, and the 3 pillar shortcuts.</p>
              </div>
              <ATMBadge variant="success">Live Published</ATMBadge>
            </div>

            <Formik
              enableReinitialize
              initialValues={{
                title: heroEntry?.title || 'Travelinkedd Guided Nepal, Tibet & Himalaya Bike / 4×4 Tours',
                subtitle:
                  heroEntry?.subtitle ||
                  'Luxury motorcycle and 4WD overland expeditions for riders and drivers who seek extraordinary terrain without compromising on comfort.',
                primaryCtaLabel: heroMeta.primaryCtaLabel || 'Explore Expeditions',
                primaryCtaHref: heroMeta.primaryCtaHref || '/expeditions',
                secondaryCtaLabel: heroMeta.secondaryCtaLabel || 'Plan Your Journey',
                secondaryCtaHref: heroMeta.secondaryCtaHref || '/contact',
                backgroundVideoUrl: heroMeta.backgroundVideoUrl || '',
                backgroundVideoPoster: heroMeta.backgroundVideoPoster || '',
                slides: heroMeta.slides ?? [],
                formatPanels:
                  heroMeta.formatPanels && heroMeta.formatPanels.length > 0
                    ? heroMeta.formatPanels
                    : DEFAULT_FORMAT_PANELS,
              }}
              onSubmit={async (values, { setSubmitting }) => {
                try {
                  await saveCmsSection(
                    heroEntry,
                    { contentType: 'HomepageSection', slug: 'hero-main', displayOrder: 1 },
                    {
                      title: values.title,
                      subtitle: values.subtitle,
                      summary: values.primaryCtaLabel,
                      metadataJson: JSON.stringify({
                        primaryCtaLabel: values.primaryCtaLabel,
                        primaryCtaHref: values.primaryCtaHref,
                        secondaryCtaLabel: values.secondaryCtaLabel,
                        secondaryCtaHref: values.secondaryCtaHref,
                        backgroundVideoUrl: values.backgroundVideoUrl.trim() || undefined,
                        backgroundVideoPoster: values.backgroundVideoPoster.trim() || undefined,
                        slides: values.slides,
                        pillars: heroMeta.pillars ?? [],
                        formatPanels: values.formatPanels,
                      }),
                    }
                  );
                  toast.success('Hero banner, video & format panels published to live website.');
                } catch (err) {
                  toast.error(extractApiError(err).message);
                } finally {
                  setSubmitting(false);
                }
              }}
            >
              {({ values, handleChange, setFieldValue, isSubmitting }) => (
                <Form className="space-y-5">
                  <ATMTextField label="Hero Main Headline (H1)" name="title" requiredMark value={values.title} onChange={handleChange} />
                  <ATMTextarea label="Hero Supporting Subtitle" name="subtitle" rows={2} value={values.subtitle} onChange={handleChange} />

                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <ATMTextField label="Primary CTA Text" name="primaryCtaLabel" value={values.primaryCtaLabel} onChange={handleChange} />
                    <ATMTextField label="Primary CTA Link" name="primaryCtaHref" value={values.primaryCtaHref} onChange={handleChange} />
                    <ATMTextField label="Secondary CTA Text" name="secondaryCtaLabel" value={values.secondaryCtaLabel} onChange={handleChange} />
                    <ATMTextField label="Secondary CTA Link" name="secondaryCtaHref" value={values.secondaryCtaHref} onChange={handleChange} />
                  </div>

                  {/* Ambient Hero Video Controls */}
                  <div className="p-3.5 rounded-lg border border-line bg-ivory/40 space-y-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-ink">
                        Optional Ambient Hero Video Loop (MP4 / WebM)
                      </p>
                      <p className="text-[11px] text-muted mt-0.5">
                        Leave empty to use the high-resolution photo slideshow below. When set, plays muted &amp; looped with the poster image fallback.
                      </p>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div className="flex items-end gap-2">
                        <div className="flex-1">
                          <ATMTextField
                            label="Background Video URL"
                            name="backgroundVideoUrl"
                            placeholder="/api/v1/public/media/... or https://..."
                            value={values.backgroundVideoUrl}
                            onChange={handleChange}
                          />
                        </div>
                        <ATMButton
                          type="button"
                          variant="outline"
                          leftIcon={<Film className="h-3.5 w-3.5" />}
                          onClick={() =>
                            openVideoPicker((url) => setFieldValue('backgroundVideoUrl', url), 'hero-video')
                          }
                        >
                          Pick Video
                        </ATMButton>
                      </div>
                      <div className="flex items-end gap-2">
                        <div className="flex-1">
                          <ATMTextField
                            label="Video Poster Image"
                            name="backgroundVideoPoster"
                            placeholder="/images/hero/ladakh-hero.jpg"
                            value={values.backgroundVideoPoster}
                            onChange={handleChange}
                          />
                        </div>
                        <ATMButton
                          type="button"
                          variant="outline"
                          leftIcon={<ImageIcon className="h-3.5 w-3.5" />}
                          onClick={() =>
                            openImagePicker((url) => setFieldValue('backgroundVideoPoster', url), 'hero')
                          }
                        >
                          Pick
                        </ATMButton>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted">
                        Hero Slideshow Banners ({values.slides.length})
                      </label>
                      <ATMButton
                        size="sm"
                        variant="outline"
                        leftIcon={<Plus className="h-3.5 w-3.5" />}
                        onClick={() =>
                          setFieldValue('slides', [
                            ...values.slides,
                            { src: '/images/expeditions/ladakh.jpg', alt: 'Travelinkedd Expedition', label: 'New Route' },
                          ])
                        }
                      >
                        Add Slide
                      </ATMButton>
                    </div>
                    {values.slides.map((slide, idx) => (
                      <div key={idx} className="grid sm:grid-cols-12 gap-2 items-center bg-ivory/40 p-2.5 rounded-lg border border-line">
                        <div className="sm:col-span-4 flex items-center gap-1.5">
                          <img
                            src={resolvePublicAssetPreviewUrl(slide.src)}
                            alt={slide.label}
                            className="h-9 w-12 rounded object-cover border border-line shrink-0 bg-ink/10"
                          />
                          <ATMInput
                            placeholder="Image Path / URL"
                            value={slide.src}
                            onChange={(e) => {
                              const next = [...values.slides];
                              next[idx] = { ...next[idx], src: e.target.value };
                              setFieldValue('slides', next);
                            }}
                          />
                          <ATMButton
                            type="button"
                            variant="outline"
                            size="sm"
                            title="Pick Image"
                            onClick={() =>
                              openImagePicker((url) => {
                                const next = [...values.slides];
                                next[idx] = { ...next[idx], src: url };
                                setFieldValue('slides', next);
                              }, 'hero')
                            }
                          >
                            <ImageIcon className="h-3.5 w-3.5" />
                          </ATMButton>
                        </div>
                        <div className="sm:col-span-3">
                          <ATMInput
                            placeholder="Region Pill Label"
                            value={slide.label}
                            onChange={(e) => {
                              const next = [...values.slides];
                              next[idx] = { ...next[idx], label: e.target.value };
                              setFieldValue('slides', next);
                            }}
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <ATMInput
                            placeholder="Alt Text"
                            value={slide.alt}
                            onChange={(e) => {
                              const next = [...values.slides];
                              next[idx] = { ...next[idx], alt: e.target.value };
                              setFieldValue('slides', next);
                            }}
                          />
                        </div>
                        <div className="sm:col-span-2 flex justify-end gap-0.5">
                          <ATMButton type="button" variant="ghost" size="sm" disabled={idx === 0} onClick={() => setFieldValue('slides', moveItem(values.slides, idx, -1))}>
                            <ArrowUp className="h-3.5 w-3.5" />
                          </ATMButton>
                          <ATMButton type="button" variant="ghost" size="sm" disabled={idx === values.slides.length - 1} onClick={() => setFieldValue('slides', moveItem(values.slides, idx, 1))}>
                            <ArrowDown className="h-3.5 w-3.5" />
                          </ATMButton>
                          <ATMButton
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              setFieldValue(
                                'slides',
                                values.slides.filter((_, i) => i !== idx)
                              )
                            }
                          >
                            <Trash2 className="h-3.5 w-3.5 text-danger" />
                          </ATMButton>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* 4 Expanding Expedition Format Panels */}
                  <div className="space-y-2.5 pt-3 border-t border-line">
                    <div>
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted block">
                        4 Expanding Expedition Format Showcase Panels
                      </label>
                      <p className="text-[11px] text-muted">
                        Powers the interactive expanding photo strip &ldquo;Choose How You Explore&rdquo; on the homepage.
                      </p>
                    </div>
                    {values.formatPanels.map((panel, idx) => (
                      <div key={idx} className="p-3 rounded-lg border border-line bg-ivory/40 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-mono font-semibold text-primary">
                            PANEL {String(idx + 1).padStart(2, '0')}
                          </span>
                          <div className="flex gap-0.5">
                            <ATMButton type="button" variant="ghost" size="sm" disabled={idx === 0} onClick={() => setFieldValue('formatPanels', moveItem(values.formatPanels, idx, -1))}>
                              <ArrowUp className="h-3.5 w-3.5" />
                            </ATMButton>
                            <ATMButton type="button" variant="ghost" size="sm" disabled={idx === values.formatPanels.length - 1} onClick={() => setFieldValue('formatPanels', moveItem(values.formatPanels, idx, 1))}>
                              <ArrowDown className="h-3.5 w-3.5" />
                            </ATMButton>
                          </div>
                        </div>
                        <div className="grid sm:grid-cols-4 gap-2">
                          <ATMInput
                            placeholder="Title"
                            value={panel.title}
                            onChange={(e) => {
                              const next = [...values.formatPanels];
                              next[idx] = { ...next[idx], title: e.target.value };
                              setFieldValue('formatPanels', next);
                            }}
                          />
                          <ATMInput
                            placeholder="Eyebrow"
                            value={panel.eyebrow}
                            onChange={(e) => {
                              const next = [...values.formatPanels];
                              next[idx] = { ...next[idx], eyebrow: e.target.value };
                              setFieldValue('formatPanels', next);
                            }}
                          />
                          <ATMInput
                            placeholder="Badge Tag"
                            value={panel.tag}
                            onChange={(e) => {
                              const next = [...values.formatPanels];
                              next[idx] = { ...next[idx], tag: e.target.value };
                              setFieldValue('formatPanels', next);
                            }}
                          />
                          <ATMInput
                            placeholder="Link Route"
                            value={panel.href}
                            onChange={(e) => {
                              const next = [...values.formatPanels];
                              next[idx] = { ...next[idx], href: e.target.value };
                              setFieldValue('formatPanels', next);
                            }}
                          />
                        </div>
                        <div className="grid sm:grid-cols-12 gap-2 items-center">
                          <div className="sm:col-span-7">
                            <ATMInput
                              placeholder="Short Description"
                              value={panel.subtitle}
                              onChange={(e) => {
                                const next = [...values.formatPanels];
                                next[idx] = { ...next[idx], subtitle: e.target.value };
                                setFieldValue('formatPanels', next);
                              }}
                            />
                          </div>
                          <div className="sm:col-span-5 flex items-center gap-1.5">
                            <img
                              src={resolvePublicAssetPreviewUrl(panel.image)}
                              alt={panel.title}
                              className="h-9 w-12 rounded object-cover border border-line shrink-0 bg-ink/10"
                            />
                            <ATMInput
                              placeholder="Image URL"
                              value={panel.image}
                              onChange={(e) => {
                                const next = [...values.formatPanels];
                                next[idx] = { ...next[idx], image: e.target.value };
                                setFieldValue('formatPanels', next);
                              }}
                            />
                            <ATMButton
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                openImagePicker((url) => {
                                  const next = [...values.formatPanels];
                                  next[idx] = { ...next[idx], image: url };
                                  setFieldValue('formatPanels', next);
                                }, 'hero')
                              }
                            >
                              <ImageIcon className="h-3.5 w-3.5" />
                            </ATMButton>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end">
                    <ATMButton type="submit" isLoading={isSubmitting} leftIcon={<Save className="h-4 w-4" />}>
                      Publish Hero Section
                    </ATMButton>
                  </div>
                </Form>
              )}
            </Formik>
          </div>

          {/* 4 Travelinkedd Specials Cards */}
          <div className="saas-card p-5 sm:p-6 space-y-4">
            <h3 className="text-base font-semibold text-ink">Travelinkedd Specials (4 Why Pillars)</h3>
            <Formik
              enableReinitialize
              initialValues={{
                title: whyEntry?.title || 'Safety, Guidance & Tailored Overland Experiences',
                subtitle: whyEntry?.subtitle || 'Travelinkedd Specials',
                items: whyList,
              }}
              onSubmit={async (values, { setSubmitting }) => {
                try {
                  await saveCmsSection(
                    whyEntry,
                    { contentType: 'HomepageSection', slug: 'home-why-travelinkedd', displayOrder: 2 },
                    {
                      title: values.title,
                      subtitle: values.subtitle,
                      metadataJson: JSON.stringify(values.items),
                    }
                  );
                  toast.success('Travelinkedd Specials cards published.');
                } catch (err) {
                  toast.error(extractApiError(err).message);
                } finally {
                  setSubmitting(false);
                }
              }}
            >
              {({ values, handleChange, setFieldValue, isSubmitting }) => (
                <Form className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <ATMTextField label="Section Eyebrow" name="subtitle" value={values.subtitle} onChange={handleChange} />
                    <ATMTextField label="Section Title" name="title" value={values.title} onChange={handleChange} />
                  </div>
                  <div className="grid md:grid-cols-2 gap-3">
                    {values.items.map((item, idx) => (
                      <div key={idx} className="p-3 rounded-lg border border-line bg-ivory/40 space-y-2">
                        <ATMInput
                          placeholder="Pillar Title"
                          value={item.title}
                          onChange={(e) => {
                            const next = [...values.items];
                            next[idx] = { ...next[idx], title: e.target.value };
                            setFieldValue('items', next);
                          }}
                        />
                        <ATMTextarea
                          rows={2}
                          value={item.desc}
                          onChange={(e) => {
                            const next = [...values.items];
                            next[idx] = { ...next[idx], desc: e.target.value };
                            setFieldValue('items', next);
                          }}
                        />
                        <div className="flex items-center gap-1.5">
                          {item.image && (
                            <img
                              src={resolvePublicAssetPreviewUrl(item.image)}
                              alt={item.title}
                              className="h-9 w-12 rounded object-cover border border-line shrink-0 bg-ink/10"
                            />
                          )}
                          <ATMInput
                            placeholder="Sticky Showcase Image URL (/images/...)"
                            value={item.image || ''}
                            onChange={(e) => {
                              const next = [...values.items];
                              next[idx] = { ...next[idx], image: e.target.value };
                              setFieldValue('items', next);
                            }}
                          />
                          <ATMButton
                            type="button"
                            variant="outline"
                            size="sm"
                            title="Pick Image"
                            onClick={() =>
                              openImagePicker((url) => {
                                const next = [...values.items];
                                next[idx] = { ...next[idx], image: url };
                                setFieldValue('items', next);
                              }, 'hero')
                            }
                          >
                            <ImageIcon className="h-3.5 w-3.5" />
                          </ATMButton>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end">
                    <ATMButton type="submit" isLoading={isSubmitting} leftIcon={<Save className="h-4 w-4" />}>
                      Publish Specials
                    </ATMButton>
                  </div>
                </Form>
              )}
            </Formik>
          </div>

          {/* Circular Story Strip */}
          <div className="saas-card p-5 sm:p-6 space-y-4">
            <h3 className="text-base font-semibold text-ink">Homepage Destination Story Strip</h3>
            <p className="text-xs text-muted">Controls the circular destination highlights strip shown directly beneath the Hero banner.</p>
            <Formik
              enableReinitialize
              initialValues={{ items: storyStripList }}
              onSubmit={async (values, { setSubmitting }) => {
                try {
                  await saveCmsSection(
                    storyStripEntry,
                    { contentType: 'HomepageSection', slug: 'home-story-strip', displayOrder: 4 },
                    {
                      title: 'Quick Destination Stories',
                      subtitle: 'Circular Story Strip',
                      metadataJson: JSON.stringify(values.items),
                    }
                  );
                  toast.success('Homepage Story Strip published.');
                } catch (err) {
                  toast.error(extractApiError(err).message);
                } finally {
                  setSubmitting(false);
                }
              }}
            >
              {({ values, setFieldValue, isSubmitting }) => (
                <Form className="space-y-3">
                  {values.items.map((item, idx) => (
                    <div key={idx} className="grid sm:grid-cols-12 gap-2 items-center p-2.5 rounded-lg border border-line bg-ivory/40">
                      <div className="sm:col-span-3">
                        <ATMInput
                          placeholder="Label (e.g. Ladakh)"
                          value={item.name}
                          onChange={(e) => {
                            const next = [...values.items];
                            next[idx] = { ...next[idx], name: e.target.value };
                            setFieldValue('items', next);
                          }}
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <ATMInput
                          placeholder="Route URL (/expeditions/...)"
                          value={item.href}
                          onChange={(e) => {
                            const next = [...values.items];
                            next[idx] = { ...next[idx], href: e.target.value };
                            setFieldValue('items', next);
                          }}
                        />
                      </div>
                      <div className="sm:col-span-4 flex items-center gap-1.5">
                        <img
                          src={resolvePublicAssetPreviewUrl(item.img)}
                          alt={item.name}
                          className="h-9 w-12 rounded object-cover border border-line shrink-0 bg-ink/10"
                        />
                        <ATMInput
                          placeholder="Image URL"
                          value={item.img}
                          onChange={(e) => {
                            const next = [...values.items];
                            next[idx] = { ...next[idx], img: e.target.value };
                            setFieldValue('items', next);
                          }}
                        />
                        <ATMButton
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            openImagePicker((url) => {
                              const next = [...values.items];
                              next[idx] = { ...next[idx], img: url };
                              setFieldValue('items', next);
                            }, 'destination')
                          }
                        >
                          <ImageIcon className="h-3.5 w-3.5" />
                        </ATMButton>
                      </div>
                      <div className="sm:col-span-2 flex justify-end gap-0.5">
                        <ATMButton type="button" variant="ghost" size="sm" disabled={idx === 0} onClick={() => setFieldValue('items', moveItem(values.items, idx, -1))}>
                          <ArrowUp className="h-3.5 w-3.5" />
                        </ATMButton>
                        <ATMButton type="button" variant="ghost" size="sm" disabled={idx === values.items.length - 1} onClick={() => setFieldValue('items', moveItem(values.items, idx, 1))}>
                          <ArrowDown className="h-3.5 w-3.5" />
                        </ATMButton>
                        <ATMButton
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setFieldValue('items', values.items.filter((_, i) => i !== idx))}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-danger" />
                        </ATMButton>
                      </div>
                    </div>
                  ))}
                  <div className="flex justify-between pt-2">
                    <ATMButton
                      type="button"
                      variant="outline"
                      leftIcon={<Plus className="h-4 w-4" />}
                      onClick={() =>
                        setFieldValue('items', [
                          ...values.items,
                          { name: 'New Region', img: '/images/expeditions/ladakh.jpg', href: '/expeditions' },
                        ])
                      }
                    >
                      Add Story Circle
                    </ATMButton>
                    <ATMButton type="submit" isLoading={isSubmitting} leftIcon={<Save className="h-4 w-4" />}>
                      Publish Story Strip
                    </ATMButton>
                  </div>
                </Form>
              )}
            </Formik>
          </div>

          {/* Clickable Route Marquee Ticker */}
          <div className="saas-card p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-ink">Clickable Route Marquee Ticker</h3>
              <p className="text-xs text-muted">Controls the mid-page scrolling pass ticker placed above the Expedition Route Map.</p>
            </div>
            <Formik
              enableReinitialize
              initialValues={{ items: marqueeList }}
              onSubmit={async (values, { setSubmitting }) => {
                try {
                  await saveCmsSection(
                    marqueeEntry,
                    { contentType: 'HomepageSection', slug: 'home-route-marquee', displayOrder: 8 },
                    {
                      title: 'Route Marquee Stops',
                      metadataJson: JSON.stringify(values.items),
                    }
                  );
                  toast.success('Route marquee ticker published.');
                } catch (err) {
                  toast.error(extractApiError(err).message);
                } finally {
                  setSubmitting(false);
                }
              }}
            >
              {({ values, setFieldValue, isSubmitting }) => (
                <Form className="space-y-3">
                  {values.items.map((stop, idx) => (
                    <div key={idx} className="grid sm:grid-cols-12 gap-2 items-center p-2.5 rounded-lg border border-line bg-ivory/40">
                      <div className="sm:col-span-5">
                        <ATMInput
                          placeholder="KHARDUNG LA • 5,359M"
                          value={stop.label}
                          onChange={(e) => {
                            const next = [...values.items];
                            next[idx] = { ...next[idx], label: e.target.value };
                            setFieldValue('items', next);
                          }}
                        />
                      </div>
                      <div className="sm:col-span-5">
                        <ATMInput
                          placeholder="/expeditions/ladakh-expedition"
                          value={stop.href}
                          onChange={(e) => {
                            const next = [...values.items];
                            next[idx] = { ...next[idx], href: e.target.value };
                            setFieldValue('items', next);
                          }}
                        />
                      </div>
                      <div className="sm:col-span-2 flex justify-end gap-0.5">
                        <ATMButton type="button" variant="ghost" size="sm" disabled={idx === 0} onClick={() => setFieldValue('items', moveItem(values.items, idx, -1))}>
                          <ArrowUp className="h-3.5 w-3.5" />
                        </ATMButton>
                        <ATMButton type="button" variant="ghost" size="sm" disabled={idx === values.items.length - 1} onClick={() => setFieldValue('items', moveItem(values.items, idx, 1))}>
                          <ArrowDown className="h-3.5 w-3.5" />
                        </ATMButton>
                        <ATMButton type="button" variant="ghost" size="sm" onClick={() => setFieldValue('items', values.items.filter((_, i) => i !== idx))}>
                          <Trash2 className="h-3.5 w-3.5 text-danger" />
                        </ATMButton>
                      </div>
                    </div>
                  ))}
                  <div className="flex justify-between pt-2">
                    <ATMButton
                      type="button"
                      variant="outline"
                      leftIcon={<Plus className="h-4 w-4" />}
                      onClick={() =>
                        setFieldValue('items', [
                          ...values.items,
                          { label: 'NEW PASS • HIMALAYA', href: '/expeditions' },
                        ])
                      }
                    >
                      Add Marquee Stop
                    </ATMButton>
                    <ATMButton type="submit" isLoading={isSubmitting} leftIcon={<Save className="h-4 w-4" />}>
                      Publish Route Marquee
                    </ATMButton>
                  </div>
                </Form>
              )}
            </Formik>
          </div>

          {/* Travelinkedd Inbound Carousel */}
          <div className="saas-card p-5 sm:p-6 space-y-4">
            <h3 className="text-base font-semibold text-ink">Travelinkedd Inbound Carousel (India &amp; Nepal)</h3>
            <Formik
              enableReinitialize
              initialValues={{
                title: inboundEntry?.title || 'Curated Journeys Across India & Nepal',
                subtitle: inboundEntry?.subtitle || 'Travelinkedd Inbound',
                summary: inboundEntry?.summary || '',
                items: inboundList,
              }}
              onSubmit={async (values, { setSubmitting }) => {
                try {
                  await saveCmsSection(
                    inboundEntry,
                    { contentType: 'HomepageSection', slug: 'home-inbound-tours', displayOrder: 5 },
                    {
                      title: values.title,
                      subtitle: values.subtitle,
                      summary: values.summary,
                      metadataJson: JSON.stringify(values.items),
                    }
                  );
                  toast.success('Travelinkedd Inbound section published.');
                } catch (err) {
                  toast.error(extractApiError(err).message);
                } finally {
                  setSubmitting(false);
                }
              }}
            >
              {({ values, handleChange, setFieldValue, isSubmitting }) => (
                <Form className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <ATMTextField label="Section Eyebrow" name="subtitle" value={values.subtitle} onChange={handleChange} />
                    <ATMTextField label="Section Heading" name="title" value={values.title} onChange={handleChange} />
                  </div>
                  <ATMTextarea label="Supporting Copy" name="summary" rows={2} value={values.summary} onChange={handleChange} />
                  {values.items.map((item, idx) => (
                    <div key={idx} className="grid sm:grid-cols-12 gap-2 items-center p-2.5 rounded-xl border border-line bg-ivory/40">
                      <div className="sm:col-span-2">
                        <ATMInput
                          placeholder="Country"
                          value={item.country}
                          onChange={(e) => {
                            const next = [...values.items];
                            next[idx] = { ...next[idx], country: e.target.value };
                            setFieldValue('items', next);
                          }}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <ATMInput
                          placeholder="Title"
                          value={item.title}
                          onChange={(e) => {
                            const next = [...values.items];
                            next[idx] = { ...next[idx], title: e.target.value };
                            setFieldValue('items', next);
                          }}
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <ATMInput
                          placeholder="Subtitle"
                          value={item.subtitle}
                          onChange={(e) => {
                            const next = [...values.items];
                            next[idx] = { ...next[idx], subtitle: e.target.value };
                            setFieldValue('items', next);
                          }}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <ATMInput
                          placeholder="Href"
                          value={item.href}
                          onChange={(e) => {
                            const next = [...values.items];
                            next[idx] = { ...next[idx], href: e.target.value };
                            setFieldValue('items', next);
                          }}
                        />
                      </div>
                      <div className="sm:col-span-2 flex items-center gap-1">
                        <img
                          src={resolvePublicAssetPreviewUrl(item.image)}
                          alt={item.title}
                          className="h-8 w-10 rounded object-cover border border-line shrink-0 bg-ink/10"
                        />
                        <ATMInput
                          placeholder="Image"
                          value={item.image}
                          onChange={(e) => {
                            const next = [...values.items];
                            next[idx] = { ...next[idx], image: e.target.value };
                            setFieldValue('items', next);
                          }}
                        />
                        <ATMButton
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            openImagePicker((url) => {
                              const next = [...values.items];
                              next[idx] = { ...next[idx], image: url };
                              setFieldValue('items', next);
                            }, 'destination')
                          }
                        >
                          <ImageIcon className="h-3.5 w-3.5" />
                        </ATMButton>
                      </div>
                      <div className="sm:col-span-1 flex justify-end">
                        <ATMButton
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setFieldValue('items', values.items.filter((_, i) => i !== idx))}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-danger" />
                        </ATMButton>
                      </div>
                    </div>
                  ))}
                  <div className="flex justify-between pt-2">
                    <ATMButton
                      type="button"
                      variant="outline"
                      leftIcon={<Plus className="h-4 w-4" />}
                      onClick={() =>
                        setFieldValue('items', [
                          ...values.items,
                          {
                            country: 'India',
                            title: 'New Region',
                            subtitle: 'Curated self-drive & moto experience',
                            image: '/images/expeditions/rajasthan-full.jpg',
                            href: '/destinations/india',
                          },
                        ])
                      }
                    >
                      Add Inbound Card
                    </ATMButton>
                    <ATMButton type="submit" isLoading={isSubmitting} leftIcon={<Save className="h-4 w-4" />}>
                      Publish Inbound Section
                    </ATMButton>
                  </div>
                </Form>
              )}
            </Formik>
          </div>
        </div>
      )}

      {/* TAB 3: PRIMARY NAVIGATION & MEGA MENU */}
      {activeTab === 'navigation' && (
        <div className="saas-card p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-ink">Header Navigation & Destinations Mega-Menu</h3>
              <p className="text-xs text-muted">Customize header menu labels, URLs, and dropdown destination cards shown across every website page.</p>
            </div>
            <ATMBadge variant="primary">Header Navigation</ATMBadge>
          </div>

          <Formik
            enableReinitialize
            initialValues={{ items: navList }}
            onSubmit={async (values, { setSubmitting }) => {
              try {
                await saveCmsSection(
                  navEntry,
                  { contentType: 'Navigation', slug: 'primary-nav', displayOrder: 1 },
                  {
                    title: 'Primary Navigation',
                    metadataJson: JSON.stringify(values.items),
                  }
                );
                toast.success('Website navigation published.');
              } catch (err) {
                toast.error(extractApiError(err).message);
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {({ values, setFieldValue, isSubmitting }) => (
              <Form className="space-y-4">
                {values.items.map((item, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-line bg-ivory/40 space-y-3">
                    <div className="grid sm:grid-cols-12 gap-2 items-center">
                      <div className="sm:col-span-5">
                        <ATMInput
                          placeholder="Menu Label"
                          value={item.label}
                          onChange={(e) => {
                            const next = [...values.items];
                            next[idx] = { ...next[idx], label: e.target.value };
                            setFieldValue('items', next);
                          }}
                        />
                      </div>
                      <div className="sm:col-span-6">
                        <ATMInput
                          placeholder="Href Route"
                          value={item.href}
                          onChange={(e) => {
                            const next = [...values.items];
                            next[idx] = { ...next[idx], href: e.target.value };
                            setFieldValue('items', next);
                          }}
                        />
                      </div>
                      <div className="sm:col-span-1 flex justify-end">
                        <ATMButton
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setFieldValue(
                              'items',
                              values.items.filter((_, i) => i !== idx)
                            )
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5 text-danger" />
                        </ATMButton>
                      </div>
                    </div>

                    <div className="pl-4 border-l-2 border-primary/25 space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                          Dropdown Links ({item.children?.length ?? 0})
                        </p>
                        <ATMButton
                          size="sm"
                          variant="outline"
                          leftIcon={<Plus className="h-3 w-3" />}
                          onClick={() => {
                            const next = [...values.items];
                            const children = [...(next[idx].children ?? [])];
                            children.push({
                              label: 'New Destination',
                              href: '/expeditions',
                              description: 'Route overview',
                              image: '/images/expeditions/ladakh.jpg',
                            });
                            next[idx] = { ...next[idx], children };
                            setFieldValue('items', next);
                          }}
                        >
                          Add Sub-Link
                        </ATMButton>
                      </div>
                      {(item.children ?? []).map((child, cIdx) => (
                        <div key={cIdx} className="grid sm:grid-cols-12 gap-2 items-center">
                          <div className="sm:col-span-3">
                            <ATMInput
                              placeholder="Title"
                              value={child.label}
                              onChange={(e) => {
                                const next = [...values.items];
                                const children = [...(next[idx].children ?? [])];
                                children[cIdx] = { ...children[cIdx], label: e.target.value };
                                next[idx] = { ...next[idx], children };
                                setFieldValue('items', next);
                              }}
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <ATMInput
                              placeholder="Href"
                              value={child.href}
                              onChange={(e) => {
                                const next = [...values.items];
                                const children = [...(next[idx].children ?? [])];
                                children[cIdx] = { ...children[cIdx], href: e.target.value };
                                next[idx] = { ...next[idx], children };
                                setFieldValue('items', next);
                              }}
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <ATMInput
                              placeholder="Duration / Subtitle"
                              value={child.description || ''}
                              onChange={(e) => {
                                const next = [...values.items];
                                const children = [...(next[idx].children ?? [])];
                                children[cIdx] = { ...children[cIdx], description: e.target.value };
                                next[idx] = { ...next[idx], children };
                                setFieldValue('items', next);
                              }}
                            />
                          </div>
                          <div className="sm:col-span-2 flex items-center gap-1">
                            {child.image && (
                              <img
                                src={resolvePublicAssetPreviewUrl(child.image)}
                                alt={child.label}
                                className="h-8 w-10 rounded object-cover border border-line shrink-0 bg-ink/10"
                              />
                            )}
                            <ATMInput
                              placeholder="Image URL"
                              value={child.image || ''}
                              onChange={(e) => {
                                const next = [...values.items];
                                const children = [...(next[idx].children ?? [])];
                                children[cIdx] = { ...children[cIdx], image: e.target.value };
                                next[idx] = { ...next[idx], children };
                                setFieldValue('items', next);
                              }}
                            />
                            <ATMButton
                              type="button"
                              variant="outline"
                              size="sm"
                              title="Pick Mega-Menu Image"
                              onClick={() =>
                                openImagePicker((url) => {
                                  const next = [...values.items];
                                  const children = [...(next[idx].children ?? [])];
                                  children[cIdx] = { ...children[cIdx], image: url };
                                  next[idx] = { ...next[idx], children };
                                  setFieldValue('items', next);
                                }, 'destination')
                              }
                            >
                              <ImageIcon className="h-3.5 w-3.5" />
                            </ATMButton>
                          </div>
                          <div className="sm:col-span-1 flex justify-end">
                            <ATMButton
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                const next = [...values.items];
                                const children = (next[idx].children ?? []).filter((_, i) => i !== cIdx);
                                next[idx] = { ...next[idx], children };
                                setFieldValue('items', next);
                              }}
                            >
                              <Trash2 className="h-3.5 w-3.5 text-danger" />
                            </ATMButton>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                <div className="flex justify-between pt-2">
                  <ATMButton
                    variant="outline"
                    leftIcon={<Plus className="h-4 w-4" />}
                    onClick={() => setFieldValue('items', [...values.items, { label: 'New Link', href: '/' }])}
                  >
                    Add Top-Level Menu
                  </ATMButton>
                  <ATMButton type="submit" isLoading={isSubmitting} leftIcon={<Save className="h-4 w-4" />}>
                    Publish Navigation
                  </ATMButton>
                </div>
              </Form>
            )}
          </Formik>
        </div>
      )}

      {/* TAB 4: ABOUT, FOUNDER & LEGAL PAGES */}
      {activeTab === 'pages' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-3 space-y-2">
            {editablePages.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPageSlug(p.slug)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                  activePageEntry?.slug === p.slug
                    ? 'bg-primary text-white border-primary shadow-sm'
                    : 'bg-surface border-line text-ink hover:border-primary/50'
                }`}
              >
                <p className="text-xs opacity-75 uppercase tracking-wider">{p.contentType}</p>
                <p className="text-sm font-semibold mt-0.5 truncate">{p.title}</p>
                <p className="text-[11px] opacity-70">/{p.slug}</p>
              </button>
            ))}
          </div>

          <div className="lg:col-span-9 saas-card p-5 sm:p-6">
            {activePageEntry ? (
              <Formik
                enableReinitialize
                initialValues={{
                  title: activePageEntry.title,
                  subtitle: activePageEntry.subtitle ?? '',
                  summary: activePageEntry.summary ?? '',
                  bodyHtml: activePageEntry.bodyHtml ?? '<p></p>',
                  seoTitle: activePageEntry.seoTitle ?? '',
                  seoDescription: activePageEntry.seoDescription ?? '',
                }}
                onSubmit={async (values, { setSubmitting }) => {
                  try {
                    await saveCmsSection(
                      activePageEntry,
                      { contentType: activePageEntry.contentType, slug: activePageEntry.slug, displayOrder: activePageEntry.displayOrder },
                      values
                    );
                    toast.success(`Published '${values.title}' (v${activePageEntry.versionNumber + 1}).`);
                  } catch (err) {
                    toast.error(extractApiError(err).message);
                  } finally {
                    setSubmitting(false);
                  }
                }}
              >
                {({ values, handleChange, setFieldValue, isSubmitting }) => (
                  <Form className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <ATMTextField label="Page Heading" name="title" value={values.title} onChange={handleChange} />
                      <ATMTextField label="Eyebrow / Subtitle" name="subtitle" value={values.subtitle} onChange={handleChange} />
                    </div>
                    <ATMTextarea label="Summary / Intro Lead" name="summary" rows={2} value={values.summary} onChange={handleChange} />
                    <div>
                      <label className="block text-xs font-medium text-ink mb-1.5">Page Content (Rich Editor)</label>
                      <RichTextEditor value={values.bodyHtml} onChange={(html) => setFieldValue('bodyHtml', html)} />
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-line">
                      <ATMTextField label="SEO Title" name="seoTitle" value={values.seoTitle} onChange={handleChange} />
                      <ATMTextField label="SEO Description" name="seoDescription" value={values.seoDescription} onChange={handleChange} />
                    </div>
                    <div className="flex justify-end">
                      <ATMButton type="submit" isLoading={isSubmitting} leftIcon={<Save className="h-4 w-4" />}>
                        Save & Publish Page
                      </ATMButton>
                    </div>
                  </Form>
                )}
              </Formik>
            ) : (
              <p className="text-sm text-muted">Select a website page to edit.</p>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: GALLERY & TOUR GLIMPSES */}
      {activeTab === 'gallery' && (
        <div className="saas-card p-5 sm:p-6 space-y-5">
          <Formik
            enableReinitialize
            initialValues={{
              title: galleryEntry?.title || 'Expedition Photography',
              subtitle: galleryEntry?.subtitle || 'Travel Memories & Tour Glimpses',
              summary: galleryEntry?.summary || '',
              items: galleryList,
            }}
            onSubmit={async (values, { setSubmitting }) => {
              try {
                await saveCmsSection(
                  galleryEntry,
                  { contentType: 'HomepageSection', slug: 'home-gallery', displayOrder: 3 },
                  {
                    title: values.title,
                    subtitle: values.subtitle,
                    summary: values.summary,
                    metadataJson: JSON.stringify(values.items),
                  }
                );
                toast.success('Gallery items published to live website.');
              } catch (err) {
                toast.error(extractApiError(err).message);
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {({ values, handleChange, setFieldValue, isSubmitting }) => (
              <Form className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <ATMTextField label="Gallery Heading" name="title" value={values.title} onChange={handleChange} />
                  <ATMTextField label="Gallery Eyebrow" name="subtitle" value={values.subtitle} onChange={handleChange} />
                </div>
                <ATMTextarea label="Gallery Description" name="summary" rows={2} value={values.summary} onChange={handleChange} />

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {values.items.map((item, idx) => (
                    <div key={idx} className="p-3 rounded-xl border border-line bg-ivory/40 space-y-2.5">
                      <div className="relative aspect-[16/10] rounded-lg overflow-hidden bg-ink/10">
                        <img
                          src={resolvePublicAssetPreviewUrl(item.src)}
                          alt={item.caption}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <ATMInput
                        placeholder="Caption"
                        value={item.caption}
                        onChange={(e) => {
                          const next = [...values.items];
                          next[idx] = { ...next[idx], caption: e.target.value };
                          setFieldValue('items', next);
                        }}
                      />
                      <div className="flex gap-1.5">
                        <ATMInput
                          placeholder="/images/..."
                          value={item.src}
                          onChange={(e) => {
                            const next = [...values.items];
                            next[idx] = { ...next[idx], src: e.target.value };
                            setFieldValue('items', next);
                          }}
                        />
                        <ATMButton
                          type="button"
                          variant="outline"
                          size="sm"
                          title="Pick Image"
                          onClick={() =>
                            openImagePicker((url) => {
                              const next = [...values.items];
                              next[idx] = { ...next[idx], src: url };
                              setFieldValue('items', next);
                            }, 'gallery')
                          }
                        >
                          <ImageIcon className="h-3.5 w-3.5" />
                        </ATMButton>
                        <ATMButton type="button" variant="ghost" size="sm" disabled={idx === 0} onClick={() => setFieldValue('items', moveItem(values.items, idx, -1))}>
                          <ArrowUp className="h-3.5 w-3.5" />
                        </ATMButton>
                        <ATMButton type="button" variant="ghost" size="sm" disabled={idx === values.items.length - 1} onClick={() => setFieldValue('items', moveItem(values.items, idx, 1))}>
                          <ArrowDown className="h-3.5 w-3.5" />
                        </ATMButton>
                        <ATMButton
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setFieldValue(
                              'items',
                              values.items.filter((_, i) => i !== idx)
                            )
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5 text-danger" />
                        </ATMButton>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between pt-2">
                  <ATMButton
                    variant="outline"
                    leftIcon={<Plus className="h-4 w-4" />}
                    onClick={() =>
                      setFieldValue('items', [
                        ...values.items,
                        { src: '/images/gallery/exp-1.webp', caption: 'New Expedition Memory' },
                      ])
                    }
                  >
                    Add Photo Card
                  </ATMButton>
                  <ATMButton type="submit" isLoading={isSubmitting} leftIcon={<Save className="h-4 w-4" />}>
                    Publish Gallery
                  </ATMButton>
                </div>
              </Form>
            )}
          </Formik>
        </div>
      )}

      {activeTab === 'gallery' && (
        <div className="saas-card p-5 sm:p-6 space-y-5">
          <div>
            <h3 className="text-base font-semibold text-ink">Catch a Glimpse Presentation Deck</h3>
            <p className="text-xs text-muted">Slides shown when visitors click &ldquo;Catch a Glimpse Deck&rdquo; on the Homepage.</p>
          </div>
          <Formik
            enableReinitialize
            initialValues={{ items: glimpseDeckList }}
            onSubmit={async (values, { setSubmitting }) => {
              try {
                await saveCmsSection(
                  glimpseDeckEntry,
                  { contentType: 'HomepageSection', slug: 'home-glimpse-deck', displayOrder: 6 },
                  {
                    title: 'Catch a Glimpse Presentation Deck',
                    subtitle: 'Our Expeditions Presentation',
                    metadataJson: JSON.stringify(values.items),
                  }
                );
                toast.success('Glimpse presentation deck published.');
              } catch (err) {
                toast.error(extractApiError(err).message);
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {({ values, setFieldValue, isSubmitting }) => (
              <Form className="space-y-4">
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {values.items.map((slide, idx) => (
                    <div key={idx} className="p-3 rounded-xl border border-line bg-ivory/40 space-y-2">
                      <div className="relative aspect-[16/9] rounded-lg overflow-hidden bg-ink/10">
                        <img src={resolvePublicAssetPreviewUrl(slide.src)} alt={slide.title} className="w-full h-full object-cover" />
                      </div>
                      <ATMInput
                        placeholder="Slide Title"
                        value={slide.title}
                        onChange={(e) => {
                          const next = [...values.items];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setFieldValue('items', next);
                        }}
                      />
                      <div className="flex gap-1.5">
                        <ATMInput
                          placeholder="Image URL"
                          value={slide.src}
                          onChange={(e) => {
                            const next = [...values.items];
                            next[idx] = { ...next[idx], src: e.target.value };
                            setFieldValue('items', next);
                          }}
                        />
                        <ATMButton
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            openImagePicker((url) => {
                              const next = [...values.items];
                              next[idx] = { ...next[idx], src: url };
                              setFieldValue('items', next);
                            }, 'gallery')
                          }
                        >
                          <ImageIcon className="h-3.5 w-3.5" />
                        </ATMButton>
                        <ATMButton
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setFieldValue('items', values.items.filter((_, i) => i !== idx))}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-danger" />
                        </ATMButton>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between pt-2">
                  <ATMButton
                    type="button"
                    variant="outline"
                    leftIcon={<Plus className="h-4 w-4" />}
                    onClick={() =>
                      setFieldValue('items', [
                        ...values.items,
                        { src: '/images/gallery/deck-2.jpg', title: `Travelinkedd Expeditions — Slide ${values.items.length + 1}` },
                      ])
                    }
                  >
                    Add Deck Slide
                  </ATMButton>
                  <ATMButton type="submit" isLoading={isSubmitting} leftIcon={<Save className="h-4 w-4" />}>
                    Publish Presentation Deck
                  </ATMButton>
                </div>
              </Form>
            )}
          </Formik>
        </div>
      )}

      {activeTab === 'gallery' && (
        <div className="saas-card p-5 sm:p-6 space-y-5">
          <div>
            <h3 className="text-base font-semibold text-ink">Travel Memories — Past Convoys Archive</h3>
            <p className="text-xs text-muted">Controls the past expedition cards shown on /travel-memories.</p>
          </div>
          <Formik
            enableReinitialize
            initialValues={{
              title: memoriesEntry?.title || 'Inspiring Stories & Travel Memories',
              subtitle: memoriesEntry?.subtitle || 'Travelinkedd Expeditions',
              summary: memoriesEntry?.summary || '',
              items: memoriesList,
            }}
            onSubmit={async (values, { setSubmitting }) => {
              try {
                await saveCmsSection(
                  memoriesEntry,
                  { contentType: 'HomepageSection', slug: 'home-travel-memories', displayOrder: 7 },
                  {
                    title: values.title,
                    subtitle: values.subtitle,
                    summary: values.summary,
                    metadataJson: JSON.stringify(values.items),
                  }
                );
                toast.success('Travel Memories past expeditions published.');
              } catch (err) {
                toast.error(extractApiError(err).message);
              } finally {
                setSubmitting(false);
              }
            }}
          >
            {({ values, handleChange, setFieldValue, isSubmitting }) => (
              <Form className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-3">
                  <ATMTextField label="Page Eyebrow" name="subtitle" value={values.subtitle} onChange={handleChange} />
                  <ATMTextField label="Page Heading" name="title" value={values.title} onChange={handleChange} />
                </div>
                <ATMTextarea label="Page Description" name="summary" rows={2} value={values.summary} onChange={handleChange} />
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {values.items.map((item, idx) => (
                    <div key={idx} className="p-3 rounded-xl border border-line bg-ivory/40 space-y-2">
                      <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-ink/10">
                        <img src={resolvePublicAssetPreviewUrl(item.image)} alt={item.title} className="w-full h-full object-cover" />
                      </div>
                      <ATMInput
                        placeholder="Past Trip Title"
                        value={item.title}
                        onChange={(e) => {
                          const next = [...values.items];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setFieldValue('items', next);
                        }}
                      />
                      <div className="flex gap-1">
                        <ATMInput
                          placeholder="Image URL"
                          value={item.image}
                          onChange={(e) => {
                            const next = [...values.items];
                            next[idx] = { ...next[idx], image: e.target.value };
                            setFieldValue('items', next);
                          }}
                        />
                        <ATMButton
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            openImagePicker((url) => {
                              const next = [...values.items];
                              next[idx] = { ...next[idx], image: url };
                              setFieldValue('items', next);
                            }, 'gallery')
                          }
                        >
                          <ImageIcon className="h-3.5 w-3.5" />
                        </ATMButton>
                        <ATMButton
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setFieldValue('items', values.items.filter((_, i) => i !== idx))}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-danger" />
                        </ATMButton>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between pt-2">
                  <ATMButton
                    type="button"
                    variant="outline"
                    leftIcon={<Plus className="h-4 w-4" />}
                    onClick={() =>
                      setFieldValue('items', [
                        ...values.items,
                        { title: 'New Expedition Memory', image: '/images/gallery/exp-1.webp' },
                      ])
                    }
                  >
                    Add Memory Card
                  </ATMButton>
                  <ATMButton type="submit" isLoading={isSubmitting} leftIcon={<Save className="h-4 w-4" />}>
                    Publish Travel Memories
                  </ATMButton>
                </div>
              </Form>
            )}
          </Formik>
        </div>
      )}

      {/* TAB 6: SECTIONS & FEATURE TOGGLES */}
      {activeTab === 'toggles' && (
        <WebsiteTogglesTab
          settingsMap={settingsMap}
          onSaved={async () => {
            await handleSyncWebsite(true);
          }}
        />
      )}

      <MediaPickerModal
        open={Boolean(pickerState)}
        onClose={() => setPickerState(null)}
        acceptMode={pickerState?.mode ?? 'image'}
        uploadCategory={pickerState?.category ?? 'hero'}
        onSelect={(url) => {
          if (pickerState) pickerState.cb(url);
        }}
      />
    </div>
  );
};
