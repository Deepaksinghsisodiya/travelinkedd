import { cacheLife } from 'next/cache';
import type { NavItem } from '@/data/navigation';
import { associates as staticAssociates } from '@/data/team';
import { destinations as staticDestinations } from '@/data/destinations';
import { expeditions as staticExpeditions, upcomingTours as staticUpcomingTours } from '@/data/expeditions';
import { faqs as staticFaqs } from '@/data/faqs';
import { journalPosts as staticJournalPosts } from '@/data/journal';
import { testimonials as staticTestimonials } from '@/data/testimonials';
import {
  fetchBackendJson,
  toNextExpeditionSlug,
  type PublicCmsEntryDto,
  type PublicDestinationDto,
  type PublicExpeditionDetailDto,
  type PublicExpeditionSummaryDto,
  type PublicSiteConfigDto,
  type PublicUpcomingTourDto,
} from '@/lib/backend-api';
import {
  getDefaultSiteConfig,
  type EnrichedExpedition,
  type GalleryItemData,
  type HeroSectionData,
  type LiveCmsPageContent,
  type LiveDepartureSlot,
  type LiveSiteData,
  type WhyItemData,
} from '@/lib/site-defaults';
import type {
  Associate,
  Destination,
  DifficultyLevel,
  Expedition,
  FAQItem,
  JournalPost,
  Testimonial,
  UpcomingTour,
} from '@/types';

export type {
  EnrichedExpedition,
  GalleryItemData,
  HeroSectionData,
  LiveCmsPageContent,
  LiveDepartureSlot,
  LiveSiteData,
  WhyItemData,
};

