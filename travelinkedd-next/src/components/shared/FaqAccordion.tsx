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
                  'relative shrink-0 px-4 py-2 rounded-full text-[11px] font-semibold uppercase tracking-[0.12em] border transition-colors cursor-pointer min-h-[38px]',
                  active
                    ? 'text-white border-[#0C1512]'
                    : 'bg-white text-[#121A17] border-[#E2DAD0] hover:border-[#BE5224]'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="faq-cat-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#0C1512]"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="bg-white border border-[#E2DAD0] rounded-2xl overflow-hidden shadow-[0_12px_30px_-16px_rgba(14,28,23,0.14)]">
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-gradient-to-r from-[#BE5224] via-[#D6A24C] to-[#174233]"
        />
        <div className="divide-y divide-[#E2DAD0]">
          {filtered.map((faq, idx) => {
            const isOpen = openId === faq.id;
            return (
              <div key={faq.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  aria-expanded={isOpen}
                  className={cn(
                    'w-full px-4 sm:px-6 py-4 sm:py-5 flex items-start sm:items-center justify-between gap-3 sm:gap-4 text-left transition-colors cursor-pointer',
                    isOpen ? 'bg-[#FAF7F1]' : 'hover:bg-[#FAF7F1]/70'
                  )}
                >
                  <div className="flex items-start gap-3 sm:gap-4 min-w-0">
                    <span
                      className={cn(
                        'h-8 w-8 rounded-full border text-[11px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5 transition-colors',
                        isOpen
                          ? 'bg-[#BE5224] text-white border-[#BE5224]'
                          : 'bg-[#F4F0E8] text-[#BE5224] border-[#E2DAD0]'
                      )}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="space-y-1 min-w-0">
                      <span className="inline-block text-[10px] font-semibold tracking-[0.16em] uppercase text-[#BE5224]">
                        {faq.category}
                      </span>
                      <h2 className="font-display text-base sm:text-lg font-semibold text-[#121A17] leading-snug break-words">
                        {faq.question}
                      </h2>
                    </div>
                  </div>
                  <span
                    className={cn(
                      'h-8 w-8 rounded-full border flex items-center justify-center shrink-0 mt-0.5 sm:mt-0 transition-colors',
                      isOpen
                        ? 'bg-[#0C1512] border-[#0C1512] text-white'
                        : 'bg-[#FAF7F1] border-[#E2DAD0] text-[#525E58]'
                    )}
                  >
                    <ChevronDown
                      className={cn(
                        'h-4 w-4 transition-transform duration-300',
                        isOpen && 'rotate-180'
                      )}
                    />
                  </span>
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
                      <div className="px-4 sm:px-6 pb-5 pt-1 bg-[#FAF7F1]">
                        <p className="border-l-2 border-[#BE5224]/70 pl-4 ml-1 sm:ml-11 text-sm text-[#525E58] leading-relaxed">
                          {faq.answer}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
