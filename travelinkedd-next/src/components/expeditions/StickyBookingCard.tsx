'use client';

import React, { useState } from 'react';
import { ArrowRight, Calendar } from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { cn, formatWhatsAppUrl } from '@/lib/utils';

interface StickyBookingCardProps {
  slug: string;
  title: string;
  priceNote: string;
  departureDates: string[];
  whatsappIndia: string;
  brandName: string;
}

export function StickyBookingCard({
  slug,
  title,
  priceNote,
  departureDates,
  whatsappIndia,
  brandName,
}: StickyBookingCardProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const selectedDate = departureDates[selectedIdx] || 'On Request';

  const bookingHref = departureDates.length > 0
    ? `/booking/${slug}?date=${encodeURIComponent(selectedDate)}`
    : `/booking/${slug}`;

  const whatsappUrl = formatWhatsAppUrl(
    whatsappIndia,
    `Hi ${brandName}, I would like to reserve / enquire for ${title} (${selectedDate}). Please share confirmed itinerary and pricing.`
  );

  return (
    <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
      <div className="bg-[#0C1512] text-white rounded-lg p-6 sm:p-7 border border-white/15 space-y-6 shadow-[0_24px_56px_-22px_rgba(12,21,18,0.45)]">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#D6A24C]">
            Expedition Reservation
          </p>
          <h2 className="font-display text-2xl font-semibold mt-1">{priceNote}</h2>
          <p className="text-xs text-white/75 mt-2 leading-relaxed">
            Custom group &amp; private departure quotes are confirmed directly by our expedition desk.
          </p>
        </div>

        <div className="space-y-3 pt-4 border-t border-white/15 text-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D6A24C] flex items-center gap-2">
            <Calendar className="h-4 w-4" /> Select Departure Window
          </p>
          <div className="flex flex-wrap gap-2">
            {departureDates.map((d, idx) => {
              const isSelected = idx === selectedIdx;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  aria-pressed={isSelected}
                  className={cn(
                    'text-left px-3 py-2 rounded-md text-xs font-medium border transition-all cursor-pointer',
                    isSelected
                      ? 'bg-[#BE5224] border-[#BE5224] text-white shadow-sm'
                      : 'bg-white/6 border-white/18 text-white/82 hover:border-[#D6A24C]'
                  )}
                >
                  {d}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <Button href={bookingHref} variant="primary" size="lg" className="w-full">
            Reserve This Batch
            <ArrowRight className="h-4 w-4" />
          </Button>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[44px] rounded-full inline-flex items-center justify-center gap-2 border border-white/25 hover:border-[#D6A24C] text-white px-6 py-3 text-xs font-semibold tracking-[0.14em] uppercase transition-colors"
          >
            WhatsApp for Itinerary
          </a>
        </div>

        <p className="text-[11px] text-white/65 leading-relaxed">
          30% deposit reserves your slot; 100% advance required prior to departure via bank transfer or check.
        </p>
      </div>
    </aside>
  );
}
