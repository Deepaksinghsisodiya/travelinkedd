import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  Check,
  X as XIcon,
  BedDouble,
  Utensils,
} from 'lucide-react';
import { expeditions } from '@/data/expeditions';
import { getLiveExpeditionBySlug, getLiveExpeditions, getLiveFaqs, getLiveSiteConfig } from '@/lib/live-catalog';
import { Container } from '@/components/atoms/Container';
import { Reveal } from '@/components/animations/Reveal';
import { ExpeditionDetailHero } from '@/components/expeditions/ExpeditionDetailHero';
import { ExpeditionSectionNav } from '@/components/expeditions/ExpeditionSectionNav';
import { ExpeditionElevationProfile } from '@/components/expeditions/ExpeditionElevationProfile';
import { ItineraryAccordion } from '@/components/expeditions/ItineraryAccordion';
import { StickyBookingCard } from '@/components/expeditions/StickyBookingCard';
import { GalleryLightboxGrid } from '@/components/shared/GalleryLightboxGrid';
import { FaqAccordion } from '@/components/shared/FaqAccordion';
import { ExpeditionCard } from '@/components/molecules/ExpeditionCard';
import { siteConfig } from '@/config/site';

export function generateStaticParams() {
  return expeditions.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const exp = expeditions.find((e) => e.slug === slug);
  if (!exp) return { title: 'Expedition Not Found' };
  return {
    title: exp.title,
    description: exp.summary,
    openGraph: {
      title: exp.title,
      description: exp.summary,
      images: [{ url: exp.heroImage }],
    },
  };
}

export default function ExpeditionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF8F4] pt-20 md:pt-28 lg:pt-30" />}>
      <ExpeditionDetailContent params={params} />
    </Suspense>
  );
}

