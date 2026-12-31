'use client';

import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Expedition } from '@/types';
import { ExpeditionCard } from '@/components/molecules/ExpeditionCard';
import { cn } from '@/lib/utils';

interface ExpeditionExplorerProps {
  items: Expedition[];
  initialCategory?: string;
}

const categories = ['All', 'Motorcycle', '4WD / AWD', 'Guided', 'Private', 'Curated'];
const regions = ['All', 'India', 'Nepal', 'Bhutan', 'Tibet', 'Central Asia', 'Southeast Asia'];

export function ExpeditionExplorer({ items, initialCategory = 'All' }: ExpeditionExplorerProps) {
  const [category, setCategory] = useState(initialCategory);
  const [region, setRegion] = useState('All');
  const [query, setQuery] = useState('');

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
      <div className="bg-white border border-[#DDD6C9] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-[#525852] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search destination or expedition (e.g. Ladakh, Bhutan, 4x4)..."
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-[#DDD6C9] bg-[#F8F6F1] focus:outline-none focus:border-[#C85A28]"
            />
          </div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#525852]">
            Showing {filtered.length} of {items.length} Expeditions
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                'px-3.5 py-1.5 text-xs font-medium uppercase tracking-wider border transition-colors cursor-pointer',
                category === cat
                  ? 'bg-[#14241B] text-white border-[#14241B]'
                  : 'bg-[#F8F6F1] text-[#141714] border-[#DDD6C9] hover:border-[#14241B]'
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-[#DDD6C9]/60">
          {regions.map((reg) => (
            <button
              key={reg}
              type="button"
              onClick={() => setRegion(reg)}
              className={cn(
                'px-3 py-1 text-[11px] font-medium uppercase tracking-wider border transition-colors cursor-pointer',
                region === reg
                  ? 'bg-[#C85A28] text-white border-[#C85A28]'
                  : 'bg-white text-[#525852] border-[#DDD6C9] hover:text-[#141714]'
              )}
            >
              {reg}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#DDD6C9] p-12 text-center">
          <p className="font-display text-xl text-[#141714]">No expeditions match those filters.</p>
          <p className="text-sm text-[#525852] mt-2">
            Try clearing your search or contact us for a custom private itinerary.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((exp) => (
            <ExpeditionCard key={exp.id} expedition={exp} />
          ))}
        </div>
      )}
    </div>
  );
}
