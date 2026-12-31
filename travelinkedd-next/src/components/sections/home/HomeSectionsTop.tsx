'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Play, Calendar, MapPin, Clock, Gauge } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { Button } from '@/components/atoms/Button';
import { Reveal } from '@/components/animations/Reveal';
import { ImageReveal } from '@/components/animations/ImageReveal';
import { StaggerGrid } from '@/components/animations/StaggerGrid';
import { AnimatedCounter } from '@/components/animations/AnimatedCounter';
import { ExpeditionCarousel } from '@/components/shared/ExpeditionCarousel';
import { RouteMarquee } from '@/components/shared/RouteMarquee';
import { ExpeditionCategoriesShowcase } from '@/components/sections/home/ExpeditionCategoriesShowcase';
import { ExpeditionRouteMap } from '@/components/sections/home/ExpeditionRouteMap';
import { GlimpseDeckModal } from '@/components/sections/home/GlimpseDeckModal';
import { expeditions as staticExpeditions } from '@/data/expeditions';
import { getDefaultSiteConfig, type EnrichedExpedition, type LiveSiteData } from '@/lib/site-defaults';
import { cn, isDynamicMediaUrl, sanitizeCmsHtml } from '@/lib/utils';
import type { Destination } from '@/types';

const PREFERRED_MOTO_SLUGS = ['ladakh-expedition', 'tibet-expedition', 'upper-mustang-expedition'];

