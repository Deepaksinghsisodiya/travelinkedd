'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { Button } from '@/components/atoms/Button';
import { Reveal } from '@/components/animations/Reveal';
import { TextReveal } from '@/components/animations/TextReveal';
import { ParallaxImage } from '@/components/animations/ParallaxImage';
import { StaggerGrid } from '@/components/animations/StaggerGrid';
import { WhyTravelinkeddShowcase } from '@/components/sections/home/WhyTravelinkeddShowcase';
import { testimonials as defaultTestimonials } from '@/data/testimonials';
import { getDefaultSiteConfig, type LiveSiteData } from '@/lib/site-defaults';
import { isDynamicMediaUrl, sanitizeCmsHtml } from '@/lib/utils';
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
      <section className="py-8 sm:py-12 lg:py-14 xl:py-16 bg-[#0E1C17] bg-topo-dark text-[#FAF8F4] overflow-hidden">
        <Container className="space-y-8 sm:space-y-10 lg:space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5">
              <div className="relative max-w-md mx-auto lg:mx-0">
                <div className="hidden sm:block absolute -inset-2.5 rounded-3xl border border-[#E2A23B]/25 pointer-events-none" />
                <ParallaxImage
                  src={site.brand.founder.image}
                  alt={`${site.brand.founder.name} (${site.brand.founder.alias}) — ${site.brand.founder.title}`}
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  imgClassName="object-top"
                  strength={7}
                  className="relative aspect-[4/4.4] rounded-2xl border border-white/15 bg-[#09130F] shadow-2xl"
                >
                  <div className="absolute inset-x-0 bottom-0 z-10 p-5 bg-gradient-to-t from-[#09130F]/90 via-[#09130F]/45 to-transparent">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#E2A23B]">
                      {site.brand.founder.alias} · Expedition Director
                    </p>
                  </div>
                </ParallaxImage>
              </div>
            </div>

            <Reveal direction="left" delay={0.08} className="lg:col-span-7 space-y-5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E2A23B]">
                {site.brand.founder.title}
              </span>
              <TextReveal
                as="h2"
                text={`Meet ${site.brand.founder.name} (${site.brand.founder.alias})`}
                className="font-display text-2xl min-[375px]:text-[27px] sm:text-4xl lg:text-[44px] font-semibold tracking-tight text-white leading-tight"
              />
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
              <div className="pt-2">
                <Button href="/about/founder" variant="primary" className="group">
                  Discover More
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </div>
            </Reveal>
          </div>

          {/* 4 Travelinkedd Standards (Sticky Split Storytelling) */}
          <WhyTravelinkeddShowcase items={whyItems} />
        </Container>
      </section>

      {/* Travel Memories Editorial Bento Gallery */}
      <section className="py-8 sm:py-12 lg:py-14 xl:py-16 bg-[#FAF8F4]">
        <Container>
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[#E8E2D9] mb-5 sm:mb-7">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D45526]">
                {site.gallerySection.eyebrow}
              </span>
              <TextReveal
                as="h2"
                text={site.gallerySection.title}
                className="font-display text-2xl min-[375px]:text-[27px] sm:text-4xl lg:text-[44px] font-semibold tracking-tight text-[#121A17] mt-2 leading-tight"
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <Button href="/travel-memories" variant="outline" size="sm">
                Travel Memories
              </Button>
              <a
                href={site.brand.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full min-h-[40px] bg-white border border-[#E8E2D9] px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#121A17] hover:border-[#D45526] hover:text-[#D45526] hover:-translate-y-0.5 transition-all shadow-xs"
              >
                <InstagramIcon className="h-3.5 w-3.5" />
                @travelinkedd
              </a>
            </div>
          </Reveal>

          <StaggerGrid className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4">
            {galleryImages.map((img, i) => (
              <button
                key={img.src}
                data-stagger-item
                type="button"
                onClick={() => setLightboxIdx(i)}
                className={
                  i === 0 || i === 5
                    ? 'relative col-span-2 aspect-[16/10] md:aspect-[16/9] rounded-2xl overflow-hidden bg-[#0E1C17] group cursor-pointer shadow-[0_10px_28px_-14px_rgba(14,28,23,0.22)]'
                    : 'relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#0E1C17] group cursor-pointer shadow-[0_10px_28px_-14px_rgba(14,28,23,0.22)]'
                }
              >
                <Image
                  src={img.src}
                  alt={img.caption}
                  fill
                  unoptimized={isDynamicMediaUrl(img.src)}
                  sizes={
                    i === 0 || i === 5
                      ? '(max-width: 768px) 100vw, 50vw'
                      : '(max-width: 768px) 50vw, 25vw'
                  }
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                />
                <span className="sr-only">Open {img.caption}</span>
                <div className="hidden sm:flex items-end p-4 absolute inset-0 bg-gradient-to-t from-[#09130F]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <p className="text-xs font-medium text-white text-left line-clamp-1 translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                    {img.caption}
                  </p>
                </div>
              </button>
            ))}
          </StaggerGrid>
        </Container>
      </section>

      {/* Animated Lightbox */}
      <AnimatePresence>
        {activeLightbox && lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 bg-[#09130F]/95 backdrop-blur-md flex flex-col items-center justify-center p-3 sm:p-8"
            onClick={() => setLightboxIdx(null)}
          >
            <div className="w-full max-w-5xl flex items-center justify-between text-white mb-4">
              <p className="text-xs sm:text-sm font-medium text-white/85 truncate pr-4">
                <span className="text-[#E2A23B] font-mono mr-2">
                  {String((lightboxIdx % galleryImages.length) + 1).padStart(2, '0')} / {String(galleryImages.length).padStart(2, '0')}
                </span>
                {activeLightbox.caption}
              </p>
              <button
                type="button"
                aria-label="Close lightbox"
                onClick={() => setLightboxIdx(null)}
                className="h-10 w-10 flex items-center justify-center rounded-full border border-white/20 text-white hover:bg-[#D45526] hover:border-[#D45526] transition-colors cursor-pointer shrink-0"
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
                    className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 h-9 w-9 sm:h-11 sm:w-11 flex items-center justify-center rounded-full bg-[#09130F]/80 border border-white/20 text-white hover:bg-[#D45526] hover:border-[#D45526] transition-colors cursor-pointer"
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
                    className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 h-9 w-9 sm:h-11 sm:w-11 flex items-center justify-center rounded-full bg-[#09130F]/80 border border-white/20 text-white hover:bg-[#D45526] hover:border-[#D45526] transition-colors cursor-pointer"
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
      <section
        className="relative py-9 sm:py-12 lg:py-16 bg-[#09130F] text-white overflow-hidden"
        onMouseEnter={() => setTestimonialsPaused(true)}
        onMouseLeave={() => setTestimonialsPaused(false)}
      >
        <ParallaxImage
          src={site.brand.testimonialsBackdropImage}
          alt="Expedition Convoy Backdrop"
          sizes="100vw"
          imgClassName="opacity-20"
          strength={9}
          className="absolute inset-0 w-full h-full bg-[#09130F]"
        />
        <div className="absolute inset-0 bg-[#09130F]/75 pointer-events-none" />

        <Container className="relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <Reveal className="lg:col-span-4 space-y-3 border-b lg:border-b-0 lg:border-r border-white/15 pb-6 lg:pb-0 lg:pr-8">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E2A23B]">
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
                  className="h-10 w-10 flex items-center justify-center rounded-full border border-white/20 hover:bg-[#D45526] hover:border-[#D45526] text-white transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setTestimonialIdx((i) => (i + 1) % activeList.length)}
                  aria-label="Next testimonial"
                  className="h-10 w-10 flex items-center justify-center rounded-full border border-white/20 hover:bg-[#D45526] hover:border-[#D45526] text-white transition-colors cursor-pointer"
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
                      <p className="font-display text-base sm:text-lg font-semibold text-[#E2A23B]">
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
                            i === safeIdx ? 'w-8 bg-[#D45526]' : 'w-2 bg-white/30 hover:bg-white/60'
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
                        className="h-full w-full bg-gradient-to-r from-[#D45526] to-[#E2A23B] origin-left"
                      />
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </Container>
      </section>

      {/* Our International Associates Directory */}
      <section className="py-8 sm:py-12 lg:py-14 xl:py-16 bg-[#FAF8F4]">
        <Container className="space-y-6 sm:space-y-8">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[#E8E2D9]">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D45526]">
                Global Network
              </span>
              <TextReveal
                as="h2"
                text="Our International Associates"
                className="font-display text-2xl min-[375px]:text-[27px] sm:text-4xl lg:text-[44px] font-semibold tracking-tight text-[#121A17] mt-2 leading-tight"
              />
            </div>
            <Link
              href="/contact"
              className="group text-xs font-semibold uppercase tracking-[0.14em] text-[#D45526] hover:text-[#121A17] inline-flex items-center gap-1.5 transition-colors"
            >
              Contact Regional Desk
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {associates.map((person) => (
              <div
                key={person.id}
                data-stagger-item
                className="bg-white rounded-2xl p-4 sm:p-5 flex items-center gap-4 border border-[#E8E2D9] shadow-[0_8px_24px_-14px_rgba(14,28,23,0.14)] hover:shadow-[0_18px_36px_-14px_rgba(14,28,23,0.2)] hover:border-[#D45526]/50 hover:-translate-y-1 transition-all duration-300"
              >
                <div className="relative w-14 h-14 rounded-full shrink-0 overflow-hidden bg-[#0E1C17] border-2 border-[#FAF8F4] shadow-sm">
                  {person.image ? (
                    <Image
                      src={person.image}
                      alt={person.name}
                      fill
                      unoptimized={isDynamicMediaUrl(person.image)}
                      sizes="56px"
                      className="object-cover object-top"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-xs font-semibold text-white">
                      {person.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-base font-semibold text-[#121A17] truncate leading-tight">
                    {person.name}
                  </h3>
                  <p className="text-[11px] uppercase tracking-wider text-[#D45526] font-semibold mt-0.5 truncate">
                    {person.city}, {person.country}
                  </p>
                  {person.phone && (
                    <a
                      href={`tel:${person.phone.replace(/[^+\d]/g, '')}`}
                      className="inline-block text-xs text-[#525E58] hover:text-[#D45526] mt-1 transition-colors"
                    >
                      {person.phone}
                    </a>
                  )}
                </div>
              </div>
            ))}
          </StaggerGrid>
        </Container>
      </section>

      {/* Closing Pre-Footer Conversion Band */}
      <section className="relative py-9 sm:py-12 lg:py-16 bg-[#0E1C17] text-white overflow-hidden">
        <ParallaxImage
          src={site.hero.slides[0]?.src || '/images/hero/ladakh-hero.jpg'}
          alt="Himalayan expedition route"
          sizes="100vw"
          imgClassName="opacity-25"
          strength={9}
          className="absolute inset-0 w-full h-full bg-[#0E1C17]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09130F]/92 via-[#0E1C17]/80 to-[#09130F]/92 pointer-events-none" />

        <Container className="relative z-10 text-center max-w-3xl mx-auto">
          <Reveal className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E2A23B]">
              Begin Your Journey
            </span>
            <TextReveal
              as="h2"
              text="Your Next Great Expedition Starts Here."
              className="font-display text-2xl min-[375px]:text-3xl sm:text-5xl font-bold tracking-tight leading-[1.1] sm:leading-[1.08] text-white"
            />
            <p className="text-sm sm:text-base text-white/80 max-w-xl mx-auto leading-relaxed">
              Join our small-group motorcycle and 4WD self-drive convoys or let our expedition desk design a private departure tailored to your dates.
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 pt-2">
              <Button href="/expeditions" variant="primary" size="lg" className="group w-full sm:w-auto">
                Explore Expeditions
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
              <Button href="/contact" variant="light" size="lg" className="w-full sm:w-auto">
                Plan Your Journey
              </Button>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
