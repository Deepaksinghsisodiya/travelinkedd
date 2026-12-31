'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Compass, MapPin, Search } from 'lucide-react';
import { Expedition } from '@/types';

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

export function QuickExpeditionFinder({ expeditions }: { expeditions: Expedition[] }) {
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

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-[#E8E2D9] rounded-2xl p-4 sm:p-5 shadow-[0_18px_44px_-22px_rgba(14,28,23,0.18)] space-y-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D45526]">
          <Compass className="h-3.5 w-3.5" />
          Quick Expedition Finder
        </span>
        <span className="rounded-full bg-[#FAF8F4] border border-[#E8E2D9] px-3 py-1 text-[11px] font-semibold text-[#0E1C17]">
          {matchCount} {matchCount === 1 ? 'Expedition' : 'Expeditions'} Available
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-3 relative">
          <label htmlFor="finder-format" className="sr-only">
            Expedition format
          </label>
          <select
            id="finder-format"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-[#E8E2D9] bg-[#FAF8F4] px-3.5 py-2.5 text-base sm:text-sm text-[#121A17] focus:outline-none focus:border-[#D45526] focus:bg-white transition-colors"
          >
            {FORMAT_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt === 'All' ? 'All Formats' : opt}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-3 relative">
          <label htmlFor="finder-region" className="sr-only">
            Destination region
          </label>
          <MapPin className="h-4 w-4 text-[#D45526] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            id="finder-region"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-[#E8E2D9] bg-[#FAF8F4] pl-10 pr-3.5 py-2.5 text-base sm:text-sm text-[#121A17] focus:outline-none focus:border-[#D45526] focus:bg-white transition-colors"
          >
            {REGION_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt === 'All' ? 'All Regions' : opt}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-4 relative">
          <label htmlFor="finder-search" className="sr-only">
            Search pass or destination
          </label>
          <Search className="h-4 w-4 text-[#525E58] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="finder-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. Ladakh, Bhutan, Spiti..."
            className="w-full min-h-[44px] rounded-xl border border-[#E8E2D9] bg-[#FAF8F4] pl-10 pr-3.5 py-2.5 text-base sm:text-sm text-[#121A17] placeholder:text-[#525E58]/70 focus:outline-none focus:border-[#D45526] focus:bg-white transition-colors"
          />
        </div>

        <div className="lg:col-span-2">
          <button
            type="submit"
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#D45526] hover:bg-[#B84319] text-white px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] shadow-md shadow-[#D45526]/20 hover:shadow-lg transition-all cursor-pointer whitespace-nowrap"
          >
            Find Trips
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </form>
  );
}
