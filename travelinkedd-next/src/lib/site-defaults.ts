import { siteConfig } from '@/config/site';
import { mainNav, type NavItem } from '@/data/navigation';
import { associates as staticAssociates } from '@/data/team';
import type { Associate, Expedition } from '@/types';

export interface LiveDepartureSlot {
  id: string;
  departureName: string;
  startDateUtc: string;
  endDateUtc: string;
  availableSeats: number;
  maxCapacity: number;
  basePriceOverride?: number | null;
  currency: string;
  status: string;
}

export interface EnrichedExpedition extends Expedition {
  liveDepartures?: LiveDepartureSlot[];
}

export interface HeroSlideItem {
  src: string;
  alt: string;
  label: string;
}

export interface HeroPillarItem {
  title: string;
  subtitle: string;
  href: string;
}

export interface HeroSectionData {
  headline: string;
  subtitle: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  slides: HeroSlideItem[];
  pillars: HeroPillarItem[];
}

export interface WhyItemData {
  title: string;
  desc: string;
}

export interface GalleryItemData {
  src: string;
  caption: string;
}

export interface LiveCmsPageContent {
  slug: string;
  title: string;
  subtitle?: string | null;
  summary?: string | null;
  bodyHtml?: string | null;
  metadata?: Record<string, unknown>;
}

export interface LiveSiteData {
  brand: {
    name: string;
    legalName: string;
    tagline: string;
    description: string;
    partnerBadge: string;
    gstNumber: string;
    announcementBanner: string;
    contact: {
      phone: string;
      whatsappIndia: string;
      whatsappUS: string;
      email: string;
      supportEmail: string;
      address: string;
    };
    social: {
      instagram: string;
      facebook: string;
      youtube: string;
      linkedin: string;
    };
    founder: {
      name: string;
      alias: string;
      title: string;
      image: string;
      youtubeVideoId: string;
    };
  };
  navItems: NavItem[];
  hero: HeroSectionData;
  whySection: {
    eyebrow: string;
    title: string;
    items: WhyItemData[];
  };
  gallerySection: {
    eyebrow: string;
    title: string;
    summary: string;
    items: GalleryItemData[];
  };
  pages: Record<string, LiveCmsPageContent>;
  associates: Associate[];
}

export const DEFAULT_HERO: HeroSectionData = {
  headline: 'Travelinkedd Guided Nepal, Tibet & Himalaya Bike / 4×4 Tours',
  subtitle:
    'Luxury motorcycle and 4WD overland expeditions for riders and drivers who seek extraordinary terrain without compromising on comfort.',
  primaryCtaLabel: 'Explore Expeditions',
  primaryCtaHref: '/expeditions',
  secondaryCtaLabel: 'Tour Glimpses',
  secondaryCtaHref: '/tour-glimpses',
  slides: [
    { src: '/images/hero/banner-3.webp', alt: 'Travelinkedd Riders Overlooking Snow-Capped Himalayan Peaks', label: 'Himalayas, Nepal & Tibet' },
    { src: '/images/expeditions/ladakh.jpg', alt: 'Ladakh Motorcycle Expedition along Mountain Canyon', label: 'Ladakh — Land of High Passes' },
    { src: '/images/expeditions/sikkim-full.jpg', alt: 'Royal Enfield Himalayan Overlooking Kangchenjunga', label: 'Sikkim & Bhutan Expeditions' },
    { src: '/images/hero/banner-4.webp', alt: '4x4 Overland Convoy Across Himalayan Plateau', label: '4x4 Self-Drive Convoys' },
  ],
  pillars: [
    { title: 'Self Driven Tours', subtitle: 'Extreme & Normal Terrains', href: '/expeditions/4wd' },
    { title: 'Motorcycle Tours', subtitle: 'Extreme & Normal Terrains', href: '/expeditions/motorcycle' },
    { title: 'Curated Tours', subtitle: 'Corporate, Personal & Women’s Exclusive', href: '/expeditions/private' },
  ],
};

export const DEFAULT_WHY_ITEMS: WhyItemData[] = [
  {
    title: 'Safety And Comfort',
    desc: 'We plan meticulously for your well-being, ensuring a secure environment with 4WD backup & oxygen support.',
  },
  {
    title: 'Expert Guidance',
    desc: 'Local knowledge and seasoned route leaders for authentic cultural connections and smooth border passes.',
  },
  {
    title: 'Tailored Experiences',
    desc: 'Personalized itineraries crafted around your travel dates—because a true experience comes from comfort.',
  },
  {
    title: 'Memorable Adventure',
    desc: 'Unforgettable journeys across diverse landscapes and traditions that forge lifelong bonds.',
  },
];

export const DEFAULT_GALLERY_ITEMS: GalleryItemData[] = [
  { src: '/images/gallery/exp-1.webp', caption: 'Travelinkedd expedition group' },
  { src: '/images/gallery/exp-2.webp', caption: 'Mountain convoy stop' },
  { src: '/images/gallery/exp-3.webp', caption: 'Motorcycle riders on pass' },
  { src: '/images/gallery/exp-4.webp', caption: 'Trans-Himalayan highway' },
  { src: '/images/gallery/exp-5.webp', caption: 'Winter Spiti 2.0 4x4 drive' },
  { src: '/images/gallery/exp-6.webp', caption: 'Snow-capped mountain pass' },
  { src: '/images/gallery/exp-7.webp', caption: 'Expedition camp moments' },
  { src: '/images/gallery/exp-8.webp', caption: 'Overland trail exploration' },
];

export function getDefaultSiteConfig(): LiveSiteData {
  return {
    brand: {
      name: siteConfig.name,
      legalName: siteConfig.legalName,
      tagline: siteConfig.tagline,
      description: siteConfig.description,
      partnerBadge: siteConfig.partnerBadge,
      gstNumber: siteConfig.gstNumber,
      announcementBanner: siteConfig.partnerBadge,
      contact: { ...siteConfig.contact },
      social: { ...siteConfig.social },
      founder: {
        name: siteConfig.founder.name,
        alias: siteConfig.founder.alias,
        title: siteConfig.founder.title,
        image: siteConfig.founder.image,
        youtubeVideoId: siteConfig.founder.youtubeVideoId,
      },
    },
    navItems: mainNav,
    hero: DEFAULT_HERO,
    whySection: {
      eyebrow: 'Why Travelinkedd',
      title: 'The Travelinkedd Difference',
      items: DEFAULT_WHY_ITEMS,
    },
    gallerySection: {
      eyebrow: 'Travel Memories & Tour Glimpses',
      title: 'Glimpse of Our Experiences',
      summary: 'Every frame captured from real Travelinkedd journeys across high passes, desert canyons, and alpine lakes.',
      items: DEFAULT_GALLERY_ITEMS,
    },
    pages: {},
    associates: staticAssociates,
  };
}
