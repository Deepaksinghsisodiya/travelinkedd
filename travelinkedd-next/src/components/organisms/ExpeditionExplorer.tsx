'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { RotateCcw, Search } from 'lucide-react';
import { Expedition } from '@/types';
import { ExpeditionCard } from '@/components/molecules/ExpeditionCard';
import { cn } from '@/lib/utils';

interface ExpeditionExplorerProps {
  items: Expedition[];
  initialCategory?: string;
  availableCategories?: string[];
}

const defaultCategories = ['All', 'Motorcycle', '4WD / AWD', 'Guided', 'Private', 'Curated'];
const regions = ['All', 'India', 'Nepal', 'Bhutan', 'Tibet', 'Central Asia', 'Southeast Asia'];

function ExplorerQuerySync({
  categories,
  onSync,
}: {
  categories: string[];
  onSync: (next: { category?: string; region?: string; q?: string }) => void;
}) {
  const searchParams = useSearchParams();

  useEffect(() => {
    const paramCat = searchParams.get('category');
    const paramReg = searchParams.get('region');
    const paramQ = searchParams.get('q');

    const update: { category?: string; region?: string; q?: string } = {};
    if (paramCat && categories.includes(paramCat)) update.category = paramCat;
    if (paramReg && regions.includes(paramReg)) update.region = paramReg;
    if (paramQ !== null && paramQ.trim()) update.q = paramQ;

    if (Object.keys(update).length > 0) {
      onSync(update);
    }
  }, [searchParams, categories, onSync]);

  return null;
}

export function ExpeditionExplorer({
  items,
  initialCategory = 'All',
  availableCategories,
}: ExpeditionExplorerProps) {
  const [category, setCategory] = useState(initialCategory);
  const categories = useMemo(
    () => (availableCategories && availableCategories.length > 0 ? availableCategories : defaultCategories),
    [availableCategories]
  );
  const [region, setRegion] = useState('All');
  const [query, setQuery] = useState('');

  const handleQuerySync = React.useCallback(
    (next: { category?: string; region?: string; q?: string }) => {
      if (next.category) setCategory(next.category);
      if (next.region) setRegion(next.region);
      if (next.q !== undefined) setQuery(next.q);
    },
    []
  );

  const filtered = useMemo(() => {
    return items.filter((e) => {
      const matchCat = category === 'All' || e.categories.includes(category as Expedition['category']) || e.category === category;
      const matchReg = region === 'All' || e.region === region;
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        e.title.toLowerCase().includes(q) ||
        e.destination.toLowerCase().includes(q) ||
        e.country.toLowerCase().includes(q);
      return matchCat && matchReg && matchQuery;
    });
  }, [items, category, region, query]);

  return (
    <div className="space-y-8">
      <Suspense fallback={null}>
        <ExplorerQuerySync categories={categories} onSync={handleQuerySync} />
      </Suspense>
      <div className="bg-white border border-[#E2DAD0] rounded-2xl overflow-hidden shadow-[0_12px_30px_-16px_rgba(14,28,23,0.12)]">
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-gradient-to-r from-[#BE5224] via-[#D6A24C] to-[#174233]"
        />
        <div className="p-4 sm:p-6 space-y-4 sm:space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="h-4 w-4 text-[#525E58] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search destination or expedition (e.g. Ladakh, Bhutan, 4x4)..."
                className="w-full min-h-[44px] pl-11 pr-4 py-2.5 text-base sm:text-sm rounded-full border border-[#E2DAD0] bg-[#F4F0E8] text-[#121A17] placeholder:text-[#525E58]/70 focus:outline-none focus:border-[#BE5224] focus:bg-white transition-colors"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#525E58]">
                Showing <span className="text-[#121A17]">{filtered.length}</span> of {items.length} Expeditions
              </p>
              {(category !== 'All' || region !== 'All' || query.trim() !== '') && (
                <button
                  type="button"
                  onClick={() => {
                    setCategory('All');
                    setRegion('All');
                    setQuery('');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#BE5224]/10 hover:bg-[#BE5224] text-[#BE5224] hover:text-white px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset Filters
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#525E58] shrink-0 sm:w-14">
              Format
            </span>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar sm:flex-wrap min-w-0">
              {categories.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={cn(
                      'relative shrink-0 min-h-[38px] px-4 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-wider border transition-colors cursor-pointer',
                      active
                        ? 'text-white border-[#0C1512]'
                        : 'bg-[#F4F0E8] text-[#121A17] border-[#E2DAD0] hover:border-[#0C1512]/40'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="exp-cat-pill"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#0C1512] -z-0"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 pt-3 border-t border-[#E2DAD0]/80">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#525E58] shrink-0 sm:w-14">
              Region
            </span>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar sm:flex-wrap min-w-0">
              {regions.map((reg) => {
                const active = region === reg;
                return (
                  <button
                    key={reg}
                    type="button"
                    onClick={() => setRegion(reg)}
                    className={cn(
                      'relative shrink-0 min-h-[36px] px-3.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider border transition-colors cursor-pointer',
                      active
                        ? 'text-white border-[#BE5224]'
                        : 'bg-white text-[#525E58] border-[#E2DAD0] hover:text-[#121A17] hover:border-[#BE5224]/50'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="exp-reg-pill"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#BE5224] -z-0"
                      />
                    )}
                    <span className="relative z-10">{reg}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E2DAD0] rounded-2xl p-10 sm:p-12 text-center shadow-xs space-y-4">
          <p className="font-display text-2xl font-semibold text-[#121A17]">No expeditions match those filters.</p>
          <p className="text-sm text-[#525E58]">
            Try clearing your search or contact us for a custom private itinerary.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setRegion('All');
              setQuery('');
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0C1512] hover:bg-[#BE5224] text-white px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-7">
          {filtered.map((exp, idx) => (
            <motion.div
              key={exp.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.3), ease: [0.22, 1, 0.36, 1] }}
            >
              <ExpeditionCard expedition={exp} className="h-full" />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
