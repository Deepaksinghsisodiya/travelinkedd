'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Calendar, Check, MapPin } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { Button } from '@/components/atoms/Button';
import { Reveal } from '@/components/animations/Reveal';
import { TextReveal } from '@/components/animations/TextReveal';
import { destinations as staticDestinations } from '@/data/destinations';
import { cn, isDynamicMediaUrl } from '@/lib/utils';
import type { Destination } from '@/types';

interface PinCoord {
  slug: string;
  label: string;
  x: number;
  y: number;
  routePath?: string;
}

const VIEW_W = 920;
const VIEW_H = 420;

const MAP_PINS: PinCoord[] = [
  {
    slug: 'kyrgyzstan',
    label: 'Kyrgyzstan',
    x: 195,
    y: 105,
    routePath: 'M270,235 Q205,180 195,105',
  },
  {
    slug: 'mongolia',
    label: 'Mongolia',
    x: 695,
    y: 88,
    routePath: 'M505,185 Q580,105 695,88',
  },
  {
    slug: 'india',
    label: 'India (Hub)',
    x: 270,
    y: 235,
  },
  {
    slug: 'nepal',
    label: 'Nepal',
    x: 435,
    y: 268,
    routePath: 'M270,235 Q350,268 435,268',
  },
  {
    slug: 'tibet',
    label: 'Tibet',
    x: 505,
    y: 185,
    routePath: 'M270,235 Q385,180 505,185',
  },
  {
    slug: 'bhutan',
    label: 'Bhutan',
    x: 595,
    y: 262,
    routePath: 'M435,268 Q515,245 595,262',
  },
  {
    slug: 'thailand',
    label: 'North Thailand',
    x: 735,
    y: 345,
    routePath: 'M595,262 Q685,295 735,345',
  },
];

