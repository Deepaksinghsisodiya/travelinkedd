import React, { useMemo, useState } from 'react';
import { Formik, Form } from 'formik';
import {
  ExternalLink,
  FileText,
  Globe,
  Image as ImageIcon,
  Layers,
  Navigation,
  Plus,
  RefreshCw,
  Save,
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
import { extractApiError } from '@/utils/apiError';
import { getPublicWebsiteUrl, triggerWebsiteRevalidate } from '@/utils/websiteSync';
import {
  useCreateCmsEntryMutation,
  useGetCmsEntriesQuery,
  useGetSettingsQuery,
  useUpdateCmsEntryMutation,
  useUpsertSettingMutation,
} from '@/redux/services/cmsOperationsSystemApi';
import type { CmsEntryDto } from '@/types/cmsOperationsSystem';
import type { PublicationStatus } from '@/types/catalog';

type StudioTab = 'identity' | 'homepage' | 'navigation' | 'pages' | 'gallery';

interface HeroMetadata {
  primaryCtaLabel?: string;
  primaryCtaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  slides?: Array<{ src: string; alt: string; label: string }>;
  pillars?: Array<{ title: string; subtitle: string; href: string }>;
}

interface WhyItem {
  title: string;
  desc: string;
}

interface GalleryItem {
  src: string;
  caption: string;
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

export const WebsiteBuilderPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<StudioTab>('identity');
  const [syncing, setSyncing] = useState(false);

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
  const navList = safeParseJson<NavItemConfig[]>(navEntry?.metadataJson, []);

  const saveCmsSection = async (
    existing: CmsEntryDto | undefined,
    fallback: { contentType: string; slug: string; displayOrder: number },
    patch: { title: string; subtitle?: string; summary?: string; bodyHtml?: string; metadataJson?: string }
  ) => {
    const body = {
      contentType: existing?.contentType ?? fallback.contentType,
      slug: existing?.slug ?? fallback.slug,
      title: patch.title,
      subtitle: patch.subtitle ?? existing?.subtitle ?? '',
      summary: patch.summary ?? existing?.summary ?? '',
      bodyHtml: patch.bodyHtml ?? existing?.bodyHtml ?? '<p></p>',
      metadataJson: patch.metadataJson ?? existing?.metadataJson ?? undefined,
      seoTitle: existing?.seoTitle ?? undefined,
      seoDescription: existing?.seoDescription ?? undefined,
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

      {/* Modern Studio Navigation Bar */}
      <div className="flex flex-wrap gap-1.5 bg-surface border border-line rounded-2xl p-1.5 w-fit shadow-xs">
        {[
          { id: 'identity' as StudioTab, label: 'Brand, Contact & Social', icon: Globe },
          { id: 'homepage' as StudioTab, label: 'Hero & Homepage Sections', icon: Layers },
          { id: 'navigation' as StudioTab, label: 'Navbar & Mega-Menu', icon: Navigation },
          { id: 'pages' as StudioTab, label: 'About, Founder & Legal', icon: FileText },
          { id: 'gallery' as StudioTab, label: 'Photography & Glimpses', icon: ImageIcon },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-all ${
                active
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-muted hover:text-ink hover:bg-ivory'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: BRAND, CONTACT & SOCIAL SETTINGS */}
      {activeTab === 'identity' && (
        <div className="bg-surface border border-line rounded-2xl p-6 shadow-xs">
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
              FounderImage: settingsMap.FounderImage || '',
              FounderYoutubeId: settingsMap.FounderYoutubeId || '',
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
                'FounderImage',
                'FounderYoutubeId',
                'AnnouncementBanner',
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
            {({ values, handleChange, isSubmitting }) => (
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
                    <ATMTextField label="Founder Portrait URL" name="FounderImage" value={values.FounderImage} onChange={handleChange} />
                    <ATMTextField label="Founder Feature YouTube ID" name="FounderYoutubeId" value={values.FounderYoutubeId} onChange={handleChange} />
                    <ATMTextField label="Instagram URL" name="SocialInstagram" value={values.SocialInstagram} onChange={handleChange} />
                    <ATMTextField label="Facebook URL" name="SocialFacebook" value={values.SocialFacebook} onChange={handleChange} />
                    <ATMTextField label="YouTube URL" name="SocialYoutube" value={values.SocialYoutube} onChange={handleChange} />
                    <ATMTextField label="LinkedIn URL" name="SocialLinkedin" value={values.SocialLinkedin} onChange={handleChange} />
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
          <div className="bg-surface border border-line rounded-2xl p-6 space-y-5 shadow-xs">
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
                slides: heroMeta.slides ?? [],
                pillars: heroMeta.pillars ?? [],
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
                        slides: values.slides,
                        pillars: values.pillars,
                      }),
                    }
                  );
                  toast.success('Hero banner & pillars published to live website.');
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
                      <div key={idx} className="grid sm:grid-cols-12 gap-2 items-center bg-ivory/40 p-2.5 rounded-xl border border-line">
                        <div className="sm:col-span-4">
                          <ATMInput
                            placeholder="Image Path / URL"
                            value={slide.src}
                            onChange={(e) => {
                              const next = [...values.slides];
                              next[idx] = { ...next[idx], src: e.target.value };
                              setFieldValue('slides', next);
                            }}
                          />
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
                        <div className="sm:col-span-4">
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
                        <div className="sm:col-span-1 flex justify-end">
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

                  <div className="space-y-2 pt-2 border-t border-line">
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted">
                      3 Hero Shortcut Pillars
                    </label>
                    {values.pillars.map((pillar, idx) => (
                      <div key={idx} className="grid sm:grid-cols-3 gap-2 bg-ivory/40 p-2.5 rounded-xl border border-line">
                        <ATMInput
                          placeholder="Title"
                          value={pillar.title}
                          onChange={(e) => {
                            const next = [...values.pillars];
                            next[idx] = { ...next[idx], title: e.target.value };
                            setFieldValue('pillars', next);
                          }}
                        />
                        <ATMInput
                          placeholder="Subtitle"
                          value={pillar.subtitle}
                          onChange={(e) => {
                            const next = [...values.pillars];
                            next[idx] = { ...next[idx], subtitle: e.target.value };
                            setFieldValue('pillars', next);
                          }}
                        />
                        <ATMInput
                          placeholder="Link Route"
                          value={pillar.href}
                          onChange={(e) => {
                            const next = [...values.pillars];
                            next[idx] = { ...next[idx], href: e.target.value };
                            setFieldValue('pillars', next);
                          }}
                        />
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
          <div className="bg-surface border border-line rounded-2xl p-6 space-y-4 shadow-xs">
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
                      <div key={idx} className="p-3 rounded-xl border border-line bg-ivory/40 space-y-2">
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
        </div>
      )}

      {/* TAB 3: PRIMARY NAVIGATION & MEGA MENU */}
      {activeTab === 'navigation' && (
        <div className="bg-surface border border-line rounded-2xl p-6 space-y-5 shadow-xs">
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
                          <div className="sm:col-span-2">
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

          <div className="lg:col-span-9 bg-surface border border-line rounded-2xl p-6 shadow-xs">
            {activePageEntry ? (
              <Formik
                enableReinitialize
                initialValues={{
                  title: activePageEntry.title,
                  subtitle: activePageEntry.subtitle ?? '',
                  summary: activePageEntry.summary ?? '',
                  bodyHtml: activePageEntry.bodyHtml ?? '<p></p>',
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
        <div className="bg-surface border border-line rounded-2xl p-6 space-y-5 shadow-xs">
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
                          src={item.src.startsWith('/') ? `${getPublicWebsiteUrl()}${item.src}` : item.src}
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
    </div>
  );
};
