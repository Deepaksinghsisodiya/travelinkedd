'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { ItineraryDay } from '@/types';
import { cn } from '@/lib/utils';

export function ItineraryAccordion({ days }: { days: ItineraryDay[] }) {
  const [openDay, setOpenDay] = useState<number | null>(days[0]?.day ?? 1);

  return (
    <div className="border border-[#DDD6C9] bg-white divide-y divide-[#DDD6C9]">
      {days.map((item) => {
        const isOpen = openDay === item.day;
        return (
          <div key={item.day}>
            <button
              type="button"
              onClick={() => setOpenDay(isOpen ? null : item.day)}
              aria-expanded={isOpen}
              className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left hover:bg-[#F8F6F1] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center justify-center px-3 py-1 bg-[#14241B] text-[#D9922B] text-xs font-semibold tracking-wider uppercase shrink-0">
                  Day {String(item.day).padStart(2, '0')}
                </span>
                <span className="font-display text-base sm:text-lg font-medium text-[#141714]">
                  {item.title}
                </span>
              </div>
              <ChevronDown
                className={cn(
                  'h-5 w-5 text-[#525852] shrink-0 transition-transform duration-300',
                  isOpen && 'rotate-180 text-[#C85A28]'
                )}
              />
            </button>
            {isOpen && (
              <div className="px-6 pb-6 pt-1 text-sm text-[#525852] leading-relaxed bg-[#F8F6F1]/50">
                {item.description}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