export function HomeSectionsTop({
  liveExpeditions,
  liveSiteData,
  liveDestinations,
}: {
  liveExpeditions?: EnrichedExpedition[];
  liveSiteData?: LiveSiteData;
  liveDestinations?: Destination[];
}) {
  const [activeInboundFilter, setActiveInboundFilter] = useState<string>('All');
  const [deckOpen, setDeckOpen] = useState(false);
  const [videoOpen, setVideoOpen] = useState(false);
  const [selectedUpcomingIdx, setSelectedUpcomingIdx] = useState(0);

  const site = liveSiteData ?? getDefaultSiteConfig();
  const allExpeditions = liveExpeditions && liveExpeditions.length > 0 ? liveExpeditions : staticExpeditions;

  const preferredMoto = allExpeditions.filter((e) => PREFERRED_MOTO_SLUGS.includes(e.slug));
  const extraMoto = allExpeditions.filter(
    (e) =>
      !PREFERRED_MOTO_SLUGS.includes(e.slug) &&
      (e.category === 'Motorcycle' || e.categories.includes('Motorcycle'))
  );
  const motoHighlights = [...preferredMoto, ...extraMoto].slice(0, 3);

  const upcomingDynamic = allExpeditions.filter((e) => e.upcoming);
  const upcomingHighlights =
    upcomingDynamic.length > 0 ? upcomingDynamic : allExpeditions.slice(0, 4);

  const aboutPage = site.pages['about-us'];
  const inboundItems = site.inboundSection.items;
  const inboundFilters = ['All', ...Array.from(new Set(inboundItems.map((t) => t.country)))];

  const filteredInbound =
    activeInboundFilter === 'All'
      ? inboundItems
      : inboundItems.filter((t) => t.country === activeInboundFilter);

  const safeUpcomingIdx = selectedUpcomingIdx % upcomingHighlights.length;
  const activeUpcoming = upcomingHighlights[safeUpcomingIdx] || upcomingHighlights[0];

  return (
    <>
      {/* Quick Destination Showcase Rail */}
      {site.features.showStoryStrip && (
      <section className="bg-[#F4F0E8] border-b border-[#E2DAD0] py-3.5 sm:py-4.5">
        <Container>
          <div className="flex items-stretch gap-2.5 sm:gap-3.5 overflow-x-auto pb-1 no-scrollbar snap-x snap-mandatory">
            {site.storyStrip.map((dest) => (
              <Link
                key={`${dest.name}-${dest.href}`}
                href={dest.href}
                data-cursor="EXPLORE"
                className="group shrink-0 w-[102px] min-[375px]:w-[116px] sm:w-[136px] snap-start flex flex-col bg-white border border-[#E2DAD0] hover:border-[#BE5224] rounded-lg overflow-hidden shadow-[0_6px_18px_-14px_rgba(12,21,18,0.16)] hover:shadow-[0_16px_30px_-14px_rgba(190,82,36,0.28)] hover:-translate-y-1 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0C1512]">
                  <Image
                    src={dest.img}
                    alt={dest.name}
                    fill
                    unoptimized={isDynamicMediaUrl(dest.img)}
                    sizes="136px"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                  />
                </div>
                <span className="px-2.5 py-2 text-[11px] font-semibold tracking-wide text-[#121A17] group-hover:text-[#BE5224] transition-colors truncate text-center">
                  {dest.name}
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </section>
      )}

      {/* Upcoming 2027 Expeditions Interactive Showcase */}
      {site.features.showUpcomingTrips && (
      <section className="py-8 sm:py-12 lg:py-14 xl:py-16 bg-[#F4F0E8]">
        <Container className="space-y-6 sm:space-y-8">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#E2DAD0]">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#BE5224]">
                2027 Departures
              </span>
              <h2 className="font-display text-2xl min-[375px]:text-[27px] sm:text-4xl lg:text-[44px] font-semibold tracking-tight text-[#121A17] mt-2 leading-tight">
                Check Out Our{' '}
                <span className="font-editorial italic font-normal text-[#BE5224]">
                  Upcoming
                </span>{' '}
                Trips
              </h2>
            </div>
            <Button href="/upcoming-tours" variant="outline" size="sm" className="w-full sm:w-auto">
              Full Schedule
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Selector Rail with layoutId Active Pill */}
            <div className="lg:col-span-5 flex lg:flex-col gap-3 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 no-scrollbar snap-x snap-mandatory">
              {upcomingHighlights.map((exp, idx) => {
                const isSelected = idx === safeUpcomingIdx;
                return (
                  <button
                    key={exp.id}
                    type="button"
                    onClick={() => setSelectedUpcomingIdx(idx)}
                    className={cn(
                      'relative shrink-0 w-[82vw] max-w-[290px] lg:w-full snap-start text-left p-3 sm:p-4 rounded-lg transition-all duration-200 flex items-center gap-3 cursor-pointer border',
                      isSelected
                        ? 'border-[#0C1512] text-white'
                        : 'bg-white text-[#121A17] border-[#E2DAD0] hover:border-[#BE5224]/60 hover:translate-x-1 shadow-[0_6px_18px_-14px_rgba(12,21,18,0.16)]'
                    )}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="upcoming-active-bg"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-[#0C1512] shadow-lg shadow-[#0C1512]/20"
                      />
                    )}
                    <div className="relative z-10 w-14 h-14 sm:w-16 sm:h-16 rounded-md overflow-hidden shrink-0 bg-[#0C1512]">
                      <Image
                        src={exp.heroImage}
                        alt={exp.title}
                        fill
                        unoptimized={isDynamicMediaUrl(exp.heroImage)}
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="relative z-10 min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider">
                        <span className={isSelected ? 'text-[#D6A24C]' : 'text-[#BE5224]'}>
                          {exp.country}
                        </span>
                        <span className="opacity-40">/</span>
                        <span className={isSelected ? 'text-white/70' : 'text-[#525E58]'}>
                          {exp.category}
                        </span>
                      </div>
                      <h3 className="font-sans text-sm sm:text-[15px] font-semibold truncate mt-0.5">
                        {exp.title}
                      </h3>
                      <p
                        className={cn(
                          'text-[11px] mt-1 flex items-center gap-1.5 truncate',
                          isSelected ? 'text-white/75' : 'text-[#525E58]'
                        )}
                      >
                        <Calendar className="h-3 w-3 text-[#D6A24C] shrink-0" />
                        <span className="truncate">{exp.departureDates[0]} • {exp.duration}</span>
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Spotlight Card with Cross-Zoom Animation */}
            <div
              data-cursor="VIEW ROUTE"
              className="lg:col-span-7 relative min-h-[310px] sm:min-h-[400px] lg:min-h-[420px] rounded-lg overflow-hidden bg-[#0C1512] text-white flex flex-col justify-end shadow-[0_24px_56px_-20px_rgba(12,21,18,0.42)]"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeUpcoming.slug}
                  initial={{ opacity: 0, scale: 1.06 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                >
                  <Image
                    src={activeUpcoming.heroImage}
                    alt={activeUpcoming.title}
                    fill
                    unoptimized={isDynamicMediaUrl(activeUpcoming.heroImage)}
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#08100D] via-[#08100D]/52 to-transparent" />
                </motion.div>
              </AnimatePresence>

              <AnimatePresence mode="wait">
                <motion.div
                  key={`copy-${activeUpcoming.slug}`}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  className="relative z-10 p-4 min-[375px]:p-5 sm:p-9 space-y-3 sm:space-y-4"
                >
                  {activeUpcoming.availabilityNote && (
                    <span className="inline-block rounded-full bg-[#BE5224] text-white px-3 py-1 text-[10px] font-semibold tracking-[0.14em] uppercase shadow-sm">
                      {activeUpcoming.availabilityNote}
                    </span>
                  )}
                  <h3 className="font-display text-xl min-[375px]:text-2xl sm:text-4xl font-semibold leading-tight tracking-tight">
                    {activeUpcoming.title}
                  </h3>
                  <p className="text-sm text-white/85 max-w-xl leading-relaxed line-clamp-3 sm:line-clamp-none">
                    {activeUpcoming.summary}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 pt-1">
                    <Button href={`/booking/${activeUpcoming.slug}`} variant="primary" size="sm" className="w-full sm:w-auto">
                      Book / Enquire Now
                    </Button>
                    <Button href={`/expeditions/${activeUpcoming.slug}`} variant="light" size="sm" className="w-full sm:w-auto">
                      View Full Itinerary
                    </Button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </Container>
      </section>
      )}

      {/* Signature Interactive Expanding Expedition Categories Showcase */}
      {site.features.showFormatPanels && (
        <ExpeditionCategoriesShowcase panels={site.formatPanels} />
      )}

      {/* About Travelinkedd + Interactive Expedition Film */}
      {site.features.showAboutSection && (
      <>
      <section className="py-8 sm:py-12 lg:py-14 xl:py-16 bg-[#F4F0E8] border-b border-[#E2DAD0]">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <Reveal direction="right" className="lg:col-span-6 space-y-6">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#BE5224]">
                {aboutPage?.subtitle || 'About Travelinkedd'}
              </span>
              <h2 className="font-display text-2xl min-[375px]:text-[27px] sm:text-4xl lg:text-[44px] font-semibold tracking-tight leading-[1.08] text-[#121A17]">
                {aboutPage?.title ? (
                  aboutPage.title
                ) : (
                  <>
                    We Are Best In Curating{' '}
                    <span className="font-editorial italic font-normal text-[#BE5224]">
                      “Premium Travel Experiences”
                    </span>
                  </>
                )}
              </h2>
              {aboutPage?.bodyHtml ? (
                <div
                  className="text-sm sm:text-base text-[#525E58] leading-relaxed [&_p]:mb-4"
                  dangerouslySetInnerHTML={{ __html: sanitizeCmsHtml(aboutPage.bodyHtml) }}
                />
              ) : (
                <>
                  <p className="text-sm sm:text-base text-[#525E58] leading-relaxed">
                    Travelinkedd Expeditions is a premium brand dedicated to curating luxury motorcycle and 4WD tours for those who seek adventure without compromising on comfort. We craft high-end, meticulously planned expeditions that blend thrilling rides with exclusive experiences, ensuring every journey is as seamless as it is unforgettable.
                  </p>
                  <p className="text-sm sm:text-base text-[#525E58] leading-relaxed">
                    From handpicked luxury accommodations to expert-led support teams, we cater to discerning riders and drivers who appreciate the finer aspects of travel. At Travelinkedd Expeditions, it’s not just about the destination—it’s about the premium experience of getting there.
                  </p>
                </>
              )}

              <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-1">
                <div className="rounded-lg bg-white border border-[#E2DAD0] p-2.5 sm:p-4 text-center sm:text-left">
                  <p className="font-display text-xl min-[375px]:text-2xl sm:text-3xl font-bold text-[#BE5224]">
                    <AnimatedCounter target={site.brand.experienceYears} suffix="+" />
                  </p>
                  <p className="text-[10px] sm:text-xs font-medium text-[#525E58] mt-1 leading-tight">Years Experience</p>
                </div>
                <div className="rounded-lg bg-white border border-[#E2DAD0] p-2.5 sm:p-4 text-center sm:text-left">
                  <p className="font-display text-xl min-[375px]:text-2xl sm:text-3xl font-bold text-[#121A17]">
                    <AnimatedCounter target={allExpeditions.length} suffix="+" />
                  </p>
                  <p className="text-[10px] sm:text-xs font-medium text-[#525E58] mt-1 leading-tight">Expedition Routes</p>
                </div>
                <div className="rounded-lg bg-white border border-[#E2DAD0] p-2.5 sm:p-4 text-center sm:text-left">
                  <p className="font-display text-xl min-[375px]:text-2xl sm:text-3xl font-bold text-[#121A17]">
                    <AnimatedCounter target={site.associates.length} />
                  </p>
                  <p className="text-[10px] sm:text-xs font-medium text-[#525E58] mt-1 leading-tight">Global Associates</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <Button type="button" onClick={() => setDeckOpen(true)} variant="secondary" className="w-full sm:w-auto">
                  <Play className="h-3.5 w-3.5" />
                  Catch a Glimpse Deck
                </Button>
                <Button href="/about" variant="outline" className="w-full sm:w-auto">
                  Our Story
                </Button>
              </div>
            </Reveal>

            <div className="lg:col-span-6" data-cursor={!videoOpen ? 'PLAY FILM' : undefined}>
              <ImageReveal className="rounded-lg border border-[#E2DAD0] aspect-[4/3] sm:aspect-[16/10] bg-[#0C1512] shadow-[0_24px_56px_-20px_rgba(12,21,18,0.3)] group">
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
                      src={site.brand.aboutVideoPoster}
                      alt="Travelinkedd Himalayan Expeditions"
                      fill
                      unoptimized={isDynamicMediaUrl(site.brand.aboutVideoPoster)}
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#08100D]/85 via-black/20 to-transparent flex flex-col justify-between p-3.5 sm:p-6">
                      <div className="flex items-center justify-between gap-2">
                        <span className="hidden sm:flex items-center gap-2 bg-[#08100D]/75 backdrop-blur-md border border-white/20 text-white px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase rounded-full truncate">
                          Tailor-Made Experiences
                        </span>
                        <span className="sm:hidden border border-white/25 bg-[#08100D]/65 backdrop-blur-xs text-white px-2.5 py-1 text-[9px] font-semibold tracking-[0.12em] uppercase rounded-full truncate">
                          Tailor-Made
                        </span>
                        <div className="relative h-6 w-20 sm:h-7 sm:w-24 bg-white rounded-md px-2 shadow-sm shrink-0">
                          <Image
                            src="/images/trust/google-review.png"
                            alt="Google Reviews"
                            fill
                            sizes="96px"
                            className="object-contain p-1"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 sm:gap-4">
                        <p className="text-white text-xs min-[375px]:text-sm sm:text-base font-medium max-w-xs leading-snug">
                          Watch how Travelinkedd curates Himalayan bike &amp; 4×4 convoys
                        </p>
                        <motion.button
                          type="button"
                          onClick={() => setVideoOpen(true)}
                          whileHover={{ scale: 1.09 }}
                          whileTap={{ scale: 0.94 }}
                          transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                          aria-label="Play Travelinkedd video"
                          className="relative h-11 w-11 sm:h-16 sm:w-16 rounded-full bg-[#BE5224] hover:bg-[#9E421B] text-white flex items-center justify-center shadow-xl transition-colors shrink-0 cursor-pointer"
                        >
                          <span className="absolute inset-0 rounded-full bg-[#BE5224] animate-pulse-ring -z-0" />
                          <Play className="relative z-10 h-4 w-4 sm:h-6 sm:w-6 ml-0.5" />
                        </motion.button>
                      </div>
                    </div>
                  </>
                )}
              </ImageReveal>
            </div>
          </div>
        </Container>
      </section>
      <GlimpseDeckModal
        open={deckOpen}
        onClose={() => setDeckOpen(false)}
        slides={site.glimpseDeck.slides}
        subtitle={site.glimpseDeck.title}
      />
      </>
      )}

      {/* Our Motorcycle Expeditions — Asymmetric Editorial Magazine Grid */}
      {site.features.showMotorcycleGrid && (
      <section className="py-8 sm:py-12 lg:py-14 xl:py-16 bg-[#EAE3D6] bg-topo-light">
        <Container>
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#D8CEC0] mb-5 sm:mb-7">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#BE5224]">
                {site.brand.partnerBadge}
              </span>
              <h2 className="font-display text-2xl min-[375px]:text-[27px] sm:text-4xl lg:text-[44px] font-semibold tracking-tight text-[#121A17] mt-2 leading-tight">
                Our{' '}
                <span className="font-editorial italic font-normal text-[#BE5224]">
                  Motorcycle
                </span>{' '}
                Expeditions
              </h2>
            </div>
            <Button href="/expeditions/motorcycle" variant="outline" size="sm" className="w-full sm:w-auto">
              Discover More
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Reveal>

          {motoHighlights.length > 0 && (
            <StaggerGrid className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
              {/* Featured Wide Magazine Spotlight Card */}
              <Link
                data-stagger-item
                data-cursor="VIEW ROUTE"
                href={`/expeditions/${motoHighlights[0].slug}`}
                className="lg:col-span-7 relative group min-h-[340px] sm:min-h-[420px] lg:min-h-[520px] rounded-lg overflow-hidden bg-[#0C1512] border border-[#E2DAD0] shadow-[0_22px_50px_-20px_rgba(12,21,18,0.38)] flex flex-col justify-end p-5 sm:p-8 text-white"
              >
                <Image
                  src={motoHighlights[0].heroImage}
                  alt={motoHighlights[0].title}
                  fill
                  unoptimized={isDynamicMediaUrl(motoHighlights[0].heroImage)}
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-106"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08100D]/92 via-[#08100D]/38 to-transparent" />
                <span className="absolute top-4 left-4 bg-[#0C1512]/85 backdrop-blur-xs text-[#D6A24C] border border-white/15 px-3 py-1 text-[10px] font-semibold tracking-[0.16em] uppercase rounded-md">
                  {motoHighlights[0].country} • Flagship Route
                </span>
                <div className="relative z-10 space-y-3">
                  <h3 className="font-display text-2xl sm:text-4xl font-semibold text-white group-hover:text-[#D6A24C] transition-colors leading-tight">
                    {motoHighlights[0].title}
                  </h3>
                  <p className="text-sm text-white/84 line-clamp-2 max-w-xl leading-relaxed">
                    {motoHighlights[0].summary}
                  </p>
                  <div className="pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-4 text-xs text-white/85">
                    <div className="flex items-center gap-4">
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Clock className="h-3.5 w-3.5 text-[#D6A24C]" />
                        {motoHighlights[0].duration}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Gauge className="h-3.5 w-3.5 text-[#D6A24C]" />
                        {motoHighlights[0].difficulty}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 font-semibold uppercase tracking-[0.14em] text-[11px] text-[#D6A24C]">
                      View Route <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </div>
              </Link>

              {/* Two Stacked Tall Editorial Cards */}
              <div className="lg:col-span-5 flex flex-col gap-5 lg:gap-6">
                {motoHighlights.slice(1, 3).map((exp) => (
                  <Link
                    key={exp.id}
                    data-stagger-item
                    data-cursor="VIEW ROUTE"
                    href={`/expeditions/${exp.slug}`}
                    className="flex-1 relative group min-h-[248px] rounded-lg overflow-hidden bg-[#0C1512] border border-[#E2DAD0] shadow-[0_16px_38px_-18px_rgba(12,21,18,0.34)] flex flex-col justify-end p-5 sm:p-6 text-white"
                  >
                    <Image
                      src={exp.heroImage}
                      alt={exp.title}
                      fill
                      unoptimized={isDynamicMediaUrl(exp.heroImage)}
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-106"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#08100D]/92 via-[#08100D]/38 to-transparent" />
                    <span className="absolute top-3.5 left-3.5 bg-[#0C1512]/85 backdrop-blur-xs text-[#D6A24C] border border-white/15 px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] uppercase rounded-md">
                      {exp.country}
                    </span>
                    <div className="relative z-10 space-y-2">
                      <h3 className="font-display text-xl sm:text-2xl font-semibold text-white group-hover:text-[#D6A24C] transition-colors leading-snug">
                        {exp.title}
                      </h3>
                      <div className="pt-2.5 border-t border-white/15 flex items-center justify-between gap-3 text-xs text-white/82">
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <Clock className="h-3.5 w-3.5 text-[#D6A24C]" />
                          {exp.duration}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold uppercase tracking-[0.12em] text-[10px] text-[#D6A24C]">
                          Explore <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </StaggerGrid>
          )}
        </Container>
      </section>
      )}

      {/* Mid-Page Clickable Route Marquee Divider */}
      {site.features.showRouteMarquee && <RouteMarquee stops={site.routeMarquee} />}

      {/* Interactive Topographic Expedition Route Map */}
      {site.features.showRouteMap && (
        <ExpeditionRouteMap liveDestinations={liveDestinations} />
      )}

      {/* Travelinkedd INBOUND Magazine Carousel */}
      {site.features.showInboundSection && (
      <section className="py-8 sm:py-12 lg:py-14 xl:py-16 bg-white">
        <Container>
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#BE5224]">
                {site.inboundSection.eyebrow}
              </span>
              <h2 className="font-display text-2xl min-[375px]:text-[27px] sm:text-4xl lg:text-[44px] font-semibold tracking-tight text-[#121A17] mt-2 leading-tight">
                {site.inboundSection.title}
              </h2>
              <p className="text-sm sm:text-base text-[#525E58] mt-2 max-w-2xl">
                {site.inboundSection.summary}
              </p>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar sm:flex-wrap max-w-full">
              {inboundFilters.map((tab) => {
                const active = activeInboundFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveInboundFilter(tab)}
                    className={cn(
                      'relative shrink-0 px-4 sm:px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] rounded-full transition-colors cursor-pointer min-h-[38px] border',
                      active
                        ? 'text-white border-[#0C1512]'
                        : 'bg-white text-[#121A17] border-[#E2DAD0] hover:border-[#BE5224]'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="inbound-tab-pill"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#0C1512] -z-0"
                      />
                    )}
                    <span className="relative z-10">{tab}</span>
                  </button>
                );
              })}
            </div>
          </Reveal>

          <div className="mt-8">
            <ExpeditionCarousel>
              {filteredInbound.map((item) => (
                <Link
                  key={`${item.title}-${item.country}`}
                  href={item.href}
                  data-cursor="EXPLORE"
                  className="group relative aspect-[3/4] rounded-lg overflow-hidden bg-[#0C1512] block shadow-[0_14px_34px_-16px_rgba(12,21,18,0.3)] hover:shadow-[0_24px_48px_-16px_rgba(12,21,18,0.45)] transition-shadow duration-300"
                >
                  <Image
                    src={item.image}
                    alt={`${item.title} — ${item.subtitle}`}
                    fill
                    unoptimized={isDynamicMediaUrl(item.image)}
                    sizes="(max-width: 640px) 84vw, (max-width: 1024px) 45vw, 25vw"
                    className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-108"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#08100D] via-[#08100D]/25 to-transparent" />
                  <span className="absolute top-4 right-4 h-9 w-9 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white flex items-center justify-center opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 group-hover:bg-[#BE5224] group-hover:border-[#BE5224] transition-all duration-300">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                  <div className="absolute bottom-5 left-5 right-5 text-white transition-transform duration-300 group-hover:-translate-y-1">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D6A24C] flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {item.country}
                    </p>
                    <h3 className="font-display text-2xl font-semibold mt-1 group-hover:text-[#D6A24C] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-white/80 mt-1 leading-snug">{item.subtitle}</p>
                  </div>
                </Link>
              ))}
            </ExpeditionCarousel>
          </div>
        </Container>
      </section>
      )}
    </>
  );
}
