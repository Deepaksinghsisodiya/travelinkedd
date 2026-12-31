'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { toast } from 'sonner';
import { ArrowRight, Check, GitCompareArrows, Trash2, X } from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { isDynamicMediaUrl } from '@/lib/utils';
import type { Expedition } from '@/types';

interface CompareContextValue {
  items: Expedition[];
  isSelected: (slug: string) => boolean;
  toggle: (expedition: Expedition) => void;
  remove: (slug: string) => void;
  clear: () => void;
  open: boolean;
  setOpen: (open: boolean) => void;
}

const CompareContext = createContext<CompareContextValue | null>(null);

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) {
    throw new Error('useCompare must be used inside CompareProvider');
  }
  return ctx;
}

const MAX_COMPARE = 3;

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Expedition[]>([]);
  const [open, setOpen] = useState(false);

  const isSelected = useCallback(
    (slug: string) => items.some((e) => e.slug === slug),
    [items]
  );

  const toggle = useCallback((expedition: Expedition) => {
    setItems((prev) => {
      if (prev.some((e) => e.slug === expedition.slug)) {
        return prev.filter((e) => e.slug !== expedition.slug);
      }
      if (prev.length >= MAX_COMPARE) {
        toast.info('You can compare up to 3 expeditions at a time.');
        return prev;
      }
      toast.success(`Added "${expedition.title}" to compare.`);
      return [...prev, expedition];
    });
  }, []);

  const remove = useCallback((slug: string) => {
    setItems((prev) => {
      const next = prev.filter((e) => e.slug !== slug);
      if (next.length < 2) setOpen(false);
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    setItems([]);
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const compareRows: { label: string; render: (e: Expedition) => string }[] = [
    { label: 'Country / Region', render: (e) => `${e.country} (${e.region})` },
    { label: 'Format', render: (e) => e.category },
    { label: 'Duration', render: (e) => e.duration },
    { label: 'Distance', render: (e) => e.distance || 'On Route Plan' },
    { label: 'Difficulty', render: (e) => e.difficulty },
    { label: 'Max Altitude', render: (e) => e.maxAltitude || 'Regional Pass Profile' },
    { label: 'Terrain', render: (e) => e.terrain },
    { label: 'Departures', render: (e) => e.departureDates.join(' • ') || 'On Request' },
    { label: 'Pricing', render: (e) => e.priceNote },
  ];

  return (
    <CompareContext.Provider
      value={{ items, isSelected, toggle, remove, clear, open, setOpen }}
    >
      {children}

      {/* Floating Compare Tray */}
      <AnimatePresence>
        {items.length > 0 && !open && (
          <motion.div
            data-no-print="true"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.5rem)] max-w-2xl bg-[#0C1512]/95 backdrop-blur-md text-white border border-white/18 rounded-lg p-3 sm:p-3.5 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.65)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex -space-x-2 shrink-0">
                  {items.map((exp) => (
                    <div
                      key={exp.slug}
                      className="relative w-9 h-9 rounded-md overflow-hidden border-2 border-[#0C1512] bg-[#08100D]"
                    >
                      <Image
                        src={exp.heroImage}
                        alt={exp.title}
                        fill
                        unoptimized={isDynamicMediaUrl(exp.heroImage)}
                        sizes="36px"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D6A24C] flex items-center gap-1.5">
                    <GitCompareArrows className="h-3.5 w-3.5 shrink-0" />
                    Compare ({items.length}/{MAX_COMPARE})
                  </p>
                  <p className="text-[11px] text-white/70 truncate">
                    {items.length < 2
                      ? 'Pick 1 more expedition to compare'
                      : 'Ready for side-by-side view'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 ml-auto">
                <button
                  type="button"
                  onClick={clear}
                  className="h-9 px-3 rounded-md border border-white/18 text-[11px] font-medium text-white/75 hover:text-white hover:border-white/35 transition-colors cursor-pointer inline-flex items-center gap-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Clear</span>
                </button>
                <button
                  type="button"
                  disabled={items.length < 2}
                  onClick={() => setOpen(true)}
                  className="h-9 px-4 rounded-md bg-[#BE5224] hover:bg-[#9E421B] disabled:opacity-45 disabled:pointer-events-none text-white text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  Compare Now
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Side-by-Side Comparison Modal */}
      <AnimatePresence>
        {open && (
          <motion.div
            data-no-print="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[65] bg-[#08100D]/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl max-h-[90vh] bg-[#F4F0E8] text-[#121A17] rounded-lg border border-[#E2DAD0] shadow-2xl flex flex-col overflow-hidden"
            >
              <div className="px-5 py-4 bg-[#0C1512] text-white flex items-center justify-between gap-4 shrink-0">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D6A24C]">
                    Side-by-Side Comparison
                  </p>
                  <h2 className="font-display text-lg sm:text-xl font-semibold">
                    Compare Expeditions ({items.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close comparison"
                  className="h-9 w-9 rounded-full border border-white/20 hover:bg-[#BE5224] hover:border-[#BE5224] text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              <div className="overflow-auto flex-1 p-4 sm:p-6">
                <table className="w-full min-w-[600px] border-collapse text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[#E2DAD0]">
                      <th className="w-36 sm:w-44 py-3 pr-4 align-bottom text-[10px] font-semibold uppercase tracking-[0.16em] text-[#525E58]">
                        Specification
                      </th>
                      {items.map((exp) => (
                        <th key={exp.slug} className="px-3 pb-4 align-top">
                          <div className="relative aspect-[16/10] rounded-lg overflow-hidden bg-[#0C1512] mb-3">
                            <Image
                              src={exp.heroImage}
                              alt={exp.title}
                              fill
                              unoptimized={isDynamicMediaUrl(exp.heroImage)}
                              sizes="260px"
                              className="object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => remove(exp.slug)}
                              aria-label={`Remove ${exp.title}`}
                              className="absolute top-2 right-2 h-7 w-7 rounded-full bg-[#08100D]/80 text-white hover:bg-[#BE5224] flex items-center justify-center cursor-pointer transition-colors"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <p className="font-display text-sm sm:text-base font-semibold text-[#121A17] leading-snug">
                            {exp.title}
                          </p>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2DAD0]">
                    {compareRows.map((row) => (
                      <tr key={row.label} className="bg-white/60">
                        <td className="py-3 pr-4 font-semibold text-[11px] uppercase tracking-wider text-[#525E58] align-top">
                          {row.label}
                        </td>
                        {items.map((exp) => (
                          <td key={`${row.label}-${exp.slug}`} className="px-3 py-3 text-[#121A17] align-top leading-snug">
                            {row.render(exp)}
                          </td>
                        ))}
                      </tr>
                    ))}
                    <tr className="bg-white/60">
                      <td className="py-3 pr-4 font-semibold text-[11px] uppercase tracking-wider text-[#525E58] align-top">
                        Key Highlights
                      </td>
                      {items.map((exp) => (
                        <td key={`hl-${exp.slug}`} className="px-3 py-3 align-top">
                          <ul className="space-y-1.5 text-xs text-[#121A17]/90">
                            {exp.highlights.slice(0, 3).map((h) => (
                              <li key={h} className="flex items-start gap-1.5">
                                <Check className="h-3.5 w-3.5 text-[#BE5224] shrink-0 mt-0.5" />
                                <span>{h}</span>
                              </li>
                            ))}
                          </ul>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-4 pr-4" />
                      {items.map((exp) => (
                        <td key={`cta-${exp.slug}`} className="px-3 py-4 align-top">
                          <div className="flex flex-col gap-2">
                            <Button
                              href={`/booking/${exp.slug}`}
                              variant="primary"
                              size="sm"
                              onClick={() => setOpen(false)}
                              className="w-full"
                            >
                              Reserve Spot
                            </Button>
                            <Button
                              href={`/expeditions/${exp.slug}`}
                              variant="outline"
                              size="sm"
                              onClick={() => setOpen(false)}
                              className="w-full"
                            >
                              View Itinerary
                            </Button>
                          </div>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </CompareContext.Provider>
  );
}
