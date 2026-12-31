import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import {
  Calendar,
  Check,
  Clock,
  Compass,
  Gauge,
  MapPin,
  Mountain,
  Sun,
  X as XIcon,
  ArrowRight,
  BedDouble,
  Utensils,
} from 'lucide-react';
import { expeditions } from '@/data/expeditions';
import { getLiveExpeditionBySlug, getLiveExpeditions, getLiveFaqs, getLiveSiteConfig } from '@/lib/live-catalog';
import { Container } from '@/components/atoms/Container';
import { Button } from '@/components/atoms/Button';
import { ItineraryAccordion } from '@/components/expeditions/ItineraryAccordion';
import { ExpeditionCard } from '@/components/molecules/ExpeditionCard';
import { siteConfig } from '@/config/site';
import { formatWhatsAppUrl } from '@/lib/utils';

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
    <Suspense fallback={<div className="min-h-screen bg-[#F8F6F1] pt-36" />}>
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

  const whatsappUrl = formatWhatsAppUrl(
    siteData.brand.contact.whatsappIndia,
    `Hi ${siteData.brand.name}, I would like the full itinerary and pricing for ${exp.title}.`
  );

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

  return (
    <div className="bg-[#F8F6F1] pb-28 lg:pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(tripSchema) }}
      />

      {/* 1. Cinematic Hero */}
      <section className="relative min-h-[62vh] flex items-end pt-36 pb-14 bg-[#111315] text-white overflow-hidden">
        <Image
          src={exp.heroImage}
          alt={exp.title}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111315] via-[#111315]/55 to-black/30" />
        <Container className="relative z-10">
          <div className="flex flex-wrap items-center gap-2.5 mb-4">
            <span className="bg-[#C85A28] text-white px-3 py-1 text-[11px] font-semibold tracking-[0.16em] uppercase">
              {exp.category}
            </span>
            <span className="bg-white/15 backdrop-blur-xs text-white px-3 py-1 text-[11px] font-semibold tracking-[0.16em] uppercase">
              {exp.country}
            </span>
            {exp.availabilityNote && (
              <span className="bg-[#D9922B] text-[#111315] px-3 py-1 text-[11px] font-semibold tracking-[0.14em] uppercase">
                {exp.availabilityNote}
              </span>
            )}
          </div>
          <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-medium max-w-4xl leading-[1.08]">
            {exp.title}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-white/80 max-w-2xl">{exp.subtitle}</p>
        </Container>
      </section>

      {/* Key Specs Strip */}
      <section className="bg-[#14241B] text-[#F8F6F1] border-b border-white/10">
        <Container className="py-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 text-xs">
          <div>
            <p className="text-[#D9922B] uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" /> Duration
            </p>
            <p className="mt-1 font-medium text-sm">{exp.duration}</p>
          </div>
          {exp.distance && (
            <div>
              <p className="text-[#D9922B] uppercase tracking-wider flex items-center gap-1.5">
                <Compass className="h-3.5 w-3.5" /> Distance
              </p>
              <p className="mt-1 font-medium text-sm">{exp.distance}</p>
            </div>
          )}
          <div>
            <p className="text-[#D9922B] uppercase tracking-wider flex items-center gap-1.5">
              <Gauge className="h-3.5 w-3.5" /> Difficulty
            </p>
            <p className="mt-1 font-medium text-sm">{exp.difficulty}</p>
          </div>
          <div>
            <p className="text-[#D9922B] uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" /> Destination
            </p>
            <p className="mt-1 font-medium text-sm">{exp.destination}</p>
          </div>
          {exp.maxAltitude && (
            <div>
              <p className="text-[#D9922B] uppercase tracking-wider flex items-center gap-1.5">
                <Mountain className="h-3.5 w-3.5" /> Max Altitude
              </p>
              <p className="mt-1 font-medium text-sm">{exp.maxAltitude}</p>
            </div>
          )}
          {exp.weather && (
            <div>
              <p className="text-[#D9922B] uppercase tracking-wider flex items-center gap-1.5">
                <Sun className="h-3.5 w-3.5" /> Weather
              </p>
              <p className="mt-1 font-medium text-sm">{exp.weather}</p>
            </div>
          )}
        </Container>
      </section>

      {/* Main Content + Sticky Desktop Booking Panel */}
      <Container className="pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Content */}
          <div className="lg:col-span-8 space-y-14">
            {/* Overview & Highlights */}
            <section className="space-y-5">
              <h2 className="font-display text-2xl sm:text-3xl font-medium">
                About the Expedition
              </h2>
              <p className="text-base text-[#525852] leading-relaxed">{exp.summary}</p>
              <p className="text-base text-[#525852] leading-relaxed">{exp.aboutDestination}</p>
              <div className="bg-white border border-[#DDD6C9] p-6 mt-6">
                <h3 className="font-display text-lg font-medium mb-4">Tour Highlights</h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#141714]">
                  {exp.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5">
                      <Check className="h-4 w-4 text-[#C85A28] shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-[#EFEAE0] border border-[#DDD6C9] p-5 text-sm text-[#141714]">
                <span className="font-semibold uppercase tracking-wider text-xs text-[#C85A28]">
                  Terrain Profile:
                </span>{' '}
                {exp.terrain}
              </div>
            </section>

            {/* Day-by-Day Itinerary */}
            <section className="space-y-5">
              <h2 className="font-display text-2xl sm:text-3xl font-medium">
                Day-by-Day Itinerary
              </h2>
              <ItineraryAccordion days={exp.itinerary} />
            </section>

            {/* Accommodation & Meals */}
            <section className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-white border border-[#DDD6C9] p-6 space-y-2">
                <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#C85A28] flex items-center gap-2">
                  <BedDouble className="h-4 w-4" /> Accommodation
                </p>
                <p className="text-sm text-[#525852] leading-relaxed">{exp.accommodation}</p>
              </div>
              <div className="bg-white border border-[#DDD6C9] p-6 space-y-2">
                <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#C85A28] flex items-center gap-2">
                  <Utensils className="h-4 w-4" /> Meals
                </p>
                <p className="text-sm text-[#525852] leading-relaxed">{exp.meals}</p>
              </div>
            </section>

            {/* Inclusions & Exclusions */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white border border-[#DDD6C9] p-6">
                <h3 className="font-display text-lg font-medium mb-4 text-[#14241B]">
                  Included Services
                </h3>
                <ul className="space-y-2.5 text-sm text-[#525852]">
                  {exp.inclusions.map((inc) => (
                    <li key={inc} className="flex items-start gap-2.5">
                      <Check className="h-4 w-4 text-[#14241B] shrink-0 mt-0.5" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white border border-[#DDD6C9] p-6">
                <h3 className="font-display text-lg font-medium mb-4 text-[#C85A28]">
                  Excluded Services
                </h3>
                <ul className="space-y-2.5 text-sm text-[#525852]">
                  {exp.exclusions.map((exc) => (
                    <li key={exc} className="flex items-start gap-2.5">
                      <XIcon className="h-4 w-4 text-[#C85A28] shrink-0 mt-0.5" />
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Photo Gallery */}
            {exp.gallery.length > 0 && (
              <section className="space-y-5">
                <h2 className="font-display text-2xl sm:text-3xl font-medium">
                  Expedition Gallery
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {exp.gallery.map((img, i) => (
                    <div
                      key={`${img}-${i}`}
                      className="relative aspect-[16/10] overflow-hidden border border-[#DDD6C9] bg-[#14241B]"
                    >
                      <Image
                        src={img}
                        alt={`${exp.title} photo ${i + 1}`}
                        fill
                        sizes="(max-width: 768px) 100vw, 40vw"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* FAQs */}
            <section className="space-y-5">
              <h2 className="font-display text-2xl sm:text-3xl font-medium">
                Frequently Asked Questions
              </h2>
              <div className="space-y-3">
                {liveFaqs.slice(0, 4).map((f) => (
                  <div key={f.id} className="bg-white border border-[#DDD6C9] p-5">
                    <h3 className="font-display text-base font-medium text-[#141714]">
                      {f.question}
                    </h3>
                    <p className="mt-2 text-sm text-[#525852] leading-relaxed">{f.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Sticky Booking Panel */}
          <aside className="lg:col-span-4 lg:sticky lg:top-32 space-y-6">
            <div className="bg-[#14241B] text-[#F8F6F1] p-7 border border-white/10 space-y-6">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#D9922B]">
                  Expedition Reservation
                </p>
                <h2 className="font-display text-2xl font-medium mt-1">{exp.priceNote}</h2>
                <p className="text-xs text-[#F8F6F1]/70 mt-2">
                  Custom group &amp; private departure quotes are confirmed directly by our expedition desk.
                </p>
              </div>

              <div className="space-y-3 pt-4 border-t border-white/10 text-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#D9922B] flex items-center gap-2">
                  <Calendar className="h-4 w-4" /> Departure Windows
                </p>
                <ul className="space-y-1.5 text-[#F8F6F1]/85">
                  {exp.departureDates.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3 pt-2">
                <Button href={`/booking/${exp.slug}`} variant="primary" size="lg" className="w-full">
                  Book / Request Spot
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 border border-white/25 hover:border-[#D9922B] text-white px-6 py-3.5 text-xs font-medium tracking-[0.14em] uppercase transition-colors"
                >
                  WhatsApp for Itinerary
                </a>
              </div>

              <p className="text-[11px] text-[#F8F6F1]/60 leading-relaxed">
                30% deposit reserves your slot; 100% advance required prior to departure via bank transfer or check.
              </p>
            </div>
          </aside>
        </div>

        {/* Related Expeditions */}
        {related.length > 0 && (
          <section className="mt-20 pt-14 border-t border-[#DDD6C9]">
            <h2 className="font-display text-2xl sm:text-3xl font-medium mb-8">
              Related Expeditions
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {related.map((item) => (
                <ExpeditionCard key={item.id} expedition={item} />
              ))}
            </div>
          </section>
        )}
      </Container>

      {/* Mobile Bottom CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-30 lg:hidden bg-[#14241B] text-white border-t border-white/15 px-4 py-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-wider text-[#D9922B] truncate">{exp.duration}</p>
          <p className="text-xs font-medium truncate">{exp.priceNote}</p>
        </div>
        <Link
          href={`/booking/${exp.slug}`}
          className="bg-[#C85A28] text-white px-5 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase shrink-0"
        >
          Book / Enquire
        </Link>
      </div>
    </div>
  );
}
