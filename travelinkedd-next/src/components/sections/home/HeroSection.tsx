'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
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

  const [slideIdx, setSlideIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [filmOpen, setFilmOpen] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoPaused, setVideoPaused] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const showAmbientVideo = Boolean(resolved.backgroundVideoUrl) && !videoFailed;

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end start'],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '5%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.95], [1, 0.85]);

  useEffect(() => {
    if (filmOpen || showAmbientVideo || heroPaused) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % heroSlides.length);
    }, SLIDE_DURATION_MS);
    return () => clearInterval(timer);
  }, [slideIdx, heroSlides.length, filmOpen, showAmbientVideo, heroPaused]);

  const toggleAmbientVideo = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
      setVideoPaused(false);
    } else {
      el.pause();
      setVideoPaused(true);
    }
  };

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
    <section className="relative flex flex-col bg-[#08100D] text-white overflow-hidden">
      {/* Full-Viewport Cinematic Hero Stage */}
      <div
        ref={stageRef}
        className="relative min-h-[72svh] sm:min-h-[82svh] lg:min-h-[88svh] flex flex-col justify-end pt-20 sm:pt-24 md:pt-32 pb-8 sm:pb-12 lg:pb-14 overflow-hidden"
      >
        <motion.div style={{ y: bgY }} className="absolute inset-0 will-change-transform">
          {showAmbientVideo ? (
            <video
              ref={videoRef}
              src={resolved.backgroundVideoUrl}
              poster={resolved.backgroundVideoPoster || currentSlide.src}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              onError={() => setVideoFailed(true)}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          ) : (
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
          )}
        </motion.div>

        {/* Refined Directional Gradient Scrims */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#08100D]/95 via-[#08100D]/32 to-black/18 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#08100D]/72 via-[#08100D]/22 to-transparent pointer-events-none" />

        <div className="relative z-10">
          <Container className="space-y-5 sm:space-y-8">
            <motion.div
              style={{ y: contentY, opacity: contentOpacity }}
              className="will-change-transform flex flex-col lg:flex-row lg:items-end justify-between gap-6 sm:gap-8 lg:gap-12"
            >
              <div className="max-w-3xl">
                {!showAmbientVideo && (
                  <div className="mb-3 sm:mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/18 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/90">
                    <span className="relative flex h-2 w-2 shrink-0">
                      <span className="absolute inset-0 rounded-full bg-[#BE5224] animate-pulse-ring" />
                      <span className="relative rounded-full h-2 w-2 bg-[#D6A24C]" />
                    </span>
                    <span className="font-mono text-[#D6A24C]">
                      {String(currentIdx + 1).padStart(2, '0')} / {String(heroSlides.length).padStart(2, '0')}
                    </span>
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={currentSlide.label}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.25 }}
                        className="break-words leading-snug"
                      >
                        {currentSlide.label}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                )}

                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="text-[10px] sm:text-[11px] font-semibold tracking-[0.22em] uppercase text-[#D6A24C] mb-3 sm:mb-4"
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
                  className="mt-4 sm:mt-5 text-sm sm:text-base lg:text-lg text-white/88 max-w-xl leading-relaxed"
                >
                  {resolved.subtitle}
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-5 sm:mt-8 grid grid-cols-1 min-[380px]:grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3"
                >
                  <Button href={resolved.primaryCtaHref} variant="primary" size="lg" className="group min-[380px]:col-span-2 sm:w-auto">
                    {resolved.primaryCtaLabel}
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </Button>
                  <Button
                    href={resolved.secondaryCtaHref}
                    variant="light"
                    size="lg"
                    className={cn(
                      'sm:w-auto px-2.5 min-[400px]:px-4 sm:px-6 text-[10.5px] min-[400px]:text-[11px] sm:text-xs whitespace-nowrap',
                      videoId ? 'col-span-1' : 'min-[380px]:col-span-2'
                    )}
                  >
                    {resolved.secondaryCtaLabel}
                  </Button>
                  {videoId && (
                    <button
                      type="button"
                      onClick={() => setFilmOpen(true)}
                      data-cursor="PLAY FILM"
                      className="col-span-1 inline-flex items-center justify-center gap-1.5 min-[400px]:gap-2 sm:gap-2.5 rounded-full min-h-[48px] px-2.5 min-[400px]:px-4 sm:px-5 py-2.5 border border-white/25 bg-white/10 backdrop-blur-md hover:bg-white/18 hover:border-[#D6A24C] text-white text-[10.5px] min-[400px]:text-[11px] sm:text-xs font-semibold uppercase tracking-[0.1em] sm:tracking-[0.12em] transition-all cursor-pointer sm:w-auto whitespace-nowrap"
                    >
                      <span className="h-6 w-6 rounded-full bg-[#BE5224] flex items-center justify-center shrink-0">
                        <Play className="h-3 w-3 ml-0.5 text-white" />
                      </span>
                      Watch Film
                    </button>
                  )}
                </motion.div>
              </div>

              {/* Architectural Slide Thumbnail Switcher / Ambient Video Controls */}
              {showAmbientVideo ? (
                <div className="flex items-center lg:justify-end gap-3 pt-2 lg:pt-0">
                  <button
                    type="button"
                    onClick={toggleAmbientVideo}
                    aria-label={videoPaused ? 'Play background video' : 'Pause background video'}
                    className="inline-flex items-center gap-2 rounded-md border border-white/25 bg-[#0C1512]/70 backdrop-blur-md hover:border-[#D6A24C] hover:bg-[#BE5224] px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition-all cursor-pointer"
                  >
                    {videoPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                    {videoPaused ? 'Resume Film' : 'Pause Film'}
                  </button>
                </div>
              ) : (
                <div
                  className="flex flex-col gap-3 border-t border-white/15 pt-4 lg:border-t-0 lg:pt-0 lg:items-end lg:min-w-[300px]"
                  onMouseEnter={() => setHeroPaused(true)}
                  onMouseLeave={() => setHeroPaused(false)}
                >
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
                            'relative shrink-0 w-14 h-10 sm:w-16 sm:h-11 rounded-md overflow-hidden transition-all duration-300 cursor-pointer bg-[#0C1512]',
                            isActive
                              ? 'opacity-100 scale-105 shadow-lg shadow-black/45'
                              : 'opacity-55 hover:opacity-100'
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
                              className="absolute inset-0 rounded-md ring-2 ring-[#D6A24C] ring-inset pointer-events-none"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between lg:justify-end gap-3 sm:gap-4 w-full">
                    <div className="text-left lg:text-right min-w-0 flex-1">
                      <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#D6A24C]">
                        {String(currentIdx + 1).padStart(2, '0')} / {String(heroSlides.length).padStart(2, '0')}
                      </p>
                      <p className="text-xs sm:text-sm font-medium text-white/95 mt-0.5 break-words leading-snug">
                        {currentSlide.label}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={prevSlide}
                        aria-label="Previous hero slide"
                        className="min-h-[40px] min-w-[40px] rounded-md border border-white/25 bg-white/10 backdrop-blur-xs hover:bg-[#BE5224] hover:border-[#BE5224] text-white flex items-center justify-center transition-all cursor-pointer"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={nextSlide}
                        aria-label="Next hero slide"
                        className="min-h-[40px] min-w-[40px] rounded-md border border-white/25 bg-white/10 backdrop-blur-xs hover:bg-[#BE5224] hover:border-[#BE5224] text-white flex items-center justify-center transition-all cursor-pointer"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="w-full lg:w-64 h-[2px] bg-white/20 overflow-hidden">
                    <motion.div
                      key={`${currentIdx}-${heroPaused ? 'paused' : 'run'}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: heroPaused ? 0 : 1 }}
                      transition={{ duration: heroPaused ? 0.2 : SLIDE_DURATION_MS / 1000, ease: 'linear' }}
                      className="h-full w-full bg-gradient-to-r from-[#BE5224] to-[#D6A24C] origin-left"
                    />
                  </div>
                </div>
              )}
            </motion.div>
          </Container>
        </div>

        {/* Desktop Subtle Animated Scroll-Down Trail Indicator */}
        <div
          aria-hidden="true"
          className="hidden lg:flex flex-col items-center gap-2 absolute bottom-5 right-6 z-10 pointer-events-none select-none"
        >
          <span className="text-[9px] font-semibold uppercase tracking-[0.24em] text-[#D6A24C]/80 [writing-mode:vertical-rl]">
            Scroll
          </span>
          <span className="relative w-px h-10 bg-white/20 overflow-hidden">
            <span className="absolute inset-x-0 top-0 h-full bg-gradient-to-b from-transparent via-[#D6A24C] to-transparent animate-scroll-drop" />
          </span>
        </div>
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
            className="fixed inset-0 z-[60] bg-[#08100D]/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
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
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D6A24C]">
                  Travelinkedd Expedition Film
                </p>
                <button
                  type="button"
                  onClick={() => setFilmOpen(false)}
                  aria-label="Close expedition film"
                  className="h-10 w-10 rounded-full border border-white/25 bg-white/10 hover:bg-[#BE5224] hover:border-[#BE5224] text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-black border border-white/15 shadow-2xl">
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
