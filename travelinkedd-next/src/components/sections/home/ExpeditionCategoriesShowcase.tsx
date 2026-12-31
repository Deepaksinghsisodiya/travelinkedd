'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { Button } from '@/components/atoms/Button';
import { Reveal } from '@/components/animations/Reveal';
import { cn } from '@/lib/utils';

interface CategoryPanel {
  num: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  href: string;
  tag: string;
}

const CATEGORIES: CategoryPanel[] = [
  {
    num: '01',
    eyebrow: 'Royal Enfield Authorised',
    title: 'Motorcycle Expeditions',
    subtitle:
      'High-altitude Himalayan & trans-border rides across Ladakh, Bhutan, Upper Mustang & Tibet.',
    image: '/images/expeditions/bhutan.jpg',
    href: '/expeditions/motorcycle',
    tag: 'Guided Convoys',
  },
  {
    num: '02',
    eyebrow: 'Overland Convoys',
    title: '4WD / AWD Self-Drive',
    subtitle:
      'Technical mountain tracks, high passes, and steppe trails in Kyrgyzstan, Zanskar & Spiti.',
    image: '/images/expeditions/kyrgyzstan.jpg',
    href: '/expeditions/4wd',
    tag: 'SUV Expeditions',
  },
  {
    num: '03',
    eyebrow: 'Curated Small Groups',
    title: 'Guided Himalayan Tours',
    subtitle:
      'Boutique lodges, backup mechanics, medical oxygen & seasoned expedition captains.',
    image: '/images/expeditions/ladakh.jpg',
    href: '/expeditions',
    tag: 'All-Inclusive Support',
  },
  {
    num: '04',
    eyebrow: 'Bespoke Departures',
    title: 'Private & Tailor-Made',
    subtitle:
      "Custom dates, private convoys, and curated stays built around your group's pace.",
    image: '/images/expeditions/spiti-drone.jpg',
    href: '/expeditions/private',
    tag: 'Custom Routes',
  },
];

export function ExpeditionCategoriesShowcase() {
  const [activeIdx, setActiveIdx] = useState(0);

  return (
    <section className="py-8 sm:py-12 lg:py-14 xl:py-16 bg-white border-b border-[#E2DAD0] overflow-hidden">
      <Container>
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#E2DAD0] mb-5 sm:mb-7">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#BE5224]">
              Expedition Formats
            </span>
            <h2 className="font-display text-2xl min-[375px]:text-[27px] sm:text-4xl lg:text-[44px] font-semibold tracking-tight text-[#121A17] mt-2 leading-tight">
              Choose How You{' '}
              <span className="font-editorial italic font-normal text-[#BE5224]">
                Explore
              </span>
            </h2>
          </div>
          <Button href="/expeditions" variant="outline" size="sm" className="w-full sm:w-auto">
            All Expeditions
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Reveal>

        {/* Desktop Interactive Expanding Flex Photo Panels */}
        <div className="hidden lg:flex h-[450px] gap-3.5">
          {CATEGORIES.map((item, idx) => {
            const isActive = idx === activeIdx;
            return (
              <Link
                key={item.title}
                href={item.href}
                data-cursor="EXPLORE"
                onMouseEnter={() => setActiveIdx(idx)}
                onFocus={() => setActiveIdx(idx)}
                className={cn(
                  'relative rounded-lg overflow-hidden bg-[#0C1512] border border-white/10 shadow-[0_20px_50px_-20px_rgba(12,21,18,0.45)] transition-[flex-grow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col justify-between p-6 min-w-0',
                  isActive ? 'flex-[2.6]' : 'flex-[1]'
                )}
              >
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="(max-width: 1280px) 45vw, 560px"
                  className={cn(
                    'object-cover object-center transition-transform duration-700 ease-out',
                    isActive ? 'scale-105' : 'scale-100'
                  )}
                />
                <div
                  className={cn(
                    'absolute inset-0 transition-opacity duration-500 pointer-events-none',
                    isActive
                      ? 'bg-gradient-to-t from-[#09130F]/92 via-[#09130F]/35 to-black/15 opacity-100'
                      : 'bg-gradient-to-t from-[#09130F]/92 via-[#09130F]/55 to-[#09130F]/30 opacity-100'
                  )}
                />

                {/* Top row: number & tag pill */}
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold tracking-[0.2em] text-[#E2A23B]">
                    {item.num}
                  </span>
                  <span
                    className={cn(
                      'rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] whitespace-nowrap transition-all duration-300',
                      isActive ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 pointer-events-none'
                    )}
                  >
                    {item.tag}
                  </span>
                </div>

                {/* Bottom copy */}
                <div className="relative z-10 flex flex-col items-start">
                  <p
                    className={cn(
                      'text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E2A23B] transition-all duration-300 whitespace-nowrap overflow-hidden',
                      isActive ? 'opacity-100 max-h-6 mb-1.5' : 'opacity-0 max-h-0 mb-0'
                    )}
                  >
                    {item.eyebrow}
                  </p>
                  <h3
                    className={cn(
                      'font-display font-semibold text-white leading-tight transition-all duration-300',
                      isActive ? 'text-3xl' : 'text-lg'
                    )}
                  >
                    {item.title}
                  </h3>

                  <motion.div
                    initial={false}
                    animate={{
                      opacity: isActive ? 1 : 0,
                      y: isActive ? 0 : 12,
                    }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className={cn(
                      'overflow-hidden transition-[max-height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                      isActive ? 'max-h-40 mt-2.5' : 'max-h-0 mt-0 pointer-events-none'
                    )}
                  >
                    <p className="text-sm text-white/85 max-w-md leading-relaxed">
                      {item.subtitle}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#D45526] hover:bg-[#B84319] text-white px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors">
                      Explore Format
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </motion.div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Mobile & Tablet Swipeable Snap Photo Cards */}
        <div className="flex lg:hidden gap-3.5 overflow-x-auto pb-2 no-scrollbar snap-x snap-mandatory">
          {CATEGORIES.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="group relative shrink-0 w-[82vw] max-w-[320px] sm:w-[46%] aspect-[4/5] rounded-2xl overflow-hidden bg-[#0E1C17] border border-[#E8E2D9] snap-start shadow-[0_14px_34px_-16px_rgba(14,28,23,0.3)] flex flex-col justify-between p-5"
            >
              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="(max-width: 640px) 82vw, 46vw"
                className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#09130F]/92 via-[#09130F]/32 to-black/15 pointer-events-none" />

              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold tracking-[0.2em] text-[#E2A23B]">
                  {item.num}
                </span>
                <span className="rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em]">
                  {item.tag}
                </span>
              </div>

              <div className="relative z-10 space-y-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E2A23B]">
                  {item.eyebrow}
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-semibold text-white leading-tight">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-white/82 leading-relaxed line-clamp-2">
                  {item.subtitle}
                </p>
                <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#D45526] text-white px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em]">
                  Explore
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
