'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { Button } from '@/components/atoms/Button';
import { Reveal } from '@/components/animations/Reveal';
import { ContinuousGlideCarousel } from '@/components/shared/ContinuousGlideCarousel';
import { DEFAULT_FORMAT_PANELS, type FormatPanelItemData } from '@/lib/site-defaults';
import { isDynamicMediaUrl } from '@/lib/utils';

export function ExpeditionCategoriesShowcase({
  panels,
}: {
  panels?: FormatPanelItemData[];
}) {
  const items = panels && panels.length > 0 ? panels : DEFAULT_FORMAT_PANELS;

  return (
    <section className="section-py bg-white border-b border-[#E2DAD0] overflow-hidden">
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

        <ContinuousGlideCarousel
          durationSec={36}
          itemClassName="mr-4 sm:mr-5 w-[82vw] max-w-[330px] sm:w-[320px] lg:w-[350px] xl:w-[370px]"
        >
          {items.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              data-cursor="EXPLORE"
              className="group relative aspect-[4/5] sm:aspect-[3/4] rounded-2xl overflow-hidden bg-[#0C1512] border border-[#E2DAD0] shadow-[0_14px_34px_-16px_rgba(14,28,23,0.3)] hover:shadow-[0_24px_48px_-16px_rgba(14,28,23,0.45)] flex flex-col justify-between p-5 sm:p-6 transition-shadow duration-300"
            >
              <Image
                src={item.image}
                alt={item.title}
                fill
                unoptimized={isDynamicMediaUrl(item.image)}
                sizes="(max-width: 640px) 82vw, (max-width: 1024px) 320px, 370px"
                className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-108"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08100D]/94 via-[#08100D]/36 to-black/15 pointer-events-none" />

              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold tracking-[0.2em] text-[#D6A24C]">
                  {item.num}
                </span>
                <span className="rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em]">
                  {item.tag}
                </span>
              </div>

              <div className="relative z-10 space-y-2.5 transition-transform duration-300 group-hover:-translate-y-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D6A24C]">
                  {item.eyebrow}
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-semibold text-white group-hover:text-[#D6A24C] transition-colors leading-tight break-words">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-white/84 leading-relaxed break-words">
                  {item.subtitle}
                </p>
                <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#BE5224] group-hover:bg-[#9E421B] text-white px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.13em] transition-colors">
                  Explore Format
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </ContinuousGlideCarousel>
      </Container>
    </section>
  );
}
