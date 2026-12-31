'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { toast } from 'sonner';
import { ArrowRight, Check, GitCompareArrows, Trash2, X } from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { cn, isDynamicMediaUrl } from '@/lib/utils';
import type { Expedition } from '@/types';

const EXPEDITION_LIST_ROUTES = new Set([
  '/expeditions',
  '/expeditions/motorcycle',
  '/expeditions/4wd',
  '/expeditions/private',
]);

interface CompareContextValue {
  enabled: boolean;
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

export function CompareProvider({
  children,
  enabled = true,
}: {
  children: React.ReactNode;
  enabled?: boolean;
}) {
  const pathname = usePathname();
  const [items, setItems] = useState<Expedition[]>([]);
  const [open, setOpen] = useState(false);

  const hasMobileBottomBar =
    Boolean(pathname?.startsWith('/expeditions/')) &&
    !EXPEDITION_LIST_ROUTES.has(pathname || '');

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
      value={{ enabled, items, isSelected, toggle, remove, clear, open, setOpen }}
    >
      {children}

      {/* Floating Compare Tray */}
      <AnimatePresence>
        {enabled && items.length > 0 && !open && (
          <motion.div
            data-no-print="true"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className={cn(
              'fixed z-40 left-3 right-[4.5rem] sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:w-auto sm:min-w-[420px] sm:max-w-xl bg-[#0C1512]/95 backdrop-blur-md text-white border border-white/18 rounded-lg px-3 py-2 sm:px-4 sm:py-2.5 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.65)]',
              hasMobileBottomBar
                ? 'bottom-[calc(4.75rem+env(safe-area-inset-bottom))] lg:bottom-6'
                : 'bottom-[calc(1rem+env(safe-area-inset-bottom))] sm:bottom-6'
            )}
          >
            <div className="flex items-center justify-between gap-2 sm:gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <div className="hidden min-[380px]:flex -space-x-2 shrink-0">
                  {items.map((exp) => (
                    <div
                      key={exp.slug}
                      className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-md overflow-hidden border-2 border-[#0C1512] bg-[#08100D]"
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
                  <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.12em] text-[#D6A24C] flex items-center gap-1 whitespace-nowrap">
                    <GitCompareArrows className="h-3.5 w-3.5 shrink-0" />
                    <span className="break-words leading-snug">
                      Compare ({items.length}/{MAX_COMPARE})
                    </span>
                  </p>
                  <p className="text-[10px] sm:text-[11px] text-white/70 break-words leading-snug">
                    {items.length < 2
                      ? 'Pick 1 more trip'
                      : 'Side-by-side ready'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  type="button"
                  onClick={clear}
                  aria-label="Clear comparison"
                  className="min-h-[36px] min-w-[36px] px-2 sm:px-3 rounded-md border border-white/18 text-[11px] font-medium text-white/75 hover:text-white hover:border-white/35 transition-colors cursor-pointer inline-flex items-center justify-center gap-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Clear</span>
                </button>
                <button
                  type="button"
                  disabled={items.length < 2}
                  onClick={() => setOpen(true)}
                  className="min-h-[36px] px-3 sm:px-4 rounded-md bg-[#BE5224] hover:bg-[#9E421B] disabled:opacity-45 disabled:pointer-events-none text-white text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <span>Compare</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Side-by-Side Comparison Modal */}
      <AnimatePresence>
        {enabled && open && (
          <motion.div
            data-no-print="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[65] bg-[#08100D]/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-6 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl max-h-[92svh] sm:max-h-[90vh] bg-[#F4F0E8] text-[#121A17] rounded-lg border border-[#E2DAD0] shadow-2xl flex flex-col overflow-hidden pb-[env(safe-area-inset-bottom)]"
            >
              <div className="px-4 py-3.5 sm:px-5 sm:py-4 bg-[#0C1512] text-white flex items-center justify-between gap-3 shrink-0">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D6A24C]">
                    Side-by-Side Comparison
                  </p>
                  <h2 className="font-display text-base sm:text-xl font-semibold break-words leading-snug">
                    Compare Expeditions ({items.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close comparison"
                  className="min-h-[40px] min-w-[40px] rounded-full border border-white/20 hover:bg-[#BE5224] hover:border-[#BE5224] text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              {/* Mobile-Native Stacked Comparison View */}
              <div className="md:hidden flex-1 overflow-y-auto p-3.5 space-y-4">
                <div
                  className={cn(
                    'grid gap-2.5',
                    items.length === 2 ? 'grid-cols-2' : 'grid-cols-1'
                  )}
                >
                  {items.map((exp) => (
                    <div
                      key={`mob-card-${exp.slug}`}
                      className="bg-white border border-[#E2DAD0] rounded-lg overflow-hidden flex flex-col"
                    >
                      <div className="relative aspect-[16/10] bg-[#0C1512]">
                        <Image
                          src={exp.heroImage}
                          alt={exp.title}
                          fill
                          unoptimized={isDynamicMediaUrl(exp.heroImage)}
                          sizes="(max-width: 768px) 50vw, 240px"
                          className="object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => remove(exp.slug)}
                          aria-label={`Remove ${exp.title}`}
                          className="absolute top-1.5 right-1.5 h-8 w-8 rounded-full bg-[#08100D]/80 text-white hover:bg-[#BE5224] flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="p-2.5 flex-1 flex flex-col justify-between gap-2">
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#BE5224]">
                            {exp.country}
                          </p>
                          <p className="font-display text-xs font-semibold text-[#121A17] leading-snug mt-0.5 break-words">
                            {exp.title}
                          </p>
                        </div>
                        <div className="grid grid-cols-1 gap-1.5">
                          <Button
                            href={`/expeditions/${exp.slug}`}
                            variant="outline"
                            size="sm"
                            onClick={() => setOpen(false)}
                            className="w-full min-h-[36px] py-1.5 px-2.5 text-[10px]"
                          >
                            View
                          </Button>
                          <Button
                            href={`/booking/${exp.slug}`}
                            variant="primary"
                            size="sm"
                            onClick={() => setOpen(false)}
                            className="w-full min-h-[36px] py-1.5 px-2.5 text-[10px]"
                          >
                            Book
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-2.5">
                  {compareRows.map((row) => (
                    <div
                      key={`mob-row-${row.label}`}
                      className="bg-white border border-[#E2DAD0] rounded-lg p-3 space-y-2"
                    >
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#525E58] pb-1.5 border-b border-[#E2DAD0]/70">
                        {row.label}
                      </p>
                      <div
                        className={cn(
                          'grid gap-2.5',
                          items.length === 2 ? 'grid-cols-2' : 'grid-cols-1'
                        )}
                      >
                        {items.map((exp) => (
                          <div key={`mob-${row.label}-${exp.slug}`} className="min-w-0">
                            <p className="text-[10px] font-semibold text-[#BE5224] break-words leading-snug">
                              {exp.title}
                            </p>
                            <p className="text-xs text-[#121A17] leading-snug mt-0.5 break-words">
                              {row.render(exp)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}

                  <div className="bg-white border border-[#E2DAD0] rounded-lg p-3 space-y-2">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#525E58] pb-1.5 border-b border-[#E2DAD0]/70">
                      Key Highlights
                    </p>
                    <div className="space-y-3">
                      {items.map((exp) => (
                        <div key={`mob-hl-${exp.slug}`} className="space-y-1">
                          <p className="text-[11px] font-semibold text-[#BE5224]">{exp.title}</p>
                          <ul className="space-y-1 text-xs text-[#121A17]/90">
                            {exp.highlights.slice(0, 3).map((h) => (
                              <li key={h} className="flex items-start gap-1.5">
                                <Check className="h-3.5 w-3.5 text-[#BE5224] shrink-0 mt-0.5" />
                                <span>{h}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Tablet & Desktop Table View */}
              <div className="hidden md:block flex-1 overflow-auto p-6">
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
