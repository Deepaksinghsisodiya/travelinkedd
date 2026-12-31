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
import { ExpeditionShareActions } from '@/components/expeditions/ExpeditionShareActions';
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
    <Suspense fallback={<div className="min-h-screen bg-[#F4F0E8] pt-20 md:pt-28 lg:pt-30" />}>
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
    <div className="bg-[#F4F0E8] bg-topo-light pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-16 print:pb-0 print:bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(tripSchema) }}
      />

      {/* Print-Only Expedition Dossier Header */}
      <div className="hidden print:block px-8 pt-6 pb-4 border-b-2 border-[#0C1512] mb-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#BE5224]">
              {siteData.brand.legalName} • Expedition Dossier
            </p>
            <h1 className="font-display text-3xl font-bold text-[#121A17] mt-1">
              {exp.title}
            </h1>
            <p className="text-sm text-[#525E58] mt-1">{exp.subtitle}</p>
          </div>
          <div className="text-right text-[11px] text-[#525E58] shrink-0">
            <p className="font-semibold text-[#121A17]">{siteData.brand.contact.phone}</p>
            <p>{siteData.brand.contact.email}</p>
            <p>GST: {siteData.brand.gstNumber}</p>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-4 mt-4 pt-3 border-t border-[#E2DAD0] text-xs">
          <div><span className="block text-[10px] uppercase text-[#525E58]">Duration</span><strong>{exp.duration}</strong></div>
          <div><span className="block text-[10px] uppercase text-[#525E58]">Difficulty</span><strong>{exp.difficulty}</strong></div>
          <div><span className="block text-[10px] uppercase text-[#525E58]">Destination</span><strong>{exp.destination}</strong></div>
          <div><span className="block text-[10px] uppercase text-[#525E58]">Max Altitude</span><strong>{exp.maxAltitude || 'Regional Profile'}</strong></div>
        </div>
      </div>

      {/* 1. Parallax Hero + Animated Key Specs Strip */}
      <div data-no-print="true">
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
      </div>

      {/* Sticky Section Jump Navigation */}
      <div data-no-print="true">
        <ExpeditionSectionNav
          sections={jumpSections}
          bookingHref={`/booking/${exp.slug}`}
          expeditionTitle={exp.title}
        />
      </div>

      {/* Main Content + Sticky Desktop Booking Panel */}
      <Container className="pt-6 sm:pt-10 lg:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Content */}
          <div className="lg:col-span-8 space-y-8 sm:space-y-10">
            {/* Overview & Highlights */}
            <section id="overview" className="scroll-mt-32 sm:scroll-mt-36 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Reveal>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#121A17]">
                    About the Expedition
                  </h2>
                </Reveal>
                {siteData.features.enableShareAndPdf && (
                  <ExpeditionShareActions
                    title={exp.title}
                    duration={exp.duration}
                    country={exp.country}
                  />
                )}
              </div>
              <Reveal>
                <p className="text-base text-[#525E58] leading-relaxed">{exp.summary}</p>
                <p className="mt-3 text-base text-[#525E58] leading-relaxed">{exp.aboutDestination}</p>
              </Reveal>
              <Reveal delay={0.06} className="bg-white border border-[#E2DAD0] rounded-2xl overflow-hidden mt-6 shadow-[0_12px_30px_-16px_rgba(14,28,23,0.12)]">
                <div
                  aria-hidden="true"
                  className="h-[2px] w-full bg-gradient-to-r from-[#BE5224] via-[#D6A24C] to-[#174233]"
                />
                <div className="p-5 sm:p-6">
                  <h3 className="font-display text-xl font-semibold text-[#121A17] mb-4">Tour Highlights</h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#121A17]">
                    {exp.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2.5">
                        <span className="h-5 w-5 rounded-full bg-[#BE5224]/12 text-[#BE5224] flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="h-3 w-3" />
                        </span>
                        <span className="leading-snug break-words">{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
              <Reveal delay={0.1} className="bg-[#EAE3D6] border border-[#E2DAD0] rounded-2xl p-4 sm:p-5 text-sm text-[#121A17]">
                <span className="font-semibold uppercase tracking-wider text-xs text-[#BE5224]">
                  Terrain Profile:
                </span>{' '}
                {exp.terrain}
              </Reveal>
            </section>

            {/* Day-by-Day Trail Timeline Itinerary + Elevation Profile */}
            <section id="itinerary" className="scroll-mt-32 sm:scroll-mt-36 space-y-5">
              <Reveal>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#121A17]">
                  Day-by-Day Itinerary
                </h2>
              </Reveal>
              <div data-no-print="true" className="space-y-5">
                {siteData.features.enableElevationProfile && (
                  <ExpeditionElevationProfile
                    days={exp.itinerary}
                    maxAltitude={exp.maxAltitude}
                    duration={exp.duration}
                    distance={exp.distance}
                  />
                )}
                <ItineraryAccordion days={exp.itinerary} />
              </div>

              {/* Print-Only Complete Expanded Day-by-Day Itinerary */}
              <div className="hidden print:block space-y-3">
                {exp.itinerary.map((d) => (
                  <div key={`print-day-${d.day}`} className="border-b border-[#E2DAD0] pb-2.5 print-keep">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#BE5224]">
                      Day {String(d.day).padStart(2, '0')} — {d.title}
                    </p>
                    <p className="text-xs text-[#121A17] mt-1 leading-relaxed">{d.description}</p>
                    {(d.route || d.altitude || d.accommodation || d.meals) && (
                      <p className="text-[10px] text-[#525E58] mt-1">
                        {[
                          d.route ? `Route: ${d.route}` : null,
                          d.altitude ? `Elevation: ${d.altitude}` : null,
                          d.accommodation ? `Stay: ${d.accommodation}` : null,
                          d.meals ? `Meals: ${d.meals}` : null,
                        ]
                          .filter(Boolean)
                          .join(' • ')}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Accommodation & Meals */}
            <section id="stays" className="scroll-mt-32 sm:scroll-mt-36 grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
              <Reveal className="bg-white border border-[#E2DAD0] rounded-2xl overflow-hidden shadow-[0_12px_30px_-16px_rgba(14,28,23,0.12)]">
                <div
                  aria-hidden="true"
                  className="h-[2px] w-full bg-gradient-to-r from-[#BE5224] via-[#D6A24C] to-[#174233]"
                />
                <div className="p-5 sm:p-6 space-y-2">
                  <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#BE5224] flex items-center gap-2">
                    <span className="h-7 w-7 rounded-full bg-[#BE5224]/12 text-[#BE5224] inline-flex items-center justify-center shrink-0">
                      <BedDouble className="h-3.5 w-3.5" />
                    </span>
                    Accommodation
                  </p>
                  <p className="text-sm text-[#525E58] leading-relaxed">{exp.accommodation}</p>
                </div>
              </Reveal>
              <Reveal delay={0.08} className="bg-white border border-[#E2DAD0] rounded-2xl overflow-hidden shadow-[0_12px_30px_-16px_rgba(14,28,23,0.12)]">
                <div
                  aria-hidden="true"
                  className="h-[2px] w-full bg-gradient-to-r from-[#BE5224] via-[#D6A24C] to-[#174233]"
                />
                <div className="p-5 sm:p-6 space-y-2">
                  <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#BE5224] flex items-center gap-2">
                    <span className="h-7 w-7 rounded-full bg-[#BE5224]/12 text-[#BE5224] inline-flex items-center justify-center shrink-0">
                      <Utensils className="h-3.5 w-3.5" />
                    </span>
                    Meals
                  </p>
                  <p className="text-sm text-[#525E58] leading-relaxed">{exp.meals}</p>
                </div>
              </Reveal>
            </section>

            {/* Inclusions & Exclusions */}
            <section id="inclusions" className="scroll-mt-32 sm:scroll-mt-36 grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
              <Reveal className="bg-white border border-[#E2DAD0] rounded-2xl overflow-hidden shadow-[0_12px_30px_-16px_rgba(14,28,23,0.12)]">
                <div
                  aria-hidden="true"
                  className="h-[2px] w-full bg-gradient-to-r from-[#174233] via-[#D6A24C] to-[#BE5224]"
                />
                <div className="p-5 sm:p-6">
                  <h3 className="font-display text-xl font-semibold mb-4 text-[#0C1512]">
                    Included Services
                  </h3>
                  <ul className="space-y-2.5 text-sm text-[#525E58]">
                    {exp.inclusions.map((inc) => (
                      <li key={inc} className="flex items-start gap-2.5">
                        <span className="h-5 w-5 rounded-full bg-[#174233]/12 text-[#174233] flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="h-3 w-3" />
                        </span>
                        <span className="leading-snug break-words">{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>

              <Reveal delay={0.08} className="bg-white border border-[#E2DAD0] rounded-2xl overflow-hidden shadow-[0_12px_30px_-16px_rgba(14,28,23,0.12)]">
                <div
                  aria-hidden="true"
                  className="h-[2px] w-full bg-gradient-to-r from-[#BE5224] via-[#D6A24C] to-[#174233]"
                />
                <div className="p-5 sm:p-6">
                  <h3 className="font-display text-xl font-semibold mb-4 text-[#BE5224]">
                    Excluded Services
                  </h3>
                  <ul className="space-y-2.5 text-sm text-[#525E58]">
                    {exp.exclusions.map((exc) => (
                      <li key={exc} className="flex items-start gap-2.5">
                        <span className="h-5 w-5 rounded-full bg-[#BE5224]/12 text-[#BE5224] flex items-center justify-center shrink-0 mt-0.5">
                          <XIcon className="h-3 w-3" />
                        </span>
                        <span className="leading-snug break-words">{exc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </section>

            {/* Photo Gallery with Lightbox */}
            {exp.gallery.length > 0 && (
              <section id="gallery" className="scroll-mt-32 sm:scroll-mt-36 space-y-5">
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
            <section id="faqs" className="scroll-mt-32 sm:scroll-mt-36 space-y-5">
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
            liveDepartures={exp.liveDepartures}
            whatsappIndia={siteData.brand.contact.whatsappIndia}
            brandName={siteData.brand.name}
            showPricesPublicly={siteData.payments.showPricesPublicly}
            depositPercentage={siteData.payments.depositPercentage}
          />
        </div>

        {/* Related Expeditions */}
        {related.length > 0 && (
          <section className="mt-10 sm:mt-14 pt-8 sm:pt-10 border-t border-[#E2DAD0]">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#121A17] mb-8">
              Related Expeditions
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-7">
              {related.map((item) => (
                <ExpeditionCard key={item.id} expedition={item} />
              ))}
            </div>
          </section>
        )}
      </Container>

      {/* Mobile & Tablet Bottom Sticky Bar */}
      <div
        data-no-print="true"
        className="fixed bottom-0 left-0 right-0 z-30 lg:hidden bg-[#0C1512] text-white border-t border-white/15 px-3.5 sm:px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-3 shadow-[0_-8px_24px_-8px_rgba(0,0,0,0.35)]"
      >
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#D6A24C] break-words leading-snug">{exp.duration}</p>
          <p className="text-xs font-medium break-words leading-snug">
            {siteData.payments.showPricesPublicly ? exp.priceNote : 'Enquire for Confirmed Pricing'}
          </p>
        </div>
        <Link
          href={`/booking/${exp.slug}`}
          className="rounded-full min-h-[40px] inline-flex items-center bg-[#BE5224] hover:bg-[#9E421B] text-white px-4 sm:px-5 py-2 text-xs font-semibold tracking-[0.12em] uppercase shrink-0 transition-colors"
        >
          Book / Enquire
        </Link>
      </div>
    </div>
  );
}
