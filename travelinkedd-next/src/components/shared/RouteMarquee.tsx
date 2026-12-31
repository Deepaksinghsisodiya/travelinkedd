'use client';

import React from 'react';
import Link from 'next/link';
import { Compass } from 'lucide-react';

const routeStops = [
  { label: 'KHARDUNG LA • 5,359M', href: '/expeditions/ladakh-expedition' },
  { label: 'PANGONG TSO • LADAKH', href: '/expeditions/ladakh-expedition' },
  { label: 'DOCHULA PASS • BHUTAN', href: '/expeditions/bhutan-motorcycle-expedition' },
  { label: 'LO MANTHANG • UPPER MUSTANG', href: '/expeditions/upper-mustang-expedition' },
  { label: 'ISSYK-KÖL • KYRGYZSTAN', href: '/expeditions/kyrgyzstan-winter-4x4-expedition' },
  { label: 'EVEREST BASE CAMP • TIBET', href: '/expeditions/tibet-expedition' },
  { label: 'GURUDONGMAR LAKE • 5,430M', href: '/expeditions/sikkim-luxury-motorcycle-expedition' },
  { label: 'ZANSKAR VALLEY • HIMALAYAS', href: '/expeditions/zanskar-4wd-motorcycle-expedition' },
  { label: 'SPITI VALLEY • WINTER 4×4', href: '/expeditions/spiti-valley-expedition' },
];

export function RouteMarquee() {
  return (
    <div className="bg-[#0C1512] text-[#F4F0E8] border-y border-white/10 py-2.5 sm:py-3 overflow-hidden select-none">
      <div className="animate-marquee">
        {[...routeStops, ...routeStops].map((stop, idx) => (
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
