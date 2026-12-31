'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Compass, Bike, CarFront, Sparkles } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { Button } from '@/components/atoms/Button';
import { getDefaultSiteConfig, type HeroSectionData } from '@/lib/site-defaults';

function getPillarIcon(title: string) {
  const lower = title.toLowerCase();
  if (lower.includes('self') || lower.includes('4x4') || lower.includes('4wd')) return CarFront;
  if (lower.includes('motor') || lower.includes('bike')) return Bike;
  return Sparkles;
}

export function HeroSection({ heroData }: { heroData?: HeroSectionData }) {
  const resolved = heroData ?? getDefaultSiteConfig().hero;
  const heroSlides = resolved.slides.length > 0 ? resolved.slides : getDefaultSiteConfig().hero.slides;
  const pillars = resolved.pillars.length > 0 ? resolved.pillars : getDefaultSiteConfig().hero.pillars;

  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const currentSlide = heroSlides[slideIdx % heroSlides.length] ?? heroSlides[0];

  return (
    <section className="relative min-h-[90vh] sm:min-h-screen flex flex-col justify-end pt-32 pb-20 sm:pb-12 overflow-hidden bg-[#0F1E26] text-white">
      {/* Full-Bleed Real Expedition Slideshow */}
      <AnimatePresence mode="sync">
        <motion.div
          key={currentSlide.src}
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ opacity: { duration: 1 }, scale: { duration: 6.5, ease: 'easeOut' } }}
          className="absolute inset-0"
        >
          <Image
            src={currentSlide.src}
            alt={currentSlide.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        </motion.div>
      </AnimatePresence>

      {/* Balanced Scrim for Bright Photography Legibility */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B141A] via-[#0B141A]/45 to-black/30 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0B141A]/75 via-[#0B141A]/25 to-transparent pointer-events-none" />

      <Container className="relative z-10 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="font-display text-4xl sm:text-5xl lg:text-[62px] font-semibold leading-[1.08] tracking-tight text-white"
            >
              {resolved.headline}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="mt-5 text-base sm:text-lg text-white/90 max-w-xl leading-relaxed"
            >
              {resolved.subtitle}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="mt-7 flex flex-wrap items-center gap-3.5"
            >
              <Button href={resolved.primaryCtaHref} variant="primary" size="lg">
                {resolved.primaryCtaLabel}
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button href={resolved.secondaryCtaHref} variant="light" size="lg">
                {resolved.secondaryCtaLabel}
              </Button>
            </motion.div>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-2">
            <span className="text-xs font-medium text-[#E5A13B] inline-flex items-center gap-1.5 bg-black/45 backdrop-blur-sm px-3.5 py-1.5 rounded-full">
              <Compass className="h-3.5 w-3.5" />
              {currentSlide.label}
            </span>
            <div className="flex items-center gap-2 pr-1">
              {heroSlides.map((s, idx) => (
                <button
                  key={s.src}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`View hero slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === slideIdx ? 'w-8 bg-[#D47422]' : 'w-2 bg-white/45 hover:bg-white/80'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Floating Glass Pill Strip (No Edge Collisions) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:pr-12 lg:pr-16">
          {pillars.map((pillar) => {
            const Icon = getPillarIcon(pillar.title);
            return (
              <Link
                key={pillar.title}
                href={pillar.href}
                className="group bg-white/12 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-2xl p-4 sm:p-5 flex items-center gap-4 transition-all duration-300"
              >
                <div className="h-11 w-11 rounded-xl bg-[#D47422] text-white flex items-center justify-center shrink-0">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-semibold text-white group-hover:text-[#E5A13B] transition-colors">
                    {pillar.title}
                  </p>
                  <p className="text-xs text-white/75 truncate mt-0.5">{pillar.subtitle}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-white/70 group-hover:translate-x-1 transition-transform shrink-0" />
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
