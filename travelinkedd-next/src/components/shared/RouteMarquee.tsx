'use client';

import React from 'react';
import { Compass } from 'lucide-react';

const routeStops = [
  'KHARDUNG LA • 5,359M',
  'PANGONG TSO • LADAKH',
  'DOCHULA PASS • BHUTAN',
  'LO MANTHANG • UPPER MUSTANG',
  'ISSYK-KÖL • KYRGYZSTAN',
  'EVEREST BASE CAMP • TIBET',
  'GURUDONGMAR LAKE • 5,430M',
  'ZANSKAR VALLEY • HIMALAYAS',
  'SPITI VALLEY • WINTER 4×4',
];

export function RouteMarquee() {
  return (
    <div className="bg-[#0F1E26] text-[#FAF7F2] border-y border-white/10 py-3.5 overflow-hidden select-none">
      <div className="animate-marquee">
        {[...routeStops, ...routeStops].map((stop, idx) => (
          <div
            key={`${stop}-${idx}`}
            className="flex items-center gap-6 px-6 text-[11px] font-medium tracking-[0.22em] uppercase text-[#FAF7F2]/85 whitespace-nowrap"
          >
            <Compass className="h-3.5 w-3.5 text-[#E5A13B] shrink-0" strokeWidth={1.5} />
            <span>{stop}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