function safeJson<T>(raw?: string | null): T | null {
  if (!raw?.trim()) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function getLiveSiteConfig(): Promise<LiveSiteData> {
  'use cache';
  cacheLife({ revalidate: 15 });

  const base = getDefaultSiteConfig();
  const res = await fetchBackendJson<PublicSiteConfigDto>('/public/site-config');
  const dto = res.data?.success ? res.data.data : null;
  if (!dto) return base;

  const s = dto.settings ?? {};
  const sections = dto.sections ?? [];
  const heroCms = sections.find((x) => x.slug === 'hero-main');
  const whyCms = sections.find((x) => x.slug === 'home-why-travelinkedd');
  const galleryCms = sections.find((x) => x.slug === 'home-gallery');
  const primaryNavCms = (dto.navigation ?? []).find((x) => x.slug === 'primary-nav');

  const heroMeta = safeJson<Partial<HeroSectionData>>(heroCms?.metadataJson);
  const whyMeta = safeJson<WhyItemData[]>(whyCms?.metadataJson);
  const galleryMeta = safeJson<GalleryItemData[]>(galleryCms?.metadataJson);
  const navMeta = safeJson<NavItem[]>(primaryNavCms?.metadataJson);

  const pagesMap: Record<string, LiveCmsPageContent> = {};
  for (const p of [...(dto.pages ?? []), ...(dto.legal ?? [])]) {
    pagesMap[p.slug] = {
      slug: p.slug,
      title: p.title,
      subtitle: p.subtitle,
      summary: p.summary,
      bodyHtml: p.bodyHtml,
      metadata: safeJson<Record<string, unknown>>(p.metadataJson) ?? undefined,
    };
  }

  const mappedAssociates: Associate[] =
    dto.associates && dto.associates.length > 0
      ? dto.associates.map((a) => {
          const deptParts = (a.department ?? '').split(',').map((p) => p.trim());
          return {
            id: a.id,
            name: a.fullName,
            role: a.roleTitle || 'Associate',
            city: deptParts[0] || '',
            country: deptParts[1] || deptParts[0] || '',
            phone: a.phone || '',
            image: a.imageUrl || undefined,
          };
        })
      : staticAssociates;

  return {
    brand: {
      name: s.BrandName || base.brand.name,
      legalName: s.CompanyLegalName || base.brand.legalName,
      tagline: s.Tagline || base.brand.tagline,
      description: s.Description || base.brand.description,
      partnerBadge: s.PartnerBadge || base.brand.partnerBadge,
      gstNumber: s.GstNumber || base.brand.gstNumber,
      announcementBanner: s.AnnouncementBanner || s.PartnerBadge || base.brand.announcementBanner,
      contact: {
        phone: s.ContactPhone || base.brand.contact.phone,
        whatsappIndia: s.WhatsappIndia || base.brand.contact.whatsappIndia,
        whatsappUS: s.WhatsappUS || base.brand.contact.whatsappUS,
        email: s.ContactEmail || base.brand.contact.email,
        supportEmail: s.SupportEmail || base.brand.contact.supportEmail,
        address: s.OfficeAddress || base.brand.contact.address,
      },
      social: {
        instagram: s.SocialInstagram || base.brand.social.instagram,
        facebook: s.SocialFacebook || base.brand.social.facebook,
        youtube: s.SocialYoutube || base.brand.social.youtube,
        linkedin: s.SocialLinkedin || base.brand.social.linkedin,
      },
      founder: {
        name: s.FounderName || base.brand.founder.name,
        alias: s.FounderAlias || base.brand.founder.alias,
        title: s.FounderTitle || base.brand.founder.title,
        image: s.FounderImage || base.brand.founder.image,
        youtubeVideoId: s.FounderYoutubeId || base.brand.founder.youtubeVideoId,
      },
    },
    navItems: navMeta && navMeta.length > 0 ? navMeta : base.navItems,
    hero: {
      headline: heroCms?.title || base.hero.headline,
      subtitle: heroCms?.subtitle || heroCms?.summary || base.hero.subtitle,
      primaryCtaLabel: heroMeta?.primaryCtaLabel || base.hero.primaryCtaLabel,
      primaryCtaHref: heroMeta?.primaryCtaHref || base.hero.primaryCtaHref,
      secondaryCtaLabel: heroMeta?.secondaryCtaLabel || base.hero.secondaryCtaLabel,
      secondaryCtaHref: heroMeta?.secondaryCtaHref || base.hero.secondaryCtaHref,
      slides: heroMeta?.slides && heroMeta.slides.length > 0 ? heroMeta.slides : base.hero.slides,
      pillars: heroMeta?.pillars && heroMeta.pillars.length > 0 ? heroMeta.pillars : base.hero.pillars,
    },
    whySection: {
      eyebrow: whyCms?.subtitle || base.whySection.eyebrow,
      title: whyCms?.title || base.whySection.title,
      items: whyMeta && whyMeta.length > 0 ? whyMeta : base.whySection.items,
    },
    gallerySection: {
      eyebrow: galleryCms?.subtitle || base.gallerySection.eyebrow,
      title: galleryCms?.title || base.gallerySection.title,
      summary: galleryCms?.summary || base.gallerySection.summary,
      items: galleryMeta && galleryMeta.length > 0 ? galleryMeta : base.gallerySection.items,
    },
    pages: pagesMap,
    associates: mappedAssociates,
  };
}

function mapDifficulty(value: string): DifficultyLevel {
  if (value === 'Extreme') return 'Extreme';
  if (value === 'Challenging') return 'Challenging';
  return 'Moderate';
}

function formatPriceNote(basePrice: number | null | undefined, currency: string, isOnRequest: boolean): string {
  if (isOnRequest || !basePrice) return 'Enquire for Confirmed Pricing';
  return `${currency} ${basePrice.toLocaleString()} per person`;
}

function formatDateRange(startIso: string, endIso: string): string {
  const s = new Date(startIso);
  const e = new Date(endIso);
  const fmt: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' };
  return `${s.toLocaleDateString('en-GB', fmt)} – ${e.toLocaleDateString('en-GB', fmt)}`;
}

export async function getLiveExpeditions(): Promise<EnrichedExpedition[]> {
  'use cache';
  cacheLife({ revalidate: 15 });

  const res = await fetchBackendJson<PublicExpeditionSummaryDto[]>('/public/expeditions');
  if (!res.data?.success || !Array.isArray(res.data.data) || res.data.data.length === 0) {
    return staticExpeditions;
  }

  const bySlug = new Map(staticExpeditions.map((e) => [e.slug, e]));
  const result: EnrichedExpedition[] = [...staticExpeditions];

  for (const item of res.data.data) {
    const nextSlug = toNextExpeditionSlug(item.slug);
    const existingIdx = result.findIndex((e) => e.slug === nextSlug);

    if (existingIdx >= 0) {
      const existing = result[existingIdx];
      result[existingIdx] = {
        ...existing,
        title: item.name || existing.title,
        heroImage: item.heroImageUrl || existing.heroImage,
        summary: item.shortDescription || existing.summary,
        duration: `${item.durationDays} Days / ${item.durationNights} Nights`,
        days: item.durationDays,
        nights: item.durationNights,
        distance: item.distanceKm ? `${item.distanceKm.toLocaleString()} km` : existing.distance,
        difficulty: mapDifficulty(item.difficulty),
        priceNote: formatPriceNote(item.basePrice, item.currency, item.isPriceOnRequest),
        availabilityNote:
          item.totalAvailableSeats > 0
            ? `${item.totalAvailableSeats} Seats Available Across ${item.upcomingDeparturesCount} Batch(es)`
            : existing.availabilityNote,
      };
    } else if (!bySlug.has(nextSlug)) {
      result.push({
        id: item.id,
        slug: nextSlug,
        title: item.name,
        subtitle: item.categoryName,
        destination: item.destinationName,
        country: item.country,
        region: (['India', 'Nepal', 'Bhutan', 'Tibet'].includes(item.country) ? item.country : 'Central Asia') as Expedition['region'],
        category: item.categorySlug.includes('4wd') ? '4WD / AWD' : item.categorySlug.includes('private') ? 'Private' : 'Motorcycle',
        categories: ['Motorcycle', 'Guided'],
        duration: `${item.durationDays} Days / ${item.durationNights} Nights`,
        days: item.durationDays,
        nights: item.durationNights,
        distance: item.distanceKm ? `${item.distanceKm} km` : undefined,
        difficulty: mapDifficulty(item.difficulty),
        terrain: item.destinationName,
        heroImage: item.heroImageUrl || '/images/expeditions/ladakh.jpg',
        gallery: item.heroImageUrl ? [item.heroImageUrl] : ['/images/expeditions/ladakh.jpg'],
        summary: item.shortDescription || item.name,
        aboutDestination: item.shortDescription || item.destinationName,
        highlights: [],
        itinerary: [],
        accommodation: 'Curated stays confirmed upon enquiry',
        meals: 'Specified per batch',
        inclusions: ['Route leadership and curated expedition logistics'],
        exclusions: ['Personal travel insurance & flights'],
        departureDates: [],
        availabilityNote: item.totalAvailableSeats > 0 ? `${item.totalAvailableSeats} Seats Available` : undefined,
        priceNote: formatPriceNote(item.basePrice, item.currency, item.isPriceOnRequest),
      });
    }
  }

  return result;
}

export async function getLiveExpeditionBySlug(slug: string): Promise<EnrichedExpedition | null> {
  'use cache';
  cacheLife({ revalidate: 15 });

  const staticMatch = staticExpeditions.find((e) => e.slug === slug);
  const res = await fetchBackendJson<PublicExpeditionDetailDto>(`/public/expeditions/${encodeURIComponent(slug)}`);

  if (!res.data?.success || !res.data.data) {
    return staticMatch ?? null;
  }

  const d = res.data.data;
  const liveDeps: LiveDepartureSlot[] = d.departures.map((dep) => ({
    id: dep.id,
    departureName: dep.departureName,
    startDateUtc: dep.startDateUtc,
    endDateUtc: dep.endDateUtc,
    availableSeats: dep.availableSeats,
    maxCapacity: dep.maxCapacity,
    basePriceOverride: dep.basePriceOverride,
    currency: dep.currency,
    status: dep.status,
  }));

  const mappedItinerary = d.itinerary.map((day) => ({
    day: day.dayNumber,
    title: day.title,
    description: day.description || `${day.startingPoint ?? ''} → ${day.endingPoint ?? ''}`,
    route: day.startingPoint && day.endingPoint ? `${day.startingPoint} – ${day.endingPoint}` : undefined,
    altitude: day.elevation ?? undefined,
  }));

  if (staticMatch) {
    return {
      ...staticMatch,
      title: d.name || staticMatch.title,
      heroImage: d.heroImageUrl || staticMatch.heroImage,
      summary: d.shortDescription || staticMatch.summary,
      aboutDestination: d.detailedDescription || staticMatch.aboutDestination,
      duration: `${d.durationDays} Days / ${d.durationNights} Nights`,
      days: d.durationDays,
      nights: d.durationNights,
      distance: d.distanceKm ? `${d.distanceKm.toLocaleString()} km` : staticMatch.distance,
      difficulty: mapDifficulty(d.difficulty),
      accommodation: d.accommodationInfo || staticMatch.accommodation,
      highlights: d.highlights && d.highlights.length > 0 ? d.highlights : staticMatch.highlights,
      inclusions: d.inclusions && d.inclusions.length > 0 ? d.inclusions : staticMatch.inclusions,
      exclusions: d.exclusions && d.exclusions.length > 0 ? d.exclusions : staticMatch.exclusions,
      gallery: d.gallery && d.gallery.length > 0 ? d.gallery : staticMatch.gallery,
      itinerary: mappedItinerary.length > 0 ? mappedItinerary : staticMatch.itinerary,
      departureDates:
        liveDeps.length > 0
          ? liveDeps.map((dep) => `${formatDateRange(dep.startDateUtc, dep.endDateUtc)} (${dep.availableSeats} seats left)`)
          : staticMatch.departureDates,
      priceNote: formatPriceNote(d.basePrice, d.currency, d.isPriceOnRequest),
      liveDepartures: liveDeps,
    };
  }

  return {
    id: d.id,
    slug: toNextExpeditionSlug(d.slug),
    title: d.name,
    subtitle: d.categoryName,
    destination: d.destinationName,
    country: d.country,
    region: (['India', 'Nepal', 'Bhutan', 'Tibet'].includes(d.country) ? d.country : 'Central Asia') as Expedition['region'],
    category: 'Motorcycle',
    categories: ['Motorcycle', 'Guided'],
    duration: `${d.durationDays} Days / ${d.durationNights} Nights`,
    days: d.durationDays,
    nights: d.durationNights,
    distance: d.distanceKm ? `${d.distanceKm} km` : undefined,
    difficulty: mapDifficulty(d.difficulty),
    terrain: d.destinationName,
    heroImage: d.heroImageUrl || '/images/expeditions/ladakh.jpg',
    gallery: d.gallery && d.gallery.length > 0 ? d.gallery : [d.heroImageUrl || '/images/expeditions/ladakh.jpg'],
    summary: d.shortDescription || d.name,
    aboutDestination: d.detailedDescription || d.shortDescription || d.destinationName,
    highlights: d.highlights && d.highlights.length > 0 ? d.highlights : [],
    itinerary: mappedItinerary,
    accommodation: d.accommodationInfo || 'Curated stays confirmed upon enquiry',
    meals: 'As per itinerary',
    inclusions: d.inclusions && d.inclusions.length > 0 ? d.inclusions : ['Curated route leadership and logistics'],
    exclusions: d.exclusions && d.exclusions.length > 0 ? d.exclusions : ['Personal travel insurance & flights'],
    departureDates: liveDeps.map((dep) => formatDateRange(dep.startDateUtc, dep.endDateUtc)),
    priceNote: formatPriceNote(d.basePrice, d.currency, d.isPriceOnRequest),
    liveDepartures: liveDeps,
  };
}

export async function getLiveUpcomingTours(): Promise<(UpcomingTour & { departureId?: string; availableSeats?: number })[]> {
  'use cache';
  cacheLife({ revalidate: 15 });

  const res = await fetchBackendJson<PublicUpcomingTourDto[]>('/public/upcoming-tours');
  if (!res.data?.success || !Array.isArray(res.data.data) || res.data.data.length === 0) {
    return staticUpcomingTours;
  }

  return res.data.data.map((item) => {
    const nextSlug = toNextExpeditionSlug(item.expeditionSlug);
    const localExp = staticExpeditions.find((e) => e.slug === nextSlug);
    return {
      id: item.departureId,
      departureId: item.departureId,
      expeditionSlug: nextSlug,
      title: item.departureName,
      country: item.country,
      destination: item.destinationName,
      departureDate: new Date(item.startDateUtc).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }),
      returnDate: new Date(item.endDateUtc).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }),
      duration: `${item.durationDays} Days / ${item.durationNights} Nights`,
      availability: item.availableSeats > 0 ? `${item.availableSeats} Seats Available` : 'Sold Out',
      availableSeats: item.availableSeats,
      category: localExp?.category ?? 'Motorcycle',
      image: item.heroImageUrl || localExp?.heroImage || '/images/expeditions/ladakh.jpg',
    };
  });
}

