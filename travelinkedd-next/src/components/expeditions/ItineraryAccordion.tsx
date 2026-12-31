'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BedDouble, ChevronDown, Compass, Mountain, Utensils } from 'lucide-react';
import { ItineraryDay } from '@/types';
import { cn } from '@/lib/utils';

export function ItineraryAccordion({ days }: { days: ItineraryDay[] }) {
  const [openDays, setOpenDays] = useState<number[]>(days[0]?.day !== undefined ? [days[0].day] : []);

  const allExpanded = days.length > 0 && openDays.length === days.length;

  const toggleDay = (day: number) => {
    setOpenDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]));
  };

  const toggleAll = () => {
    setOpenDays(allExpanded ? [] : days.map((d) => d.day));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#0C1512] text-[#D6A24C] px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em]">
          <Compass className="h-3.5 w-3.5" />
          {days.length} Days Route
        </span>

        {days.length > 1 && (
          <button
            type="button"
            onClick={toggleAll}
            className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#BE5224] hover:text-[#121A17] transition-colors cursor-pointer min-h-[36px] px-2"
          >
            {allExpanded ? 'Collapse All Days' : 'Expand All Days'}
          </button>
        )}
      </div>

      {/* Expedition Trail Timeline */}
      <div className="relative pl-5 sm:pl-9">
        {/* Vertical mountain route trail spine */}
        <div
          aria-hidden="true"
          className="absolute left-[7px] sm:left-[13px] top-5 bottom-5 w-[2px] bg-[#E2DAD0] rounded-full"
        />

        <div className="space-y-3">
          {days.map((item) => {
            const isOpen = openDays.includes(item.day);
            return (
              <div key={item.day} className="relative">
                {/* Trail milestone dot */}
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute -left-[19px] sm:-left-[29px] top-[20px] sm:top-[22px] h-3.5 w-3.5 rounded-full border-2 transition-all duration-300 z-10',
                    isOpen
                      ? 'bg-[#BE5224] border-[#F4F0E8] ring-4 ring-[#BE5224]/22 scale-110'
                      : 'bg-white border-[#C8BFB1]'
                  )}
                />

                <div
                  className={cn(
                    'border rounded-2xl bg-white overflow-hidden transition-all duration-300',
                    isOpen
                      ? 'border-[#BE5224]/45 shadow-[0_14px_34px_-18px_rgba(212,85,38,0.22)]'
                      : 'border-[#E2DAD0] shadow-[0_6px_18px_-14px_rgba(14,28,23,0.12)] hover:border-[#0C1512]/25'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => toggleDay(item.day)}
                    aria-expanded={isOpen}
                    className="w-full px-3.5 sm:px-6 py-3.5 sm:py-5 flex items-center justify-between gap-2.5 sm:gap-4 text-left hover:bg-[#F4F0E8]/70 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0">
                      <span
                        className={cn(
                          'inline-flex items-center justify-center px-3 py-1 rounded-full text-[10px] font-semibold tracking-wider uppercase shrink-0 mt-0.5 sm:mt-0 transition-colors',
                          isOpen ? 'bg-[#BE5224] text-white' : 'bg-[#0C1512] text-[#D6A24C]'
                        )}
                      >
                        Day {String(item.day).padStart(2, '0')}
                      </span>
                      <span className="font-display text-base sm:text-lg font-semibold text-[#121A17] leading-snug">
                        {item.title}
                      </span>
                    </div>
                    <ChevronDown
                      className={cn(
                        'h-5 w-5 text-[#525E58] shrink-0 transition-transform duration-300',
                        isOpen && 'rotate-180 text-[#BE5224]'
                      )}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-3.5 sm:px-6 pb-4 sm:pb-6 pt-2 text-sm text-[#525E58] leading-relaxed bg-[#F4F0E8]/65 space-y-3 border-t border-[#E2DAD0]/70">
                          <p>{item.description}</p>
                          {(item.route || item.altitude || item.accommodation || item.meals) && (
                            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#121A17]/88 pt-3 border-t border-[#E2DAD0]">
                              {item.route && (
                                <span className="inline-flex items-center gap-1.5">
                                  <Compass className="h-3.5 w-3.5 text-[#BE5224] shrink-0" />
                                  <strong>Route:</strong> {item.route}
                                </span>
                              )}
                              {item.altitude && (
                                <span className="inline-flex items-center gap-1.5">
                                  <Mountain className="h-3.5 w-3.5 text-[#BE5224] shrink-0" />
                                  <strong>Elevation:</strong> {item.altitude}
                                </span>
                              )}
                              {item.accommodation && (
                                <span className="inline-flex items-center gap-1.5">
                                  <BedDouble className="h-3.5 w-3.5 text-[#BE5224] shrink-0" />
                                  <strong>Stay:</strong> {item.accommodation}
                                </span>
                              )}
                              {item.meals && (
                                <span className="inline-flex items-center gap-1.5">
                                  <Utensils className="h-3.5 w-3.5 text-[#BE5224] shrink-0" />
                                  <strong>Meals:</strong> {item.meals}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
