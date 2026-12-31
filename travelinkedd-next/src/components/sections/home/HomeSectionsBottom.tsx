'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { Button } from '@/components/atoms/Button';
import { Reveal } from '@/components/animations/Reveal';
import { AnimatedRule } from '@/components/animations/AnimatedRule';
import { TextReveal } from '@/components/animations/TextReveal';
import { ParallaxImage } from '@/components/animations/ParallaxImage';
import { WhyTravelinkeddShowcase } from '@/components/sections/home/WhyTravelinkeddShowcase';
import { HorizontalFilmstrip } from '@/components/sections/home/HorizontalFilmstrip';
import { testimonials as defaultTestimonials } from '@/data/testimonials';
import { getDefaultSiteConfig, type LiveSiteData } from '@/lib/site-defaults';
import { formatWhatsAppUrl, isDynamicMediaUrl, sanitizeCmsHtml } from '@/lib/utils';
import { InstagramIcon } from '@/components/shared/SocialIcons';
import type { Testimonial } from '@/types';

const TESTIMONIAL_DURATION_MS = 7000;

export function HomeSectionsBottom({
  liveTestimonials,
  liveSiteData,
}: {
  liveTestimonials?: Testimonial[];
  liveSiteData?: LiveSiteData;
}) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [testimonialsPaused, setTestimonialsPaused] = useState(false);

  const site = liveSiteData ?? getDefaultSiteConfig();
  const founderPage = site.pages['founder-story'];
  const whyItems = site.whySection.items;
  const galleryImages = site.gallerySection.items.slice(0, 8);
  const associates = site.associates;

  const activeList = liveTestimonials && liveTestimonials.length > 0 ? liveTestimonials : defaultTestimonials;
  const safeIdx = testimonialIdx % activeList.length;
  const activeTestimonial = activeList[safeIdx];
  const activeLightbox =
    lightboxIdx !== null && galleryImages.length > 0
      ? galleryImages[lightboxIdx % galleryImages.length]
      : null;

  useEffect(() => {
    if (testimonialsPaused || activeList.length <= 1) return;
    const timer = setInterval(() => {
      setTestimonialIdx((prev) => (prev + 1) % activeList.length);
    }, TESTIMONIAL_DURATION_MS);
    return () => clearInterval(timer);
  }, [testimonialsPaused, testimonialIdx, activeList.length]);

  useEffect(() => {
    if (lightboxIdx === null || galleryImages.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? 0 : (prev - 1 + galleryImages.length) % galleryImages.length
        );
      }
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) => (prev === null ? 0 : (prev + 1) % galleryImages.length));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, galleryImages.length]);

  return (
    <>
      {/* Meet Arpan Dasgupta + Animated 01-04 Expedition Standards */}
      {site.features.showFounderAndStandards && (
      <section className="section-py bg-[#0C1512] bg-topo-dark bg-film-grain text-[#F4F0E8] overflow-hidden">
        <Container className="space-y-8 sm:space-y-10 lg:space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5">
              <div className="relative max-w-md mx-auto lg:mx-0">
                <div className="hidden sm:block absolute -inset-2.5 rounded-xl border border-[#D6A24C]/25 pointer-events-none" />
                <ParallaxImage
                  src={site.brand.founder.image}
                  alt={`${site.brand.founder.name} (${site.brand.founder.alias}) — ${site.brand.founder.title}`}
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  imgClassName="object-top"
                  strength={7}
                  className="relative aspect-[4/4.4] rounded-lg border border-white/15 bg-[#08100D] shadow-2xl"
                >
                  <div className="absolute inset-x-0 bottom-0 z-10 p-5 bg-gradient-to-t from-[#08100D]/90 via-[#08100D]/45 to-transparent">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D6A24C]">
                      {site.brand.founder.alias} · Expedition Director
                    </p>
                  </div>
                </ParallaxImage>
              </div>
            </div>

            <Reveal direction="left" delay={0.08} className="lg:col-span-7 space-y-5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D6A24C]">
                {site.brand.founder.title}
              </span>
              <h2 className="font-display text-2xl min-[375px]:text-[27px] sm:text-4xl lg:text-[44px] font-semibold tracking-tight text-white leading-tight">
                Meet{' '}
                <span className="font-editorial italic font-normal text-[#D6A24C]">
                  {site.brand.founder.name}
                </span>{' '}
                ({site.brand.founder.alias})
              </h2>
              {founderPage?.bodyHtml ? (
                <div
                  className="text-base text-white/85 leading-relaxed [&_p]:mb-4"
                  dangerouslySetInnerHTML={{ __html: sanitizeCmsHtml(founderPage.bodyHtml) }}
                />
              ) : (
                <>
                  <p className="text-base text-white/85 leading-relaxed">
                    My name is Arpan Dasgupta, popularly known as ADG, an avid motorcycle rider and 4×4 SUVs driving enthusiast.
                  </p>
                  <p className="text-base text-white/80 leading-relaxed">
                    After 22 years in the corporate world, I embraced my passion for motorcycle riding and 4×4 SUVs by founding Travelinkedd. This shift transformed my life, combining my love for tough terrains and the thrill of exploration.
                  </p>
                  <p className="text-base text-white/80 leading-relaxed">
                    My journey into travel began with an academic interest in geography and evolved through my education in Tourism and Travel Management. This lifelong passion encourages others to travel, open new realms, and find themselves in the process.
                  </p>
                </>
              )}

              {/* Founder Human Trust Signature */}
              <p className="font-editorial italic text-2xl sm:text-3xl text-[#D6A24C] pt-1">
                — {site.brand.founder.name} ({site.brand.founder.alias})
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Button href="/about/founder" variant="primary" className="group w-full sm:w-auto">
                  Discover More
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
                <a
                  href={formatWhatsAppUrl(
                    site.brand.contact.whatsappIndia,
                    `Hi ${site.brand.name}, I would like to speak with ${site.brand.founder.alias}'s expedition desk.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full min-h-[44px] px-6 py-2.5 border border-white/25 hover:border-[#D6A24C] text-white text-[11px] font-semibold uppercase tracking-[0.13em] transition-colors w-full sm:w-auto"
                >
                  <MessageCircle className="h-4 w-4 text-[#D6A24C]" />
                  Speak With {site.brand.founder.alias}&apos;s Desk
                </a>
              </div>
            </Reveal>
          </div>

          {/* 4 Travelinkedd Standards (Sticky Split Storytelling) */}
          <WhyTravelinkeddShowcase items={whyItems} />
        </Container>
      </section>
      )}

      {/* Travel Memories Scroll-Driven Horizontal Filmstrip */}
      {site.features.showTravelMemories && (
      <section className="section-py bg-[#F4F0E8] overflow-hidden">
        <Container>
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[#E2DAD0] mb-6 sm:mb-8">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#BE5224]">
                {site.gallerySection.eyebrow}
              </span>
              <h2 className="font-display text-2xl min-[375px]:text-[27px] sm:text-4xl lg:text-[44px] font-semibold tracking-tight text-[#121A17] mt-2 leading-tight">
                <span className="font-editorial italic font-normal text-[#BE5224]">
                  Travel
                </span>{' '}
                Memories
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button href="/travel-memories" variant="outline" size="sm">
                Full Archive
              </Button>
              <a
                href={site.brand.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full min-h-[40px] bg-white border border-[#E2DAD0] px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#121A17] hover:border-[#BE5224] hover:text-[#BE5224] hover:-translate-y-0.5 transition-all shadow-xs"
              >
                <InstagramIcon className="h-3.5 w-3.5" />
                @travelinkedd
              </a>
            </div>
          </Reveal>

          <HorizontalFilmstrip
            images={galleryImages}
            onSelect={(idx) => setLightboxIdx(idx)}
          />
        </Container>
      </section>
      )}

      {/* Animated Lightbox */}
      <AnimatePresence>
        {activeLightbox && lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 bg-[#08100D]/95 backdrop-blur-md flex flex-col items-center justify-center p-3 sm:p-8"
            onClick={() => setLightboxIdx(null)}
          >
            <div className="w-full max-w-5xl flex items-center justify-between text-white mb-4">
              <p className="text-xs sm:text-sm font-medium text-white/85 break-words leading-snug pr-4">
                <span className="text-[#D6A24C] font-mono mr-2">
                  {String((lightboxIdx % galleryImages.length) + 1).padStart(2, '0')} / {String(galleryImages.length).padStart(2, '0')}
                </span>
                {activeLightbox.caption}
              </p>
              <button
                type="button"
                aria-label="Close lightbox"
                onClick={() => setLightboxIdx(null)}
                className="h-10 w-10 flex items-center justify-center rounded-full border border-white/20 text-white hover:bg-[#BE5224] hover:border-[#BE5224] transition-colors cursor-pointer shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
              className="relative max-w-5xl w-full max-h-[78vh] aspect-[4/3] bg-black rounded-2xl overflow-hidden border border-white/10 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeLightbox.src}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                  className="absolute inset-0"
                >
                  <Image
                    src={activeLightbox.src}
                    alt={activeLightbox.caption || 'Expedition gallery preview'}
                    fill
                    unoptimized={isDynamicMediaUrl(activeLightbox.src)}
                    sizes="(max-width: 1024px) 100vw, 1024px"
                    className="object-contain"
                  />
                </motion.div>
              </AnimatePresence>
              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() =>
                      setLightboxIdx((prev) =>
                        prev === null ? 0 : (prev - 1 + galleryImages.length) % galleryImages.length
                      )
                    }
                    className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 h-9 w-9 sm:h-11 sm:w-11 flex items-center justify-center rounded-full bg-[#08100D]/80 border border-white/20 text-white hover:bg-[#BE5224] hover:border-[#BE5224] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() =>
                      setLightboxIdx((prev) =>
                        prev === null ? 0 : (prev + 1) % galleryImages.length
                      )
                    }
                    className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 h-9 w-9 sm:h-11 sm:w-11 flex items-center justify-center rounded-full bg-[#08100D]/80 border border-white/20 text-white hover:bg-[#BE5224] hover:border-[#BE5224] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
                  </button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full-Bleed Animated Testimonials Spotlight */}
      {site.features.showTestimonials && (
      <section
        className="relative section-py bg-[#08100D] bg-film-grain text-white overflow-hidden"
        onMouseEnter={() => setTestimonialsPaused(true)}
        onMouseLeave={() => setTestimonialsPaused(false)}
      >
        <ParallaxImage
          src={site.brand.testimonialsBackdropImage}
          alt="Expedition Convoy Backdrop"
          sizes="100vw"
          imgClassName="opacity-20"
          strength={9}
          className="absolute inset-0 w-full h-full bg-[#08100D]"
        />
        <div className="absolute inset-0 bg-[#08100D]/75 pointer-events-none" />

        <Container className="relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <Reveal className="lg:col-span-4 space-y-3 border-b lg:border-b-0 lg:border-r border-white/15 pb-6 lg:pb-0 lg:pr-8">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D6A24C]">
                Field Dispatches
              </span>
              <TextReveal
                as="h2"
                text="What Our Travellers Say"
                className="font-display text-2xl min-[375px]:text-[27px] sm:text-4xl font-semibold tracking-tight leading-tight text-white"
              />
              <p className="text-xs sm:text-sm text-white/65 leading-relaxed">
                Notes from riders and overland guests who crossed passes, desert tracks, and borderlines with our expedition crew.
              </p>

              <div className="pt-4 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setTestimonialIdx((i) => (i - 1 + activeList.length) % activeList.length)
                  }
                  aria-label="Previous testimonial"
                  className="h-10 w-10 flex items-center justify-center rounded-full border border-white/20 hover:bg-[#BE5224] hover:border-[#BE5224] text-white transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setTestimonialIdx((i) => (i + 1) % activeList.length)}
                  aria-label="Next testimonial"
                  className="h-10 w-10 flex items-center justify-center rounded-full border border-white/20 hover:bg-[#BE5224] hover:border-[#BE5224] text-white transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <span className="text-xs font-mono text-white/65 pl-1">
                  {String(safeIdx + 1).padStart(2, '0')} / {String(activeList.length).padStart(2, '0')}
                </span>
              </div>
            </Reveal>

            <div className="lg:col-span-8 space-y-6 overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTestimonial.id}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-6"
                >
                  <blockquote className="font-editorial italic text-lg min-[375px]:text-xl sm:text-3xl lg:text-[38px] font-normal text-white leading-[1.35] sm:leading-[1.3]">
                    “{activeTestimonial.quote}”
                  </blockquote>
                  <div className="pt-5 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="font-display text-base sm:text-lg font-semibold text-[#D6A24C]">
                        {activeTestimonial.name}
                      </p>
                      {activeTestimonial.trip && (
                        <p className="text-xs uppercase tracking-[0.14em] text-white/65 mt-0.5">
                          {activeTestimonial.trip}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {activeList.map((t, i) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setTestimonialIdx(i)}
                          aria-label={`View testimonial ${i + 1}`}
                          className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                            i === safeIdx ? 'w-8 bg-[#BE5224]' : 'w-2 bg-white/30 hover:bg-white/60'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  {/* Auto-advance progress line */}
                  {activeList.length > 1 && (
                    <div className="w-full h-[2px] bg-white/12 rounded-full overflow-hidden">
                      <motion.div
                        key={`t-prog-${safeIdx}-${testimonialsPaused ? 'paused' : 'run'}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: testimonialsPaused ? 0 : 1 }}
                        transition={{
                          duration: testimonialsPaused ? 0.2 : TESTIMONIAL_DURATION_MS / 1000,
                          ease: 'linear',
                        }}
                        className="h-full w-full bg-gradient-to-r from-[#BE5224] to-[#D6A24C] origin-left"
                      />
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </Container>
      </section>
      )}

      {/* Our International Associates — Refined Global Concierge Directory */}
      {site.features.showAssociates && (
      <section className="section-py bg-[#F4F0E8]">
        <Container className="space-y-6 sm:space-y-8">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[#E2DAD0]">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#BE5224]">
                Global Network
              </span>
              <h2 className="font-display text-2xl min-[375px]:text-[27px] sm:text-4xl lg:text-[44px] font-semibold tracking-tight text-[#121A17] mt-2 leading-tight">
                Our{' '}
                <span className="font-editorial italic font-normal text-[#BE5224]">
                  International
                </span>{' '}
                Associates
              </h2>
            </div>
            <Link
              href="/contact"
              className="group text-xs font-semibold uppercase tracking-[0.14em] text-[#BE5224] hover:text-[#121A17] inline-flex items-center gap-1.5 transition-colors"
            >
              Contact Regional Desk
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>

          <AnimatedRule />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 border-b border-[#E2DAD0]">
            {associates.map((person, idx) => (
              <motion.div
                key={person.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.3), ease: [0.22, 1, 0.36, 1] }}
                className="group py-4 sm:py-5 px-2 sm:-mx-2 border-t border-[#E2DAD0] hover:bg-white/75 rounded-lg flex items-center justify-between gap-4 transition-colors duration-200"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="relative w-12 h-12 rounded-full shrink-0 overflow-hidden bg-[#0C1512] border border-[#E2DAD0]">
                    {person.image ? (
                      <Image
                        src={person.image}
                        alt={person.name}
                        fill
                        unoptimized={isDynamicMediaUrl(person.image)}
                        sizes="48px"
                        className="object-cover object-top transition-transform duration-500 group-hover:scale-108"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-xs font-semibold text-white">
                        {person.name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-semibold text-[#121A17] break-words leading-tight">
                      {person.name}
                    </h3>
                    <p className="text-[11px] uppercase tracking-[0.12em] text-[#BE5224] font-semibold mt-0.5 break-words leading-snug">
                      {person.city}, {person.country}
                    </p>
                  </div>
                </div>
                {person.phone && (
                  <a
                    href={`tel:${person.phone.replace(/[^+\d]/g, '')}`}
                    aria-label={`Call ${person.name}`}
                    className="shrink-0 h-9 w-9 rounded-full border border-[#E2DAD0] bg-white hover:bg-[#BE5224] hover:border-[#BE5224] text-[#121A17] hover:text-white flex items-center justify-center transition-all"
                  >
                    <Phone className="h-3.5 w-3.5" />
                  </a>
                )}
              </motion.div>
            ))}
          </div>
        </Container>
      </section>
      )}

      {/* Closing Pre-Footer Conversion Band */}
      {site.features.showClosingCta && (
      <section className="relative section-py bg-[#0C1512] bg-film-grain text-white overflow-hidden">
        <ParallaxImage
          src={site.hero.slides[0]?.src || '/images/hero/ladakh-hero.jpg'}
          alt="Himalayan expedition route"
          sizes="100vw"
          imgClassName="opacity-25"
          strength={9}
          className="absolute inset-0 w-full h-full bg-[#0C1512]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#08100D]/92 via-[#0C1512]/80 to-[#08100D]/92 pointer-events-none" />

        <Container className="relative z-10 text-center max-w-3xl mx-auto">
          <Reveal className="space-y-4 sm:space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D6A24C]">
              {site.closingCta.eyebrow}
            </span>
            <TextReveal
              as="h2"
              text={site.closingCta.title}
              className="font-display text-2xl min-[375px]:text-3xl sm:text-5xl font-bold tracking-tight leading-[1.1] sm:leading-[1.08] text-white"
            />
            <p className="text-sm sm:text-base text-white/80 max-w-xl mx-auto leading-relaxed">
              {site.closingCta.description}
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 pt-2">
              <Button href={site.closingCta.primaryHref} variant="primary" size="lg" className="group w-full sm:w-auto">
                {site.closingCta.primaryLabel}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
              <Button href={site.closingCta.secondaryHref} variant="light" size="lg" className="w-full sm:w-auto">
                {site.closingCta.secondaryLabel}
              </Button>
            </div>
          </Reveal>
        </Container>
      </section>
      )}
    </>
  );
}
