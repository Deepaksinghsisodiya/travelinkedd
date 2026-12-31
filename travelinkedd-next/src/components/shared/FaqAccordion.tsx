'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FaqEntry {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export function FaqAccordion({
  faqs,
  hideCategoryTabs = false,
}: {
  faqs: FaqEntry[];
  hideCategoryTabs?: boolean;
}) {
  const categories = useMemo(
    () => ['All', ...Array.from(new Set(faqs.map((f) => f.category).filter(Boolean)))],
    [faqs]
  );
  const [activeCategory, setActiveCategory] = useState('All');
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  const filtered = useMemo(
    () =>
      hideCategoryTabs || activeCategory === 'All'
        ? faqs
        : faqs.filter((f) => f.category === activeCategory),
    [faqs, activeCategory, hideCategoryTabs]
  );

  return (
    <div className="space-y-5 sm:space-y-6">
      {!hideCategoryTabs && categories.length > 2 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar sm:flex-wrap max-w-full">
          {categories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  const nextFirst = cat === 'All' ? faqs[0]?.id : faqs.find((f) => f.category === cat)?.id;
                  setOpenId(nextFirst ?? null);
                }}
                className={cn(
                  'shrink-0 px-4 py-2 rounded-full text-[11px] font-semibold uppercase tracking-[0.12em] border transition-colors cursor-pointer min-h-[38px]',
                  active
                    ? 'bg-[#0E1C17] text-white border-[#0E1C17]'
                    : 'bg-white text-[#121A17] border-[#E8E2D9] hover:border-[#D45526]'
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      <div className="bg-white border border-[#E8E2D9] rounded-2xl divide-y divide-[#E8E2D9] overflow-hidden shadow-[0_8px_24px_-14px_rgba(14,28,23,0.1)]">
        {filtered.map((faq) => {
          const isOpen = openId === faq.id;
          return (
            <div key={faq.id}>
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : faq.id)}
                aria-expanded={isOpen}
                className="w-full px-4 sm:px-6 py-4 sm:py-5 flex items-start sm:items-center justify-between gap-4 text-left hover:bg-[#FAF8F4] transition-colors cursor-pointer"
              >
                <div className="space-y-1 min-w-0">
                  <span className="inline-block text-[10px] font-semibold tracking-[0.16em] uppercase text-[#D45526]">
                    {faq.category}
                  </span>
                  <h2 className="font-display text-base sm:text-lg font-semibold text-[#121A17] leading-snug">
                    {faq.question}
                  </h2>
                </div>
                <ChevronDown
                  className={cn(
                    'h-5 w-5 text-[#525E58] shrink-0 mt-1 sm:mt-0 transition-transform duration-300',
                    isOpen && 'rotate-180 text-[#D45526]'
                  )}
                />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="px-4 sm:px-6 pb-5 pt-1 text-sm text-[#525E58] leading-relaxed bg-[#FAF8F4]/60">
                      {faq.answer}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
