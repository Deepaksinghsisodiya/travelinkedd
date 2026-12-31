'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, ArrowDown, Play, X } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { Button } from '@/components/atoms/Button';
import { TextReveal } from '@/components/animations/TextReveal';
import { getDefaultSiteConfig, type HeroSectionData } from '@/lib/site-defaults';
import { cn, isDynamicMediaUrl } from '@/lib/utils';

const SLIDE_DURATION_MS = 6500;

export function HeroSection({
  heroData,
  youtubeVideoId,
}: {
  heroData?: HeroSectionData;
  youtubeVideoId?: string;
}) {
  const defaults = getDefaultSiteConfig();
  const resolved = heroData ?? defaults.hero;
  const videoId = youtubeVideoId || defaults.brand.founder.youtubeVideoId;
  const heroSlides = resolved.slides.length > 0 ? resolved.slides : defaults.hero.slides;
  const pillars = resolved.pillars.length > 0 ? resolved.pillars : defaults.hero.pillars;

  const [slideIdx, setSlideIdx] = useState(0);
  const [filmOpen, setFilmOpen] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end start'],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);

  useEffect(() => {
    if (filmOpen) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % heroSlides.length);
    }, SLIDE_DURATION_MS);
    return () => clearInterval(timer);
  }, [slideIdx, heroSlides.length, filmOpen]);

  useEffect(() => {
    if (!filmOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFilmOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [filmOpen]);

  const currentIdx = slideIdx % heroSlides.length;
  const currentSlide = heroSlides[currentIdx] ?? heroSlides[0];

  const prevSlide = () => setSlideIdx((i) => (i - 1 + heroSlides.length) % heroSlides.length);
  const nextSlide = () => setSlideIdx((i) => (i + 1) % heroSlides.length);

  return (
    <section className="relative flex flex-col bg-[#09130F] text-white overflow-hidden">
      {/* Full-Viewport Cinematic Stage with Ken Burns & Scroll Parallax */}
      <div
        ref={stageRef}
        className="relative min-h-[68svh] sm:min-h-[76svh] lg:min-h-[78svh] flex flex-col justify-end pt-20 sm:pt-24 md:pt-28 pb-6 sm:pb-10 overflow-hidden"
      >
        <motion.div style={{ y: bgY }} className="absolute inset-0 will-change-transform">
          <AnimatePresence mode="sync">
            <motion.div
              key={currentSlide.src}
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{
                opacity: { duration: 1.0, ease: 'easeOut' },
                scale: { duration: 7.2, ease: 'easeOut' },
              }}
              className="absolute inset-0"
            >
              <Image
                src={currentSlide.src}
                alt={currentSlide.alt}
                fill
                priority
                unoptimized={isDynamicMediaUrl(currentSlide.src)}
                sizes="100vw"
                className="object-cover object-center"
              />
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Brighter Directional Gradient Scrims so Himalayan photography pops */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#09130F]/92 via-[#09130F]/30 to-black/15 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#09130F]/72 via-[#09130F]/22 to-transparent pointer-events-none" />

        <motion.div style={{ y: contentY, opacity: contentOpacity }} className="relative z-10 will-change-transform">
          <Container>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 lg:gap-12">
              <div className="max-w-3xl">
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="text-[10px] sm:text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E2A23B] mb-3 sm:mb-4"
                >
                  India • Nepal • Bhutan • Tibet • Central Asia
                </motion.p>

                <TextReveal
                  as="h1"
                  text={resolved.headline}
                  triggerOnMount
                  delay={0.08}
                  className="font-display text-[28px] min-[375px]:text-[34px] sm:text-5xl md:text-6xl lg:text-[68px] font-bold tracking-tight leading-[1.06] sm:leading-[1.04] text-white"
                />

                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-5 text-sm sm:text-base lg:text-lg text-white/88 max-w-xl leading-relaxed"
                >
                  {resolved.subtitle}
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5"
                >
                  <Button href={resolved.primaryCtaHref} variant="primary" size="lg" className="group w-full sm:w-auto">
                    {resolved.primaryCtaLabel}
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </Button>
                  <Button href={resolved.secondaryCtaHref} variant="light" size="lg" className="w-full sm:w-auto">
                    {resolved.secondaryCtaLabel}
                  </Button>
                  {videoId && (
                    <button
                      type="button"
                      onClick={() => setFilmOpen(true)}
                      className="inline-flex items-center justify-center gap-2.5 rounded-full min-h-[48px] px-5 py-2.5 border border-white/25 bg-white/10 backdrop-blur-md hover:bg-white/18 hover:border-[#E2A23B] text-white text-xs font-semibold uppercase tracking-[0.13em] transition-all cursor-pointer w-full sm:w-auto"
                    >
                      <span className="h-6 w-6 rounded-full bg-[#D45526] flex items-center justify-center shrink-0">
                        <Play className="h-3 w-3 ml-0.5 text-white" />
                      </span>
                      Watch Film
                    </button>
                  )}
                </motion.div>
              </div>

              {/* Live Slide Telemetry, Thumbnail Switcher & Progress Line */}
              <div className="flex flex-col gap-3.5 border-t border-white/15 pt-5 lg:border-t-0 lg:pt-0 lg:items-end lg:min-w-[300px]">
                {/* Interactive Slide Thumbnail Strip */}
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 px-0.5 max-w-full">
                  {heroSlides.map((slide, idx) => {
                    const isActive = idx === currentIdx;
                    return (
                      <button
                        key={slide.src}
                        type="button"
                        onClick={() => setSlideIdx(idx)}
                        aria-label={`Show slide ${idx + 1}: ${slide.label}`}
                        aria-current={isActive ? 'true' : undefined}
                        className={cn(
                          'relative shrink-0 w-14 h-10 sm:w-16 sm:h-11 rounded-lg overflow-hidden transition-all duration-300 cursor-pointer bg-[#0E1C17]',
                          isActive
                            ? 'opacity-100 scale-105 shadow-lg shadow-black/40'
                            : 'opacity-60 hover:opacity-100 hover:scale-102'
                        )}
                      >
                        <Image
                          src={slide.src}
                          alt={slide.label}
                          fill
                          unoptimized={isDynamicMediaUrl(slide.src)}
                          sizes="64px"
                          className="object-cover"
                        />
                        {isActive && (
                          <motion.span
                            layoutId="hero-thumb-active"
                            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                            className="absolute inset-0 rounded-lg ring-2 ring-[#E2A23B] ring-inset pointer-events-none"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between lg:justify-end gap-3 sm:gap-4 w-full">
                  <div className="text-left lg:text-right min-w-0 flex-1">
                    <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E2A23B]">
                      {String(currentIdx + 1).padStart(2, '0')} / {String(heroSlides.length).padStart(2, '0')}
                    </p>
                    <p className="text-xs sm:text-sm font-medium text-white/95 mt-0.5 truncate">
                      {currentSlide.label}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={prevSlide}
                      aria-label="Previous hero slide"
                      className="h-10 w-10 rounded-full border border-white/25 bg-white/10 backdrop-blur-xs hover:bg-[#D45526] hover:border-[#D45526] hover:scale-105 active:scale-95 text-white flex items-center justify-center transition-all cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={nextSlide}
                      aria-label="Next hero slide"
                      className="h-10 w-10 rounded-full border border-white/25 bg-white/10 backdrop-blur-xs hover:bg-[#D45526] hover:border-[#D45526] hover:scale-105 active:scale-95 text-white flex items-center justify-center transition-all cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Animated Slide Auto-Advance Progress Bar */}
                <div className="w-full lg:w-64 h-[2px] bg-white/20 rounded-full overflow-hidden">
                  <motion.div
                    key={currentIdx}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: SLIDE_DURATION_MS / 1000, ease: 'linear' }}
                    className="h-full w-full bg-gradient-to-r from-[#D45526] to-[#E2A23B] origin-left"
                  />
                </div>

                <div className="hidden lg:flex items-center gap-2 text-[10px] tracking-[0.2em] uppercase text-white/60 pt-0.5">
                  <span>Scroll to explore</span>
                  <motion.span
                    animate={{ y: [0, 4, 0] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <ArrowDown className="h-3.5 w-3.5 text-[#E2A23B]" />
                  </motion.span>
                </div>
              </div>
            </div>
          </Container>
        </motion.div>
      </div>

      {/* Interactive 3-Column Expedition Format Bar */}
      <div className="relative z-10 bg-[#0E1C17] border-t border-white/10">
        <Container className="px-0 sm:px-7 md:px-10 lg:px-12">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/10">
            {pillars.map((pillar, idx) => (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.35 + idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link
                  href={pillar.href}
                  className="relative group px-4 sm:px-7 py-3.5 sm:py-4.5 flex items-center justify-between gap-4 hover:bg-white/[0.06] transition-all duration-300 overflow-hidden h-full"
                >
                  <span className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#D45526] to-[#E2A23B] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#E2A23B]">
                      0{idx + 1} • Expedition Format
                    </p>
                    <p className="font-display text-base sm:text-xl font-semibold text-white group-hover:text-[#E2A23B] transition-colors mt-1 truncate">
                      {pillar.title}
                    </p>
                    <p className="text-xs text-white/65 truncate mt-0.5">{pillar.subtitle}</p>
                  </div>
                  <span className="h-9 w-9 rounded-full border border-white/15 group-hover:border-[#D45526] group-hover:bg-[#D45526] group-hover:scale-105 flex items-center justify-center shrink-0 transition-all duration-200">
                    <ArrowRight className="h-4 w-4 text-white/80 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </Container>
      </div>

      {/* Expedition Film Modal */}
      <AnimatePresence>
        {filmOpen && videoId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setFilmOpen(false)}
            className="fixed inset-0 z-[60] bg-[#09130F]/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl space-y-3"
            >
              <div className="flex items-center justify-between text-white">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E2A23B]">
                  Travelinkedd Expedition Film
                </p>
                <button
                  type="button"
                  onClick={() => setFilmOpen(false)}
                  aria-label="Close expedition film"
                  className="h-10 w-10 rounded-full border border-white/25 bg-white/10 hover:bg-[#D45526] hover:border-[#D45526] text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black border border-white/15 shadow-2xl">
                <iframe
                  src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
                  title="Travelinkedd Expedition Film"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
