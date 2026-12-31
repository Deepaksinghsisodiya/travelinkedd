'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Compass, MapPin, Search } from 'lucide-react';
import { Expedition } from '@/types';
import { cn } from '@/lib/utils';

const FORMAT_OPTIONS = ['All', 'Motorcycle', '4WD / AWD', 'Guided', 'Private', 'Curated'];
const REGION_OPTIONS = [
  'All',
  'India',
  'Nepal',
  'Bhutan',
  'Tibet',
  'Central Asia',
  'Southeast Asia',
];

export function QuickExpeditionFinder({
  expeditions,
  variant = 'card',
}: {
  expeditions: Expedition[];
  variant?: 'card' | 'hero-dock';
}) {
  const router = useRouter();
  const [category, setCategory] = useState('All');
  const [region, setRegion] = useState('All');
  const [query, setQuery] = useState('');

  const matchCount = useMemo(() => {
    const q = query.trim().toLowerCase();
    return expeditions.filter((e) => {
      const matchCat =
        category === 'All' ||
        e.categories.includes(category as Expedition['category']) ||
        e.category === category;
      const matchReg = region === 'All' || e.region === region;
      const matchQ =
        !q ||
        e.title.toLowerCase().includes(q) ||
        e.destination.toLowerCase().includes(q) ||
        e.country.toLowerCase().includes(q);
      return matchCat && matchReg && matchQ;
    }).length;
  }, [expeditions, category, region, query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (category !== 'All') params.set('category', category);
    if (region !== 'All') params.set('region', region);
    if (query.trim()) params.set('q', query.trim());
    const qs = params.toString();
    router.push(qs ? `/expeditions?${qs}` : '/expeditions');
  };

  const isDock = variant === 'hero-dock';

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        'rounded-lg space-y-3',
        isDock
          ? 'bg-[#0C1512]/80 backdrop-blur-xl border border-white/15 p-3 sm:p-4 text-white shadow-[0_24px_60px_-20px_rgba(0,0,0,0.65)]'
          : 'bg-white border border-[#E2DAD0] p-4 sm:p-5 shadow-[0_18px_44px_-22px_rgba(12,21,18,0.18)]'
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={cn(
            'inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.18em]',
            isDock ? 'text-[#D6A24C]' : 'text-[#BE5224]'
          )}
        >
          <Compass className="h-3.5 w-3.5" />
          Quick Expedition Finder
        </span>
        <span
          className={cn(
            'rounded-full px-3 py-0.5 text-[10px] sm:text-[11px] font-semibold border',
            isDock
              ? 'bg-white/10 border-white/15 text-white/90'
              : 'bg-[#F4F0E8] border-[#E2DAD0] text-[#0C1512]'
          )}
        >
          {matchCount} {matchCount === 1 ? 'Expedition' : 'Expeditions'} Available
        </span>
      </div>

      <div className="grid grid-cols-1 min-[380px]:grid-cols-2 md:grid-cols-12 gap-2.5 sm:gap-3">
        <div className="col-span-1 md:col-span-3 relative">
          <label htmlFor={`finder-format-${variant}`} className="sr-only">
            Expedition format
          </label>
          <select
            id={`finder-format-${variant}`}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={cn(
              'w-full min-h-[44px] rounded-md border px-3.5 py-2.5 text-base sm:text-sm focus:outline-none transition-colors',
              isDock
                ? 'bg-white/10 border-white/15 text-white focus:border-[#D6A24C] [&>option]:bg-[#0C1512] [&>option]:text-white'
                : 'border-[#E2DAD0] bg-[#F4F0E8] text-[#121A17] focus:border-[#BE5224] focus:bg-white'
            )}
          >
            {FORMAT_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt === 'All' ? 'All Formats' : opt}
              </option>
            ))}
          </select>
        </div>

        <div className="col-span-1 md:col-span-3 relative">
          <label htmlFor={`finder-region-${variant}`} className="sr-only">
            Destination region
          </label>
          <MapPin
            className={cn(
              'h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none',
              isDock ? 'text-[#D6A24C]' : 'text-[#BE5224]'
            )}
          />
          <select
            id={`finder-region-${variant}`}
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className={cn(
              'w-full min-h-[44px] rounded-md border pl-10 pr-3.5 py-2.5 text-base sm:text-sm focus:outline-none transition-colors',
              isDock
                ? 'bg-white/10 border-white/15 text-white focus:border-[#D6A24C] [&>option]:bg-[#0C1512] [&>option]:text-white'
                : 'border-[#E2DAD0] bg-[#F4F0E8] text-[#121A17] focus:border-[#BE5224] focus:bg-white'
            )}
          >
            {REGION_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt === 'All' ? 'All Regions' : opt}
              </option>
            ))}
          </select>
        </div>

        <div className="min-[380px]:col-span-2 md:col-span-4 relative">
          <label htmlFor={`finder-search-${variant}`} className="sr-only">
            Search pass or destination
          </label>
          <Search
            className={cn(
              'h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none',
              isDock ? 'text-white/60' : 'text-[#525E58]'
            )}
          />
          <input
            id={`finder-search-${variant}`}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. Ladakh, Bhutan, Spiti..."
            className={cn(
              'w-full min-h-[44px] rounded-md border pl-10 pr-3.5 py-2.5 text-base sm:text-sm focus:outline-none transition-colors',
              isDock
                ? 'bg-white/10 border-white/15 text-white placeholder:text-white/60 focus:border-[#D6A24C]'
                : 'border-[#E2DAD0] bg-[#F4F0E8] text-[#121A17] placeholder:text-[#525E58]/70 focus:border-[#BE5224] focus:bg-white'
            )}
          />
        </div>

        <div className="min-[380px]:col-span-2 md:col-span-2">
          <button
            type="submit"
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-md bg-[#BE5224] hover:bg-[#9E421B] text-white px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] shadow-md shadow-[#BE5224]/25 hover:shadow-lg transition-all cursor-pointer whitespace-nowrap"
          >
            Find Trips
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </form>
  );
}