export function ExpeditionRouteMap({
  liveDestinations,
}: {
  liveDestinations?: Destination[];
}) {
  const [activeSlug, setActiveSlug] = useState('india');
  const [isPaused, setIsPaused] = useState(false);
  const destinationList =
    liveDestinations && liveDestinations.length > 0 ? liveDestinations : staticDestinations;

  useEffect(() => {
    if (isPaused) return;

    const timer = window.setInterval(() => {
      setActiveSlug((prev) => {
        const curIdx = MAP_PINS.findIndex((p) => p.slug === prev);
        const nextIdx = (curIdx + 1) % MAP_PINS.length;
        return MAP_PINS[nextIdx].slug;
      });
    }, 5000);
    return () => window.clearInterval(timer);
  }, [isPaused, activeSlug]);

  const activeDest =
    destinationList.find((d) => d.slug === activeSlug) ?? destinationList[0];

  return (
    <section className="relative section-py bg-[#0B1713] bg-film-grain text-white overflow-hidden">
      {/* Subtle Topographic Contour Pattern Backdrop */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full opacity-[0.06] pointer-events-none"
        preserveAspectRatio="xMidYMid slice"
        viewBox="0 0 1200 600"
      >
        <g fill="none" stroke="#D6A24C" strokeWidth="1.2">
          <path d="M-80,140 C160,60 320,240 580,160 C840,80 990,210 1280,120" />
          <path d="M-80,210 C190,120 350,310 620,220 C880,130 1030,280 1280,190" />
          <path d="M-80,290 C210,190 390,370 660,290 C910,210 1060,340 1280,270" />
          <path d="M-80,380 C240,280 420,440 700,360 C950,290 1090,410 1280,350" />
          <path d="M-80,470 C260,380 450,520 740,450 C980,390 1110,490 1280,440" />
          <ellipse cx="470" cy="210" rx="180" ry="70" />
          <ellipse cx="470" cy="210" rx="120" ry="44" />
          <ellipse cx="860" cy="145" rx="150" ry="58" />
        </g>
      </svg>

      <Container className="relative z-10 space-y-6 sm:space-y-8">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-white/12">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D6A24C]">
              Expedition Atlas
            </span>
            <TextReveal
              as="h2"
              text="Where We Ride & Drive"
              className="font-display text-2xl min-[375px]:text-[27px] sm:text-4xl lg:text-[44px] font-semibold tracking-tight text-white mt-2 leading-tight"
            />
          </div>
          <Button href="/destinations" variant="light" size="sm" className="w-full sm:w-auto">
            All Destinations
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Reveal>

        {/* Mobile & Tablet Destination Pill Strip */}
        <div className="flex lg:hidden items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {MAP_PINS.map((pin) => {
            const isActive = pin.slug === activeSlug;
            return (
              <button
                key={pin.slug}
                type="button"
                onClick={() => setActiveSlug(pin.slug)}
                className={cn(
                  'relative shrink-0 px-4 py-2 rounded-full text-[11px] font-semibold uppercase tracking-[0.12em] border transition-colors cursor-pointer min-h-[38px]',
                  isActive
                    ? 'bg-[#BE5224] border-[#BE5224] text-white'
                    : 'bg-white/5 border-white/15 text-white/80 hover:border-white/35'
                )}
              >
                {pin.label}
              </button>
            );
          })}
        </div>

        <div
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setIsPaused(false);
            }
          }}
        >
          {/* Interactive Overland Route Corridor SVG Canvas */}
          <div className="lg:col-span-7 relative rounded-lg border border-white/12 bg-[#0C1512]/85 backdrop-blur-xs overflow-hidden shadow-[0_24px_60px_-24px_rgba(0,0,0,0.65)] aspect-[4/3] sm:aspect-[16/9] lg:aspect-[920/420]">
            {/* Mobile Active Corridor Pill Badge */}
            <div className="sm:hidden absolute top-2.5 left-2.5 z-20 inline-flex items-center gap-1.5 rounded-full bg-[#0C1512]/90 backdrop-blur-xs border border-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D6A24C] pointer-events-none">
              <span className="h-1.5 w-1.5 rounded-full bg-[#BE5224]" />
              India Hub → {activeDest.country}
            </div>
            {/* Grid lines */}
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-[0.07]"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #D6A24C 1px, transparent 1px), linear-gradient(to bottom, #D6A24C 1px, transparent 1px)',
                backgroundSize: '48px 48px',
              }}
            />

            <svg
              viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
              className="w-full h-full relative z-10"
              aria-label="Travelinkedd overland expedition corridors map"
            >
              {/* Subtle Mountain Range Ridges */}
              <g fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5">
                <path d="M120,165 L155,130 L185,158 L225,118 L260,155" />
                <path d="M360,210 L405,165 L440,198 L485,148 L530,195 L565,165 L615,212" />
                <path d="M655,135 L695,95 L735,128 L765,105 L800,138" />
              </g>

              {/* Animated Overland Route Corridors */}
              {MAP_PINS.map((pin, idx) => {
                if (!pin.routePath) return null;
                const isActive = pin.slug === activeSlug;
                return (
                  <g key={`path-${pin.slug}`}>
                    <motion.path
                      d={pin.routePath}
                      fill="none"
                      stroke={isActive ? '#D6A24C' : 'rgba(255,255,255,0.28)'}
                      strokeWidth={isActive ? 3 : 1.75}
                      strokeDasharray={isActive ? 'none' : '6 6'}
                      strokeLinecap="round"
                      initial={{ pathLength: 0, opacity: 0.15 }}
                      whileInView={{ pathLength: 1, opacity: 1 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        pathLength: { duration: 1.05, delay: 0.12 + idx * 0.1, ease: [0.22, 1, 0.36, 1] },
                        opacity: { duration: 0.4, delay: 0.1 + idx * 0.08 },
                      }}
                    />
                    {isActive && (
                      <>
                        <circle r="10" fill="rgba(214,162,76,0.28)">
                          <animateMotion dur="3.4s" repeatCount="indefinite" path={pin.routePath} />
                        </circle>
                        <circle r="4.5" fill="#D6A24C" stroke="#BE5224" strokeWidth="1.5">
                          <animateMotion dur="3.4s" repeatCount="indefinite" path={pin.routePath} />
                        </circle>
                      </>
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Accessible Interactive HTML Pins */}
            {MAP_PINS.map((pin) => {
              const isActive = pin.slug === activeSlug;
              return (
                <button
                  key={`pin-${pin.slug}`}
                  type="button"
                  onClick={() => setActiveSlug(pin.slug)}
                  onMouseEnter={() => setActiveSlug(pin.slug)}
                  style={{
                    left: `${(pin.x / VIEW_W) * 100}%`,
                    top: `${(pin.y / VIEW_H) * 100}%`,
                  }}
                  aria-label={`Select destination ${pin.label}`}
                  aria-pressed={isActive}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group flex flex-col items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D6A24C] rounded-full p-2.5 sm:p-1 -m-2 sm:-m-1"
                >
                  <span className="relative flex h-4 w-4 sm:h-5 sm:w-5 items-center justify-center">
                    {isActive && (
                      <span className="absolute inset-0 rounded-full bg-[#BE5224] animate-pulse-ring" />
                    )}
                    <span
                      className={cn(
                        'relative rounded-full border-2 transition-all duration-300',
                        isActive
                          ? 'h-4 w-4 sm:h-5 sm:w-5 bg-[#BE5224] border-[#D6A24C] shadow-[0_0_20px_rgba(226,162,59,0.65)]'
                          : 'h-3 w-3 sm:h-3.5 sm:w-3.5 bg-[#0C1512] border-white/75 group-hover:bg-[#D6A24C] group-hover:border-white'
                      )}
                    />
                  </span>
                  <span
                    className={cn(
                      'hidden sm:inline-block mt-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase whitespace-nowrap transition-all duration-200',
                      isActive
                        ? 'bg-[#BE5224] text-white shadow-md'
                        : 'bg-[#08100D]/80 text-white/80 group-hover:text-white'
                    )}
                  >
                    {pin.label}
                  </span>
                </button>
              );
            })}

            <div className="absolute bottom-3 left-3.5 right-3.5 z-20 flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-white/50 pointer-events-none">
              <span>7 Active Regions</span>
              <span className="hidden sm:inline">Stylized Corridor Map</span>
            </div>
          </div>

          {/* Cross-Zooming Active Destination Preview Card */}
          <div className="lg:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeDest.slug}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="bg-[#0C1512] border border-white/15 rounded-lg overflow-hidden shadow-[0_24px_56px_-20px_rgba(0,0,0,0.55)] flex flex-col md:grid md:grid-cols-12 lg:flex lg:flex-col"
              >
                <div className="relative aspect-[16/10] md:col-span-5 md:aspect-auto md:min-h-[240px] lg:aspect-[16/10] bg-[#08100D] overflow-hidden">
                  <motion.div
                    initial={{ scale: 1.07 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={activeDest.heroImage}
                      alt={activeDest.name}
                      fill
                      unoptimized={isDynamicMediaUrl(activeDest.heroImage)}
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="object-cover"
                    />
                  </motion.div>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0C1512] via-[#0C1512]/25 to-transparent" />
                  <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-[#BE5224] text-white px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em]">
                    <MapPin className="h-3 w-3" />
                    {activeDest.country}
                  </span>
                </div>

                <div className="p-5 sm:p-6 md:col-span-7 space-y-4">
                  <div>
                    <h3 className="font-display text-xl sm:text-2xl font-semibold text-white leading-snug">
                      {activeDest.name}
                    </h3>
                    <p className="mt-1.5 text-sm text-white/75 leading-relaxed">
                      {activeDest.tagline}
                    </p>
                  </div>

                  <p className="text-xs text-[#D6A24C] flex items-start gap-2 leading-snug">
                    <Calendar className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <span>{activeDest.bestSeason}</span>
                  </p>

                  <ul className="space-y-1.5 pt-3 border-t border-white/12 text-xs sm:text-sm text-white/82">
                    {activeDest.highlights.slice(0, 2).map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <Check className="h-3.5 w-3.5 text-[#D6A24C] shrink-0 mt-1" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-1">
                    <Button
                      href={`/destinations/${activeDest.slug}`}
                      variant="primary"
                      size="sm"
                      className="w-full sm:w-auto"
                    >
                      Explore {activeDest.country}
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </Container>
    </section>
  );
}
