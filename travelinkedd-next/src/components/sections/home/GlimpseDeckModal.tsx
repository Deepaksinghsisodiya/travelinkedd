'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

import { DEFAULT_GLIMPSE_DECK_SLIDES, type DeckSlideItemData } from '@/lib/site-defaults';
import { isDynamicMediaUrl } from '@/lib/utils';

export function GlimpseDeckModal({
  open,
  onClose,
  slides,
  subtitle = 'Our Expeditions Presentation',
}: {
  open: boolean;
  onClose: () => void;
  slides?: DeckSlideItemData[];
  subtitle?: string;
}) {
  const [idx, setIdx] = useState(0);
  const deckSlides = slides && slides.length > 0 ? slides : DEFAULT_GLIMPSE_DECK_SLIDES;
  const slide = deckSlides[idx % deckSlides.length] || deckSlides[0];

  const prev = () => setIdx((i) => (i - 1 + deckSlides.length) % deckSlides.length);
  const next = () => setIdx((i) => (i + 1) % deckSlides.length);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') setIdx((i) => (i - 1 + deckSlides.length) % deckSlides.length);
      if (e.key === 'ArrowRight') setIdx((i) => (i + 1) % deckSlides.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, deckSlides.length]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#08100D]/92 backdrop-blur-md flex items-center justify-center p-3 sm:p-8"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#0C1512] border border-white/15 rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4 border-b border-white/10 text-white">
              <div className="min-w-0 pr-3">
                <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#D6A24C] break-words leading-snug">
                  {subtitle} · {String((idx % deckSlides.length) + 1).padStart(2, '0')} / {String(deckSlides.length).padStart(2, '0')}
                </p>
                <h3 className="font-display text-base sm:text-lg font-semibold mt-0.5 break-words leading-snug">{slide.title}</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close presentation"
                className="h-10 w-10 flex items-center justify-center rounded-full border border-white/15 text-white/80 hover:text-white hover:border-[#BE5224] hover:bg-[#BE5224] transition-colors cursor-pointer shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative aspect-[16/9] bg-black overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={slide.src}
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -18 }}
                  transition={{ duration: 0.25 }}
                  className="absolute inset-0"
                >
                  <Image
                    src={slide.src}
                    alt={slide.title}
                    fill
                    unoptimized={isDynamicMediaUrl(slide.src)}
                    sizes="(max-width: 1024px) 100vw, 900px"
                    className="object-contain"
                  />
                </motion.div>
              </AnimatePresence>
              <button
                type="button"
                onClick={prev}
                aria-label="Previous slide"
                className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 h-9 w-9 sm:h-11 sm:w-11 flex items-center justify-center rounded-full bg-[#08100D]/80 border border-white/20 hover:bg-[#BE5224] hover:border-[#BE5224] text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next slide"
                className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 h-9 w-9 sm:h-11 sm:w-11 flex items-center justify-center rounded-full bg-[#08100D]/80 border border-white/20 hover:bg-[#BE5224] hover:border-[#BE5224] text-white transition-colors cursor-pointer"
              >
                <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            </div>

            <div className="px-4 sm:px-6 py-3 sm:py-4 flex flex-wrap items-center justify-center gap-2 border-t border-white/10">
              {deckSlides.map((s, i) => (
                <button
                  key={s.src}
                  type="button"
                  onClick={() => setIdx(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  className={`h-1.5 transition-all duration-300 cursor-pointer rounded-full ${
                    i === idx ? 'w-8 bg-[#BE5224]' : 'w-2 bg-white/30 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
