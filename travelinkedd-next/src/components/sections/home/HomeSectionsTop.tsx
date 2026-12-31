'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Play, Calendar, MapPin, Clock, Gauge } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { Button } from '@/components/atoms/Button';
import { Reveal } from '@/components/animations/Reveal';
import { AnimatedCounter } from '@/components/animations/AnimatedCounter';
import { ExpeditionCarousel } from '@/components/shared/ExpeditionCarousel';
import { GlimpseDeckModal } from '@/components/sections/home/GlimpseDeckModal';
import { expeditions as staticExpeditions } from '@/data/expeditions';
import { getDefaultSiteConfig, type EnrichedExpedition, type LiveSiteData } from '@/lib/site-defaults';
import { cn, sanitizeCmsHtml } from '@/lib/utils';

const storyDestinations = [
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

const inboundTours = [
  {
    country: 'India',
    title: 'Kerala',
    subtitle: 'God’s Own Country',
    image: '/images/destinations/kerala-munnar.jpg',
    href: '/destinations/india',
  },
  {
    country: 'India',
    title: 'Rajasthan',
    subtitle: 'Epitome of Heritage',
    image: '/images/expeditions/rajasthan-full.jpg',
    href: '/destinations/india',
  },
  {
    country: 'India',
    title: 'Ladakh',
    subtitle: 'The Land of High Passes',
    image: '/images/expeditions/ladakh.jpg',
    href: '/expeditions/ladakh-expedition',
  },
  {
    country: 'Nepal',
    title: 'Manang',
    subtitle: 'The gateway to Thorong La Pass or Tilicho Lake',
    image: '/images/expeditions/manang-real.jpg',
    href: '/expeditions/manang-expedition',
  },
  {
    country: 'Nepal',
    title: 'Upper Mustang',
    subtitle: 'The Forbidden Kingdom of Nepal',
    image: '/images/expeditions/mustang-real.jpg',
    href: '/expeditions/upper-mustang-expedition',
  },
];

export function HomeSectionsTop({
  liveExpeditions,
  liveSiteData,
}: {
  liveExpeditions?: EnrichedExpedition[];
  liveSiteData?: LiveSiteData;
}) {
  const [activeInboundFilter, setActiveInboundFilter] = useState<'All' | 'India' | 'Nepal'>('All');
  const [deckOpen, setDeckOpen] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);
  const [selectedUpcomingIdx, setSelectedUpcomingIdx] = useState(0);

  const site = liveSiteData ?? getDefaultSiteConfig();
  const allExpeditions = liveExpeditions && liveExpeditions.length > 0 ? liveExpeditions : staticExpeditions;
  const motoHighlights = allExpeditions.filter((e) =>
    ['ladakh-expedition', 'tibet-expedition', 'upper-mustang-expedition'].includes(e.slug)
  );
  const upcomingHighlights = allExpeditions.filter((e) =>
    [
      'kyrgyzstan-winter-4x4-expedition',
      'zanskar-4wd-motorcycle-expedition',
      'sikkim-luxury-motorcycle-expedition',
      'bhutan-motorcycle-expedition',
    ].includes(e.slug)
  );
  const aboutPage = site.pages['about-us'];

  const filteredInbound =
    activeInboundFilter === 'All'
      ? inboundTours
      : inboundTours.filter((t) => t.country === activeInboundFilter);

  const activeUpcoming = upcomingHighlights[selectedUpcomingIdx] || upcomingHighlights[0];

  return (
    <>
      {/* Quick Destination Story Strip (Signature Indian Travel UX) */}
      <section className="bg-white border-b border-black/6 py-7">
        <Container>
          <div className="flex items-center gap-5 overflow-x-auto pb-2 no-scrollbar">
            {storyDestinations.map((dest) => (
              <Link
                key={dest.name}
                href={dest.href}
                className="group flex flex-col items-center gap-2 shrink-0 min-w-[82px]"
              >
                <div className="relative w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full p-[2.5px] bg-gradient-to-tr from-[#D47422] to-[#E5A13B] group-hover:scale-105 transition-transform">
                  <div className="relative w-full h-full rounded-full overflow-hidden border-2 border-white">
                    <Image
                      src={dest.img}
                      alt={dest.name}
                      fill
                      sizes="72px"
                      className="object-cover"
                    />
                  </div>
                </div>
                <span className="text-xs font-medium text-[#121A1F] group-hover:text-[#D47422] transition-colors whitespace-nowrap">
                  {dest.name}
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* Upcoming Expeditions Interactive Spotlight (Clean Real Photos — Zero Flyer Overlays) */}
      <section className="py-16 lg:py-24 bg-[#FAF7F2]">
        <Container>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#D47422]">
                2027 Departures
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#121A1F] mt-1">
                Check Out Our Upcoming Trips
              </h2>
            </div>
            <Button href="/upcoming-tours" variant="outline" size="sm">
              Full Schedule
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Selector List */}
            <div className="lg:col-span-5 flex flex-col gap-3">
              {upcomingHighlights.map((exp, idx) => {
                const isSelected = idx === selectedUpcomingIdx;
                return (
                  <button
                    key={exp.id}
                    type="button"
                    onClick={() => setSelectedUpcomingIdx(idx)}
                    className={cn(
                      'w-full text-left p-4 sm:p-5 rounded-2xl transition-all duration-300 flex items-center gap-4 cursor-pointer border',
                      isSelected
                        ? 'bg-[#0F1E26] text-white border-[#0F1E26] shadow-lg'
                        : 'bg-white text-[#121A1F] border-black/8 hover:border-[#D47422]/50'
                    )}
                  >
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-[#0F1E26]">
                      <Image
                        src={exp.heroImage}
                        alt={exp.title}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-[11px] font-medium">
                        <span className={isSelected ? 'text-[#E5A13B]' : 'text-[#D47422]'}>
                          {exp.country}
                        </span>
                        <span className="opacity-40">•</span>
                        <span className={isSelected ? 'text-white/75' : 'text-[#4C5B63]'}>
                          {exp.category}
                        </span>
                      </div>
                      <h3 className="font-display text-base font-semibold truncate mt-0.5">
                        {exp.title}
                      </h3>
                      <p
                        className={cn(
                          'text-xs mt-1 flex items-center gap-1.5',
                          isSelected ? 'text-white/75' : 'text-[#4C5B63]'
                        )}
                      >
                        <Calendar className="h-3.5 w-3.5 text-[#D47422]" />
                        {exp.departureDates[0]} • {exp.duration}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right Active Spotlight Card */}
            <div className="lg:col-span-7 relative min-h-[420px] rounded-3xl overflow-hidden bg-[#0F1E26] text-white flex flex-col justify-end shadow-xl">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeUpcoming.slug}
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45 }}
                  className="absolute inset-0"
                >
                  <Image
                    src={activeUpcoming.heroImage}
                    alt={activeUpcoming.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B141A] via-[#0B141A]/45 to-transparent" />
                </motion.div>
              </AnimatePresence>

              <div className="relative z-10 p-7 sm:p-10 space-y-4">
                {activeUpcoming.availabilityNote && (
                  <span className="inline-block rounded-full bg-[#D47422] text-white px-3.5 py-1 text-xs font-semibold">
                    {activeUpcoming.availabilityNote}
                  </span>
                )}
                <h3 className="font-display text-2xl sm:text-3xl font-semibold">
                  {activeUpcoming.title}
                </h3>
                <p className="text-sm text-white/85 max-w-xl leading-relaxed">
                  {activeUpcoming.summary}
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Button href={`/booking/${activeUpcoming.slug}`} variant="primary" size="sm">
                    Book / Enquire Now
                  </Button>
                  <Button href={`/expeditions/${activeUpcoming.slug}`} variant="light" size="sm">
                    View Full Itinerary
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* About Travelinkedd + Real Video Preview */}
      <section className="py-16 lg:py-24 bg-white">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <Reveal className="lg:col-span-6 space-y-6">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#D47422]">
                {aboutPage?.subtitle || 'About Travelinkedd'}
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-tight text-[#121A1F]">
                {aboutPage?.title || 'We Are Best In Curating “Premium Travel Experiences”'}
              </h2>
              {aboutPage?.bodyHtml ? (
                <div
                  className="text-base text-[#4C5B63] leading-relaxed [&_p]:mb-4"
                  dangerouslySetInnerHTML={{ __html: sanitizeCmsHtml(aboutPage.bodyHtml) }}
                />
              ) : (
                <>
                  <p className="text-base text-[#4C5B63] leading-relaxed">
                    Travelinkedd Expeditions is a premium brand dedicated to curating luxury motorcycle and 4WD tours for those who seek adventure without compromising on comfort. We craft high-end, meticulously planned expeditions that blend thrilling rides with exclusive experiences, ensuring every journey is as seamless as it is unforgettable.
                  </p>
                  <p className="text-base text-[#4C5B63] leading-relaxed">
                    From handpicked luxury accommodations to expert-led support teams, we cater to discerning riders and drivers who appreciate the finer aspects of travel. At Travelinkedd Expeditions, it’s not just about the destination—it’s about the premium experience of getting there.
                  </p>
                </>
              )}

              <div className="grid grid-cols-3 gap-6 py-5 border-y border-black/10">
                <div>
                  <p className="font-display text-3xl font-semibold text-[#D47422]">
                    <AnimatedCounter target={22} suffix="+" />
                  </p>
                  <p className="text-xs text-[#4C5B63] mt-1">Years Experience</p>
                </div>
                <div>
                  <p className="font-display text-3xl font-semibold text-[#121A1F]">
                    <AnimatedCounter target={allExpeditions.length} suffix="+" />
                  </p>
                  <p className="text-xs text-[#4C5B63] mt-1">Expedition Routes</p>
                </div>
                <div>
                  <p className="font-display text-3xl font-semibold text-[#121A1F]">
                    <AnimatedCounter target={site.associates.length} />
                  </p>
                  <p className="text-xs text-[#4C5B63] mt-1">Global Associates</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3.5">
                <Button type="button" onClick={() => setDeckOpen(true)} variant="secondary">
                  <Play className="h-4 w-4" />
                  Catch a Glimpse Deck
                </Button>
                <Button href="/about" variant="outline">
                  Our Story
                </Button>
              </div>
            </Reveal>

            <Reveal delay={0.1} className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden shadow-xl aspect-[16/10] bg-[#0F1E26]">
                {videoOpen ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${site.brand.founder.youtubeVideoId}?autoplay=1`}
                    title="Travelinkedd Expeditions Film"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                ) : (
                  <>
                    <Image
                      src="/images/hero/himalaya-trek.jpg"
                      alt="Travelinkedd Himalayan Expeditions"
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex flex-col justify-between p-6">
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-white/90 text-[#121A1F] px-3.5 py-1 text-xs font-semibold">
                          Tailor-Made Experiences
                        </span>
                        <div className="relative h-7 w-24 bg-white/90 rounded-full px-2">
                          <Image
                            src="/images/trust/google-review.png"
                            alt="Google Reviews"
                            fill
                            sizes="96px"
                            className="object-contain p-1"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4">
                        <p className="text-white text-sm sm:text-base font-medium max-w-xs">
                          Watch how Travelinkedd curates Himalayan bike &amp; 4×4 convoys
                        </p>
                        <button
                          type="button"
                          onClick={() => setVideoOpen(true)}
                          aria-label="Play Travelinkedd video"
                          className="h-14 w-14 rounded-full bg-[#D47422] hover:bg-[#BA6117] text-white flex items-center justify-center shadow-xl hover:scale-105 transition-transform shrink-0 cursor-pointer"
                        >
                          <Play className="h-6 w-6 ml-0.5" />
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </Reveal>
          </div>
        </Container>
      </section>
      <GlimpseDeckModal open={deckOpen} onClose={() => setDeckOpen(false)} />

      {/* Our Motorcycle Expeditions (Clean Photo Cards) */}
      <section className="py-16 lg:py-24 bg-[#FAF7F2]">
        <Container>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#D47422]">
                {site.brand.partnerBadge}
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#121A1F] mt-1">
                Our Motorcycle Expeditions
              </h2>
            </div>
            <Button href="/expeditions/motorcycle" variant="outline" size="sm">
              Discover More
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {motoHighlights.map((exp) => (
              <Link
                key={exp.id}
                href={`/expeditions/${exp.slug}`}
                className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col border border-black/6"
              >
                <div className="relative aspect-[16/11] overflow-hidden bg-[#0F1E26]">
                  <Image
                    src={exp.heroImage}
                    alt={exp.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                  <span className="absolute top-4 left-4 rounded-full bg-white/95 text-[#121A1F] px-3 py-1 text-[11px] font-semibold">
                    {exp.country}
                  </span>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="font-display text-xl font-semibold text-[#121A1F] group-hover:text-[#D47422] transition-colors">
                      {exp.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#4C5B63] line-clamp-2 leading-relaxed">
                      {exp.summary}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-black/8 flex items-center justify-between text-xs text-[#4C5B63]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#121A1F]">
                      <Clock className="h-3.5 w-3.5 text-[#D47422]" />
                      {exp.duration}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#121A1F]">
                      <Gauge className="h-3.5 w-3.5 text-[#D47422]" />
                      {exp.difficulty}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#D47422]">
                      View <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* Travelinkedd INBOUND (Exact Destinations With Verified Real Photos) */}
      <section className="py-16 lg:py-24 bg-white">
        <Container>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#D47422]">
                Travelinkedd Inbound
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#121A1F] mt-1">
                Curated Journeys Across India &amp; Nepal
              </h2>
              <p className="text-sm text-[#4C5B63] mt-2">
                You choose your travel dates and we curate it for you—perfect travel plans tailored around your group.
              </p>
            </div>
            <div className="flex gap-2">
              {(['All', 'India', 'Nepal'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveInboundFilter(tab)}
                  className={cn(
                    'px-4 py-2 text-xs font-semibold rounded-full transition-colors cursor-pointer',
                    activeInboundFilter === tab
                      ? 'bg-[#0F1E26] text-white'
                      : 'bg-[#FAF7F2] text-[#121A1F] hover:bg-[#EFEAE0]'
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8">
            <ExpeditionCarousel>
              {filteredInbound.map((item) => (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group relative aspect-[3/4] rounded-2xl overflow-hidden bg-[#0F1E26] block shadow-md"
                >
                  <Image
                    src={item.image}
                    alt={`${item.title} — ${item.subtitle}`}
                    fill
                    sizes="(max-width: 768px) 82vw, 25vw"
                    className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#E5A13B] flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {item.country}
                    </p>
                    <h3 className="font-display text-xl font-semibold mt-1 group-hover:text-[#E5A13B] transition-colors flex items-center justify-between">
                      {item.title}
                      <ArrowUpRight className="h-4 w-4 opacity-80" />
                    </h3>
                    <p className="text-xs text-white/85 mt-1 leading-snug">{item.subtitle}</p>
                  </div>
                </Link>
              ))}
            </ExpeditionCarousel>
          </div>
        </Container>
      </section>
    </>
  );
}
