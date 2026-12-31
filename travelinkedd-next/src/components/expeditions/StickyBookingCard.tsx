'use client';

import React, { useState } from 'react';
import { ArrowRight, Calendar } from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { cn, formatWhatsAppUrl } from '@/lib/utils';
import type { LiveDepartureSlot } from '@/lib/site-defaults';

interface StickyBookingCardProps {
  slug: string;
  title: string;
  priceNote: string;
  departureDates: string[];
  liveDepartures?: LiveDepartureSlot[];
  whatsappIndia: string;
  brandName: string;
  showPricesPublicly?: boolean;
  depositPercentage?: number;
}

function formatUtcRange(startIso: string, endIso: string): string {
  const s = new Date(startIso);
  const e = new Date(endIso);
  const fmt: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  };
  return `${s.toLocaleDateString('en-GB', fmt)} – ${e.toLocaleDateString('en-GB', fmt)}`;
}

function formatLivePrice(amount?: number | null, currency?: string): string | null {
  if (!amount || amount <= 0) return null;
  const code = currency || 'INR';
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: code,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${code} ${amount.toLocaleString('en-IN')}`;
  }
}

export function StickyBookingCard({
  slug,
  title,
  priceNote,
  departureDates,
  liveDepartures,
  whatsappIndia,
  brandName,
  showPricesPublicly = true,
  depositPercentage = 30,
}: StickyBookingCardProps) {
  const hasLive = Boolean(liveDepartures && liveDepartures.length > 0);
  const [selectedIdx, setSelectedIdx] = useState(0);

  const selectedLive = hasLive ? liveDepartures![selectedIdx] ?? liveDepartures![0] : null;
  const selectedDateLabel = selectedLive
    ? formatUtcRange(selectedLive.startDateUtc, selectedLive.endDateUtc)
    : departureDates[selectedIdx] || 'On Request';

  const selectedPriceDisplay =
    showPricesPublicly && selectedLive
      ? formatLivePrice(selectedLive.basePriceOverride, selectedLive.currency)
      : null;

  const isSelectedSoldOut = Boolean(selectedLive && selectedLive.availableSeats <= 0);

  const bookingHref = selectedLive
    ? `/booking/${slug}?departureId=${selectedLive.id}&date=${encodeURIComponent(selectedDateLabel)}`
    : departureDates.length > 0
      ? `/booking/${slug}?date=${encodeURIComponent(selectedDateLabel)}`
      : `/booking/${slug}`;

  const whatsappUrl = formatWhatsAppUrl(
    whatsappIndia,
    `Hi ${brandName}, I would like to reserve / enquire for ${title} (${selectedDateLabel}). Please share confirmed itinerary and pricing.`
  );

  return (
    <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
      <div className="bg-[#0C1512] text-white rounded-lg p-4 sm:p-6 lg:p-7 border border-white/15 space-y-6 shadow-[0_24px_56px_-22px_rgba(12,21,18,0.45)] min-w-0">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#D6A24C]">
            Expedition Reservation
          </p>
          <h2 className="font-display text-2xl font-semibold mt-1">
            {!showPricesPublicly
              ? 'Enquire for Confirmed Pricing'
              : selectedPriceDisplay
                ? `From ${selectedPriceDisplay}`
                : priceNote}
          </h2>
          <p className="text-xs text-white/75 mt-2 leading-relaxed">
            {selectedPriceDisplay
              ? `Live per-person rate for ${selectedLive?.departureName}. Final GST & inclusions confirmed by our desk.`
              : 'Custom group & private departure quotes are confirmed directly by our expedition desk.'}
          </p>
        </div>

        <div className="space-y-3 pt-4 border-t border-white/15 text-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D6A24C] flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            {hasLive ? 'Live Scheduled Batches' : 'Select Departure Window'}
          </p>

          {hasLive ? (
            <div className="space-y-2.5">
              {liveDepartures!.map((dep, idx) => {
                const isSelected = idx === selectedIdx;
                const soldOut = dep.availableSeats <= 0;
                const rangeLabel = formatUtcRange(dep.startDateUtc, dep.endDateUtc);
                const depPrice = formatLivePrice(dep.basePriceOverride, dep.currency);
                return (
                  <button
                    key={dep.id}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    aria-pressed={isSelected}
                    className={cn(
                      'w-full text-left p-3 rounded-md border transition-all cursor-pointer space-y-1',
                      isSelected
                        ? 'bg-[#BE5224]/20 border-[#BE5224] text-white'
                        : 'bg-white/5 border-white/15 text-white/85 hover:border-[#D6A24C]'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold break-words leading-snug">{dep.departureName}</span>
                      <span
                        className={cn(
                          'text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0',
                          soldOut
                            ? 'bg-red-500/20 text-red-200'
                            : 'bg-[#D6A24C]/20 text-[#D6A24C]'
                        )}
                      >
                        {soldOut ? 'Sold Out' : `${dep.availableSeats}/${dep.maxCapacity} Seats`}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-white/75">
                      <span>{rangeLabel}</span>
                      {showPricesPublicly && depPrice && <span className="font-semibold text-white">{depPrice}</span>}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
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
          )}
        </div>

        <div className="space-y-3 pt-2">
          <Button
            href={isSelectedSoldOut ? `/booking/${slug}` : bookingHref}
            variant="primary"
            size="lg"
            className="w-full"
          >
            {isSelectedSoldOut ? 'Request Waitlist / Custom Dates' : 'Reserve This Batch'}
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
          {depositPercentage}% deposit reserves your slot; 100% advance required prior to departure via accepted payment modes.
        </p>
      </div>
    </aside>
  );
}
