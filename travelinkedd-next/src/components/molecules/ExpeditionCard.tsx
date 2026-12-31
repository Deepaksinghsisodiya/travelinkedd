import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, Calendar, Clock, Compass, Gauge } from 'lucide-react';
import { Expedition } from '@/types';
import { cn } from '@/lib/utils';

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
  return (
    <article
      className={cn(
        'group bg-white border border-[#DDD6C9] flex flex-col overflow-hidden transition-all duration-300 hover:border-[#14241B]/40 hover:shadow-lg',
        className
      )}
    >
      <Link
        href={`/expeditions/${expedition.slug}`}
        className={cn(
          'relative block overflow-hidden bg-[#14241B]',
          featuredLayout ? 'aspect-[16/10]' : 'aspect-[4/3]'
        )}
      >
        <Image
          src={expedition.heroImage}
          alt={`${expedition.title} — ${expedition.destination}`}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
        <div className="absolute top-4 left-4 flex flex-wrap gap-2">
          <span className="bg-[#14241B]/90 backdrop-blur-xs text-[#F8F6F1] px-3 py-1 text-[10px] font-semibold tracking-[0.16em] uppercase">
            {expedition.category}
          </span>
          {expedition.availabilityNote && (
            <span className="bg-[#C85A28] text-white px-3 py-1 text-[10px] font-semibold tracking-[0.14em] uppercase">
              {expedition.availabilityNote}
            </span>
          )}
        </div>
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#D9922B]">
            {expedition.country}
          </p>
        </div>
      </Link>

      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
        <div>
          <h3 className="font-display text-xl font-medium text-[#141714] group-hover:text-[#C85A28] transition-colors leading-snug">
            <Link href={`/expeditions/${expedition.slug}`}>{expedition.title}</Link>
          </h3>
          <p className="mt-2.5 text-sm text-[#525852] line-clamp-2 leading-relaxed">
            {expedition.summary}
          </p>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-y-2 gap-x-3 pt-4 border-t border-[#DDD6C9]/80 text-xs text-[#525852]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#C85A28]" />
              {expedition.duration}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Gauge className="h-3.5 w-3.5 text-[#C85A28]" />
              {expedition.difficulty}
            </span>
            {expedition.distance && (
              <span className="inline-flex items-center gap-1.5">
                <Compass className="h-3.5 w-3.5 text-[#C85A28]" />
                {expedition.distance}
              </span>
            )}
            {expedition.departureDates[0] && (
              <span className="inline-flex items-center gap-1.5 truncate">
                <Calendar className="h-3.5 w-3.5 text-[#C85A28] shrink-0" />
                <span className="truncate">{expedition.departureDates[0]}</span>
              </span>
            )}
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-[11px] font-medium uppercase tracking-wider text-[#14241B]">
              {expedition.priceNote}
            </span>
            <Link
              href={`/expeditions/${expedition.slug}`}
              className="inline-flex items-center gap-1 text-xs font-semibold tracking-[0.14em] uppercase text-[#C85A28] hover:text-[#141714] transition-colors"
            >
              View Expedition
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
