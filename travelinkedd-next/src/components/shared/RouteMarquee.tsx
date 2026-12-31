'use client';

import React from 'react';
import Link from 'next/link';
import { Compass } from 'lucide-react';
import { DEFAULT_ROUTE_MARQUEE, type RouteMarqueeStopData } from '@/lib/site-defaults';

export function RouteMarquee({ stops }: { stops?: RouteMarqueeStopData[] }) {
  const items = stops && stops.length > 0 ? stops : DEFAULT_ROUTE_MARQUEE;

  return (
    <div className="bg-[#0C1512] text-[#F4F0E8] border-y border-white/10 py-2.5 sm:py-3 overflow-hidden select-none">
      <div className="animate-marquee">
        {[...items, ...items].map((stop, idx) => (
          <Link
            key={`${stop.label}-${idx}`}
            href={stop.href}
            className="group flex items-center gap-6 px-6 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#F4F0E8]/85 hover:text-[#D6A24C] transition-colors whitespace-nowrap"
          >
            <Compass
              className="h-3.5 w-3.5 text-[#D6A24C] shrink-0 transition-transform duration-300 group-hover:rotate-45"
              strokeWidth={1.75}
            />
            <span>{stop.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