export async function getLiveDestinations(): Promise<Destination[]> {
  'use cache';
  cacheLife({ revalidate: 15 });

  const res = await fetchBackendJson<PublicDestinationDto[]>('/public/destinations');
  if (!res.data?.success || !Array.isArray(res.data.data) || res.data.data.length === 0) {
    return staticDestinations;
  }

  return staticDestinations.map((dest) => {
    const match = res.data!.data.find(
      (d) => d.slug === dest.slug || d.country.toLowerCase() === dest.country.toLowerCase()
    );
    if (!match) return dest;
    return {
      ...dest,
      heroImage: match.featuredImageUrl || dest.heroImage,
      bestSeason: match.bestSeason || dest.bestSeason,
      description: match.fullDescription || match.shortDescription || dest.description,
      highlights: match.highlights && match.highlights.length > 0 ? match.highlights : dest.highlights,
      gallery: match.gallery && match.gallery.length > 0 ? match.gallery : dest.gallery,
    };
  });
}

export async function getLiveFaqs(): Promise<FAQItem[]> {
  'use cache';
  cacheLife({ revalidate: 15 });

  const res = await fetchBackendJson<PublicCmsEntryDto[]>('/public/cms/Faq');
  if (!res.data?.success || !Array.isArray(res.data.data) || res.data.data.length === 0) {
    return staticFaqs;
  }

  return res.data.data.map((f) => ({
    id: f.id,
    category: (f.subtitle as FAQItem['category']) || 'Expeditions',
    question: f.title,
    answer: (f.bodyHtml ?? '').replace(/<[^>]+>/g, ''),
  }));
}