async function ExpeditionDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [exp, allLive, siteData, liveFaqs] = await Promise.all([
    getLiveExpeditionBySlug(slug),
    getLiveExpeditions(),
    getLiveSiteConfig(),
    getLiveFaqs(),
  ]);
  if (!exp) notFound();

  const related = allLive
    .filter((e) => e.slug !== exp.slug && (e.region === exp.region || e.category === exp.category))
    .slice(0, 3);

  const tripSchema = {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: exp.title,
    description: exp.summary,
    touristType: exp.category,
    provider: {
      '@type': 'TravelAgency',
      name: siteData.brand.legalName,
      url: siteConfig.url,
    },
  };

  const jumpSections = [
    { id: 'overview', label: 'Overview' },
    { id: 'itinerary', label: 'Itinerary' },
    { id: 'stays', label: 'Stays & Meals' },
    { id: 'inclusions', label: 'Inclusions' },
    ...(exp.gallery.length > 0 ? [{ id: 'gallery', label: 'Gallery' }] : []),
    { id: 'faqs', label: 'FAQs' },
  ];

  const faqEntries = liveFaqs.slice(0, 4).map((f) => ({
    id: f.id,
    category: 'Expedition FAQ',
    question: f.question,
    answer: f.answer,
  }));

  return (
    <div className="bg-[#F4F0E8] pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(tripSchema) }}
      />

      {/* 1. Parallax Hero + Animated Key Specs Strip */}
      <ExpeditionDetailHero
        title={exp.title}
        subtitle={exp.subtitle}
        heroImage={exp.heroImage}
        category={exp.category}
        country={exp.country}
        availabilityNote={exp.availabilityNote}
        duration={exp.duration}
        distance={exp.distance}
        difficulty={exp.difficulty}
        destination={exp.destination}
        maxAltitude={exp.maxAltitude}
        weather={exp.weather}
      />

      {/* Sticky Section Jump Navigation */}
      <ExpeditionSectionNav sections={jumpSections} />

      {/* Main Content + Sticky Desktop Booking Panel */}
      <Container className="pt-6 sm:pt-10 lg:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Content */}
          <div className="lg:col-span-8 space-y-8 sm:space-y-10">
            {/* Overview & Highlights */}
            <section id="overview" className="scroll-mt-36 space-y-5">
              <Reveal>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#121A17]">
                  About the Expedition
                </h2>
                <p className="mt-4 text-base text-[#525E58] leading-relaxed">{exp.summary}</p>
                <p className="mt-3 text-base text-[#525E58] leading-relaxed">{exp.aboutDestination}</p>
              </Reveal>
              <Reveal delay={0.06} className="bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-6 mt-6 shadow-[0_8px_24px_-16px_rgba(14,28,23,0.1)]">
                <h3 className="font-display text-xl font-semibold text-[#121A17] mb-4">Tour Highlights</h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#121A17]">
                  {exp.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5">
                      <Check className="h-4 w-4 text-[#D45526] shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
              <Reveal delay={0.1} className="bg-[#F2EDE4] border border-[#E8E2D9] rounded-2xl p-4 sm:p-5 text-sm text-[#121A17]">
                <span className="font-semibold uppercase tracking-wider text-xs text-[#D45526]">
                  Terrain Profile:
                </span>{' '}
                {exp.terrain}
              </Reveal>
            </section>

            {/* Day-by-Day Trail Timeline Itinerary + Elevation Profile */}
            <section id="itinerary" className="scroll-mt-36 space-y-5">
              <Reveal>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#121A17]">
                  Day-by-Day Itinerary
                </h2>
              </Reveal>
              <ExpeditionElevationProfile
                days={exp.itinerary}
                maxAltitude={exp.maxAltitude}
                duration={exp.duration}
                distance={exp.distance}
              />
              <ItineraryAccordion days={exp.itinerary} />
            </section>

            {/* Accommodation & Meals */}
            <section id="stays" className="scroll-mt-36 grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
              <Reveal className="bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-6 space-y-2 shadow-[0_8px_24px_-16px_rgba(14,28,23,0.1)]">
                <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#D45526] flex items-center gap-2">
                  <BedDouble className="h-4 w-4" /> Accommodation
                </p>
                <p className="text-sm text-[#525E58] leading-relaxed">{exp.accommodation}</p>
              </Reveal>
              <Reveal delay={0.08} className="bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-6 space-y-2 shadow-[0_8px_24px_-16px_rgba(14,28,23,0.1)]">
                <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#D45526] flex items-center gap-2">
                  <Utensils className="h-4 w-4" /> Meals
                </p>
                <p className="text-sm text-[#525E58] leading-relaxed">{exp.meals}</p>
              </Reveal>
            </section>

            {/* Inclusions & Exclusions */}
            <section id="inclusions" className="scroll-mt-36 grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
              <Reveal className="bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-6 shadow-[0_8px_24px_-16px_rgba(14,28,23,0.1)]">
                <h3 className="font-display text-xl font-semibold mb-4 text-[#0E1C17]">
                  Included Services
                </h3>
                <ul className="space-y-2.5 text-sm text-[#525E58]">
                  {exp.inclusions.map((inc) => (
                    <li key={inc} className="flex items-start gap-2.5">
                      <Check className="h-4 w-4 text-[#0E1C17] shrink-0 mt-0.5" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>

              <Reveal delay={0.08} className="bg-white border border-[#E8E2D9] rounded-2xl p-5 sm:p-6 shadow-[0_8px_24px_-16px_rgba(14,28,23,0.1)]">
                <h3 className="font-display text-xl font-semibold mb-4 text-[#D45526]">
                  Excluded Services
                </h3>
                <ul className="space-y-2.5 text-sm text-[#525E58]">
                  {exp.exclusions.map((exc) => (
                    <li key={exc} className="flex items-start gap-2.5">
                      <XIcon className="h-4 w-4 text-[#D45526] shrink-0 mt-0.5" />
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </section>

            {/* Photo Gallery with Lightbox */}
            {exp.gallery.length > 0 && (
              <section id="gallery" className="scroll-mt-36 space-y-5">
                <Reveal>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#121A17]">
                    Expedition Gallery
                  </h2>
                </Reveal>
                <GalleryLightboxGrid
                  photos={exp.gallery.map((src, i) => ({
                    src,
                    caption: `${exp.title} — View ${i + 1}`,
                  }))}
                  aspectClass="aspect-[16/10]"
                  columnsClass="grid-cols-1 sm:grid-cols-2"
                />
              </section>
            )}

            {/* Interactive FAQs Accordion */}
            <section id="faqs" className="scroll-mt-36 space-y-5">
              <Reveal>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#121A17]">
                  Frequently Asked Questions
                </h2>
              </Reveal>
              <FaqAccordion faqs={faqEntries} hideCategoryTabs />
            </section>
          </div>

          {/* Right Sticky Booking Panel with Clickable Batch Chips */}
          <StickyBookingCard
            slug={exp.slug}
            title={exp.title}
            priceNote={exp.priceNote}
            departureDates={exp.departureDates}
            whatsappIndia={siteData.brand.contact.whatsappIndia}
            brandName={siteData.brand.name}
          />
        </div>

        {/* Related Expeditions */}
        {related.length > 0 && (
          <section className="mt-10 sm:mt-14 pt-8 sm:pt-10 border-t border-[#E8E2D9]">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#121A17] mb-8">
              Related Expeditions
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
              {related.map((item) => (
                <ExpeditionCard key={item.id} expedition={item} />
              ))}
            </div>
          </section>
        )}
      </Container>

      {/* Mobile & Tablet Bottom Sticky Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 lg:hidden bg-[#0E1C17] text-white border-t border-white/15 px-3.5 sm:px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#E2A23B] truncate">{exp.duration}</p>
          <p className="text-xs font-medium truncate">{exp.priceNote}</p>
        </div>
        <Link
          href={`/booking/${exp.slug}`}
          className="rounded-full min-h-[40px] inline-flex items-center bg-[#D45526] hover:bg-[#B84319] text-white px-4 sm:px-5 py-2 text-xs font-semibold tracking-[0.12em] uppercase shrink-0 transition-colors"
        >
          Book / Enquire
        </Link>
      </div>
    </div>
  );
}
