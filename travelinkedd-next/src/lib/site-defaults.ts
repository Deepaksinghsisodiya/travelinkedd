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
  backgroundVideoUrl?: string;
  backgroundVideoPoster?: string;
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

export interface StoryStripItemData {
  name: string;
  img: string;
  href: string;
}

export interface InboundTourItemData {
  country: string;
  title: string;
  subtitle: string;
  image: string;
  href: string;
}

export interface DeckSlideItemData {
  src: string;
  title: string;
}

export interface PastMemoryItemData {
  title: string;
  image: string;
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
    logoUrl: string;
    experienceYears: number;
    aboutSectionImage: string;
    aboutVideoPoster: string;
    testimonialsBackdropImage: string;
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
  storyStrip: StoryStripItemData[];
  inboundSection: {
    eyebrow: string;
    title: string;
    summary: string;
    items: InboundTourItemData[];
  };
  glimpseDeck: {
    title: string;
    subtitle: string;
    slides: DeckSlideItemData[];
  };
  travelMemoriesSection: {
    eyebrow: string;
    title: string;
    summary: string;
    items: PastMemoryItemData[];
  };
  pages: Record<string, LiveCmsPageContent>;
  associates: Associate[];
}

export const DEFAULT_STORY_STRIP: StoryStripItemData[] = [
  { name: 'Ladakh', img: '/images/expeditions/ladakh.jpg', href: '/expeditions/ladakh-expedition' },
  { name: 'Tibet', img: '/images/hero/banner-4.webp', href: '/expeditions/tibet-expedition' },
  { name: 'Spiti Valley', img: '/images/expeditions/spiti-drone.jpg', href: '/expeditions/spiti-valley-expedition' },
  { name: 'Upper Mustang', img: '/images/expeditions/mustang-real.jpg', href: '/expeditions/upper-mustang-expedition' },
  { name: 'Bhutan', img: '/images/expeditions/bhutan.jpg', href: '/expeditions/bhutan-motorcycle-expedition' },
  { name: 'Manang', img: '/images/expeditions/manang-real.jpg', href: '/expeditions/manang-expedition' },
  { name: 'Sikkim', img: '/images/expeditions/sikkim-full.jpg', href: '/expeditions/sikkim-luxury-motorcycle-expedition' },
  { name: 'Zanskar', img: '/images/expeditions/zanskar-full.jpg', href: '/expeditions/zanskar-4wd-motorcycle-expedition' },
  { name: 'Kyrgyzstan', img: '/images/expeditions/kyrgyzstan-clean.png', href: '/expeditions/kyrgyzstan-winter-4x4-expedition' },
  { name: 'Mongolia', img: '/images/expeditions/mongolia-real.jpg', href: '/expeditions/mongolia-expedition' },
];

export const DEFAULT_INBOUND_ITEMS: InboundTourItemData[] = [
  { country: 'India', title: 'Kerala', subtitle: 'God’s Own Country', image: '/images/destinations/kerala-munnar.jpg', href: '/destinations/india' },
  { country: 'India', title: 'Rajasthan', subtitle: 'Epitome of Heritage', image: '/images/expeditions/rajasthan-full.jpg', href: '/destinations/india' },
  { country: 'India', title: 'Ladakh', subtitle: 'The Land of High Passes', image: '/images/expeditions/ladakh.jpg', href: '/expeditions/ladakh-expedition' },
  { country: 'Nepal', title: 'Manang', subtitle: 'The gateway to Thorong La Pass or Tilicho Lake', image: '/images/expeditions/manang-real.jpg', href: '/expeditions/manang-expedition' },
  { country: 'Nepal', title: 'Upper Mustang', subtitle: 'The Forbidden Kingdom of Nepal', image: '/images/expeditions/mustang-real.jpg', href: '/expeditions/upper-mustang-expedition' },
];

export const DEFAULT_GLIMPSE_DECK_SLIDES: DeckSlideItemData[] = [
  { src: '/images/gallery/deck-2.jpg', title: 'Travelinkedd Expeditions — Slide 1' },
  { src: '/images/gallery/deck-3.jpg', title: 'Travelinkedd Expeditions — Slide 2' },
  { src: '/images/gallery/deck-4.jpg', title: 'Travelinkedd Expeditions — Slide 3' },
  { src: '/images/gallery/deck-5.jpg', title: 'Travelinkedd Expeditions — Slide 4' },
  { src: '/images/gallery/deck-6.jpg', title: 'Travelinkedd Expeditions — Slide 5' },
  { src: '/images/gallery/deck-7.jpg', title: 'Travelinkedd Expeditions — Slide 6' },
  { src: '/images/gallery/deck-8.jpg', title: 'Travelinkedd Expeditions — Slide 7' },
  { src: '/images/gallery/deck-9.jpg', title: 'Travelinkedd Expeditions — Slide 8' },
  { src: '/images/gallery/deck-10.jpg', title: 'Travelinkedd Expeditions — Slide 9' },
];

export const DEFAULT_PAST_MEMORIES: PastMemoryItemData[] = [
  { title: '11 Days Upper Mustang SUV Trip, Nepal', image: '/images/expeditions/upper-mustang.jpg' },
  { title: 'IMOK Pajero Group Tour', image: '/images/gallery/exp-1.webp' },
  { title: 'Manang SUV Self-Drive Tour', image: '/images/expeditions/manang.jpg' },
  { title: 'Kashmir SUV Self-Drive Tour', image: '/images/gallery/exp-2.webp' },
  { title: 'Ranthambore Safari Tour', image: '/images/expeditions/rajasthan.jpg' },
  { title: 'Lower Mustang, Muktinath Tour', image: '/images/gallery/muktinath-peaks.png' },
  { title: 'Himachal SUV Self-Drive Tour', image: '/images/gallery/exp-5.webp' },
  { title: 'Ladakh SUV Self-Drive Tour', image: '/images/expeditions/pangong.jpg' },
];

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
      logoUrl: '/images/logo/logo-travelinkedd.svg',
      experienceYears: siteConfig.founder.corporateYears,
      aboutSectionImage: '/images/hero/intro-expeditions.png',
      aboutVideoPoster: '/images/hero/himalaya-trek.jpg',
      testimonialsBackdropImage: '/images/expeditions/pangong.jpg',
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
    storyStrip: DEFAULT_STORY_STRIP,
    inboundSection: {
      eyebrow: 'Travelinkedd Inbound',
      title: 'Curated Journeys Across India & Nepal',
      summary: 'You choose your travel dates and we curate it for you—perfect travel plans tailored around your group.',
      items: DEFAULT_INBOUND_ITEMS,
    },
    glimpseDeck: {
      title: 'Our Expeditions Presentation',
      subtitle: 'Catch a Glimpse Presentation Deck',
      slides: DEFAULT_GLIMPSE_DECK_SLIDES,
    },
    travelMemoriesSection: {
      eyebrow: 'Travelinkedd Expeditions',
      title: 'Inspiring Stories & Travel Memories',
      summary: 'On our tours, we ensure that you enjoy every stage of the journey and love to cherish and relive the moments again and again.',
      items: DEFAULT_PAST_MEMORIES,
    },
    pages: {},
    associates: staticAssociates,
  };
}
