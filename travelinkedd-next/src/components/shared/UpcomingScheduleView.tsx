'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar, LayoutGrid, List, MapPin } from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { cn, isDynamicMediaUrl } from '@/lib/utils';
import type { UpcomingTour } from '@/types';

interface UpcomingTourItem extends UpcomingTour {
  departureId?: string;
}

export function UpcomingScheduleView({ tours }: { tours: UpcomingTourItem[] }) {
  const [view, setView] = useState<'ledger' | 'cards'>('ledger');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#525E58]">
          {tours.length} Verified {tours.length === 1 ? 'Departure' : 'Departures'}
        </p>

        <div className="inline-flex items-center p-1 bg-white border border-[#E2DAD0] rounded-full">
          {[
            { id: 'ledger' as const, label: 'Ledger View', icon: List },
            { id: 'cards' as const, label: 'Photo Cards', icon: LayoutGrid },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = view === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setView(tab.id)}
                className={cn(
                  'relative inline-flex items-center gap-1.5 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] rounded-full transition-colors cursor-pointer min-h-[36px]',
                  active ? 'text-white' : 'text-[#525E58] hover:text-[#121A17]'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="upcoming-view-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#0C1512]"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {view === 'ledger' ? (
        <div className="bg-white border border-[#E2DAD0] rounded-lg overflow-hidden divide-y divide-[#E2DAD0]">
          {/* Desktop Column Header */}
          <div className="hidden lg:grid lg:grid-cols-12 gap-4 px-6 py-3 bg-[#EAE3D6]/60 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#525E58]">
            <span className="col-span-3">Departure Window</span>
            <span className="col-span-4">Expedition &amp; Region</span>
            <span className="col-span-2">Format / Duration</span>
            <span className="col-span-1">Status</span>
            <span className="col-span-2 text-right">Action</span>
          </div>

          {tours.map((tour) => {
            const reserveHref = tour.departureId
              ? `/booking/${tour.expeditionSlug}?departureId=${tour.departureId}`
              : `/booking/${tour.expeditionSlug}`;

            return (
              <div
                key={tour.id}
                className="p-4 sm:p-5 lg:px-6 lg:py-4 grid grid-cols-1 lg:grid-cols-12 gap-3.5 lg:gap-4 items-center hover:bg-[#F4F0E8]/60 transition-colors"
              >
                <div className="lg:col-span-3 flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#0C1512]">
                  <Calendar className="h-4 w-4 text-[#BE5224] shrink-0" />
                  <span>
                    {tour.departureDate}
                    {tour.returnDate ? ` – ${tour.returnDate}` : ''}
                  </span>
                </div>

                <div className="lg:col-span-4 flex items-center gap-3.5 min-w-0">
                  <div className="relative w-14 h-14 sm:w-14 sm:h-11 rounded-md overflow-hidden shrink-0 bg-[#0C1512]">
                    <Image
                      src={tour.image}
                      alt={tour.title}
                      fill
                      unoptimized={isDynamicMediaUrl(tour.image)}
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-sm sm:text-base font-semibold text-[#121A17] break-words leading-snug">
                      {tour.title}
                    </p>
                    <p className="text-[11px] uppercase tracking-wider text-[#BE5224] font-semibold mt-0.5 flex items-start gap-1">
                      <MapPin className="h-3 w-3 shrink-0 mt-0.5" />
                      <span className="break-words leading-snug">{tour.country} • {tour.destination}</span>
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-2 text-xs text-[#525E58]">
                  <span className="font-medium text-[#121A17] block">{tour.category}</span>
                  <span>{tour.duration}</span>
                </div>

                <div className="lg:col-span-1">
                  <span className="inline-block rounded-full bg-[#BE5224]/12 text-[#BE5224] border border-[#BE5224]/25 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider whitespace-nowrap">
                    {tour.availability}
                  </span>
                </div>

                <div className="lg:col-span-2 grid grid-cols-2 sm:flex items-center lg:justify-end gap-2 w-full lg:w-auto shrink-0">
                  <Button
                    href={`/expeditions/${tour.expeditionSlug}`}
                    variant="outline"
                    size="sm"
                    className="w-full sm:w-auto px-2.5 sm:px-3.5 text-[10px] min-[375px]:text-[11px] whitespace-nowrap"
                  >
                    Itinerary
                  </Button>
                  <Button
                    href={reserveHref}
                    variant="primary"
                    size="sm"
                    className="w-full sm:w-auto px-2.5 sm:px-3.5 text-[10px] min-[375px]:text-[11px] whitespace-nowrap"
                  >
                    Reserve
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 lg:gap-7">
          {tours.map((tour) => (
            <article
              key={tour.id}
              data-cursor="VIEW ROUTE"
              className="group bg-white border border-[#E2DAD0] hover:border-[#BE5224]/45 rounded-lg overflow-hidden flex flex-col shadow-[0_10px_28px_-14px_rgba(12,21,18,0.12)] hover:shadow-[0_22px_44px_-16px_rgba(12,21,18,0.2)] hover:-translate-y-1 transition-all duration-300"
            >
              <div className="relative aspect-[16/9] bg-[#0C1512] overflow-hidden">
                <Image
                  src={tour.image}
                  alt={tour.title}
                  fill
                  unoptimized={isDynamicMediaUrl(tour.image)}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08100D]/55 via-transparent to-transparent" />
                <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-2">
                  <span className="bg-[#0C1512]/90 text-white rounded-md px-3 py-1 text-[10px] font-semibold uppercase tracking-wider">
                    {tour.category}
                  </span>
                  <span className="bg-[#BE5224] text-white rounded-md px-3 py-1 text-[10px] font-semibold uppercase tracking-wider">
                    {tour.availability}
                  </span>
                </div>
              </div>
              <div className="p-5 sm:p-7 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#BE5224] flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span>{tour.country} • {tour.destination}</span>
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#121A17] leading-snug">
                    {tour.title}
                  </h2>
                  <p className="text-sm text-[#525E58] flex items-start sm:items-center gap-2">
                    <Calendar className="h-4 w-4 text-[#BE5224] shrink-0 mt-0.5 sm:mt-0" />
                    <span>
                      {tour.departureDate}
                      {tour.returnDate ? ` – ${tour.returnDate}` : ''} • {tour.duration}
                    </span>
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5 pt-2 border-t border-[#E2DAD0]/80">
                  <Button
                    href={
                      tour.departureId
                        ? `/booking/${tour.expeditionSlug}?departureId=${tour.departureId}`
                        : `/booking/${tour.expeditionSlug}`
                    }
                    variant="primary"
                    size="sm"
                    className="w-full sm:w-auto"
                  >
                    Enquire / Reserve Spot
                  </Button>
                  <Button
                    href={`/expeditions/${tour.expeditionSlug}`}
                    variant="outline"
                    size="sm"
                    className="w-full sm:w-auto"
                  >
                    View Itinerary
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