export async function getLiveTestimonials(): Promise<Testimonial[]> {
  'use cache';
  cacheLife({ revalidate: 15 });

  const res = await fetchBackendJson<PublicCmsEntryDto[]>('/public/cms/Testimonial');
  if (!res.data?.success || !Array.isArray(res.data.data) || res.data.data.length === 0) {
    return staticTestimonials;
  }

  return res.data.data.map((t) => ({
    id: t.id,
    name: t.title,
    trip: t.subtitle ?? undefined,
    quote: (t.bodyHtml ?? '').replace(/<[^>]+>/g, ''),
  }));
}

export async function getLiveJournalPosts(): Promise<JournalPost[]> {
  'use cache';
  cacheLife({ revalidate: 15 });

  const res = await fetchBackendJson<PublicCmsEntryDto[]>('/public/cms/Blog');
  if (!res.data?.success || !Array.isArray(res.data.data) || res.data.data.length === 0) {
    return staticJournalPosts;
  }

  const bySlug = new Map(staticJournalPosts.map((p) => [p.slug, p]));
  return res.data.data.map((b) => {
    const existing = bySlug.get(b.slug);
    const plain = (b.bodyHtml ?? '')
      .replace(/<\/p>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    return {
      id: b.id,
      slug: b.slug,
      title: b.title,
      excerpt: b.summary || existing?.excerpt || plain[0] || b.title,
      date: existing?.date || 'Published Dispatch',
      readTime: existing?.readTime || `${Math.max(2, Math.ceil(plain.join(' ').split(/\s+/).length / 180))} min read`,
      category: b.subtitle || existing?.category || 'Expedition Dispatch',
      image: existing?.image || '/images/hero/intro-expeditions.png',
      author: existing?.author || 'Travelinkedd Editorial',
      content: plain.length > 0 ? plain : existing?.content || [b.title],
    };
  });
}

export async function getLiveJournalPostBySlug(slug: string): Promise<JournalPost | null> {
  'use cache';
  cacheLife({ revalidate: 15 });
  const posts = await getLiveJournalPosts();
  return posts.find((p) => p.slug === slug) ?? null;
}
