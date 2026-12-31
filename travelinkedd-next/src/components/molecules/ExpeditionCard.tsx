'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, Calendar, Check, Clock, Compass, Gauge, GitCompareArrows } from 'lucide-react';
import { useCompare } from '@/components/expeditions/CompareProvider';
import { Expedition } from '@/types';
import { cn, isDynamicMediaUrl } from '@/lib/utils';

interface ExpeditionCardProps {
  expedition: Expedition;
  featuredLayout?: boolean;
  className?: string;
}

export function ExpeditionCard({
  expedition,
  featuredLayout = false,
  className,
}: ExpeditionCardProps) {
  const { enabled: compareEnabled, isSelected, toggle } = useCompare();
  const compared = isSelected(expedition.slug);

  return (
    <article
      className={cn(
        'relative group bg-white border border-[#E2DAD0] rounded-lg flex flex-col overflow-hidden shadow-[0_10px_30px_-14px_rgba(12,21,18,0.12)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#BE5224]/45 hover:shadow-[0_24px_48px_-16px_rgba(12,21,18,0.22)]',
        className
      )}
    >
      <Link
        href={`/expeditions/${expedition.slug}`}
        data-cursor="VIEW ROUTE"
        className={cn(
          'relative block overflow-hidden bg-[#0C1512]',
          featuredLayout ? 'aspect-[16/10]' : 'aspect-[4/3]'
        )}
      >
        <Image
          src={expedition.heroImage}
          alt={`${expedition.title} — ${expedition.destination}`}
          fill
          unoptimized={isDynamicMediaUrl(expedition.heroImage)}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-108"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08100D]/75 via-[#08100D]/15 to-transparent" />
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-1.5 min-w-0">
            <span className="bg-[#0C1512]/88 backdrop-blur-xs text-white rounded-full px-3 py-1 text-[10px] font-semibold tracking-[0.14em] uppercase">
              {expedition.category}
            </span>
            {expedition.availabilityNote && (
              <span className="bg-[#BE5224] text-white rounded-full px-3 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase shadow-sm">
                {expedition.availabilityNote}
              </span>
            )}
          </div>
          {compareEnabled && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggle(expedition);
            }}
            aria-pressed={compared}
            aria-label={compared ? `Remove ${expedition.title} from compare` : `Compare ${expedition.title}`}
            className={cn(
              'shrink-0 inline-flex items-center gap-1 rounded-full min-h-[32px] px-2.5 sm:px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider border backdrop-blur-xs transition-all cursor-pointer',
              compared
                ? 'bg-[#BE5224] border-[#BE5224] text-white shadow-sm'
                : 'bg-[#08100D]/72 border-white/25 text-white/90 hover:bg-[#0C1512] hover:border-[#D6A24C]'
            )}
          >
            {compared ? (
              <>
                <Check className="h-3 w-3" />
                <span>Added</span>
              </>
            ) : (
              <>
                <GitCompareArrows className="h-3 w-3" />
                <span>Compare</span>
              </>
            )}
          </button>
          )}
        </div>
        <div className="absolute bottom-3.5 left-4 right-4 text-white flex items-center justify-between gap-2">
          <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#D6A24C]">
            {expedition.country}
          </p>
          <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
            Explore Route
            <ArrowUpRight className="h-3 w-3" />
          </span>
        </div>
      </Link>

      <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between gap-4 sm:gap-5">
        <div>
          <h3 className="font-display text-lg sm:text-xl font-semibold text-[#121A17] group-hover:text-[#BE5224] transition-colors leading-snug">
            <Link href={`/expeditions/${expedition.slug}`}>{expedition.title}</Link>
          </h3>
          <p className="mt-2 text-sm text-[#525E58] break-words leading-relaxed">
            {expedition.summary}
          </p>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-y-2 gap-x-2 sm:gap-x-3 pt-4 border-t border-[#E2DAD0] text-[11px] sm:text-xs text-[#525E58]">
            <span className="inline-flex items-start gap-1.5 min-w-0">
              <Clock className="h-3.5 w-3.5 text-[#BE5224] shrink-0 mt-0.5" />
              <span className="break-words leading-snug">{expedition.duration}</span>
            </span>
            <span
              className={cn(
                'inline-flex items-start gap-1.5 min-w-0 font-semibold',
                expedition.difficulty === 'Extreme'
                  ? 'text-[#BE5224]'
                  : expedition.difficulty === 'Challenging'
                    ? 'text-[#8A5D14]'
                    : 'text-[#174233]'
              )}
            >
              <Gauge className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              <span className="break-words leading-snug">{expedition.difficulty}</span>
            </span>
            {expedition.distance && (
              <span className="inline-flex items-start gap-1.5 min-w-0">
                <Compass className="h-3.5 w-3.5 text-[#BE5224] shrink-0 mt-0.5" />
                <span className="break-words leading-snug">{expedition.distance}</span>
              </span>
            )}
            {expedition.departureDates[0] && (
              <span className="inline-flex items-start gap-1.5 min-w-0">
                <Calendar className="h-3.5 w-3.5 text-[#BE5224] shrink-0 mt-0.5" />
                <span className="break-words leading-snug">{expedition.departureDates[0]}</span>
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 pt-3 border-t border-[#E2DAD0]/60">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0C1512] break-words leading-snug">
              {expedition.priceNote}
            </span>
            <Link
              href={`/expeditions/${expedition.slug}`}
              className="inline-flex items-center gap-1 text-[11px] font-semibold tracking-[0.12em] uppercase text-[#BE5224] hover:text-[#121A17] transition-colors shrink-0"
            >
              View Expedition
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
