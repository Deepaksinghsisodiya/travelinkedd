'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

const deckSlides = [
  { src: '/images/gallery/deck-2.jpg', title: 'Travelinkedd Expeditions — Slide 1' },
  { src: '/images/gallery/deck-3.jpg', title: 'Travelinkedd Expeditions — Slide 2' },
  { src: '/images/gallery/deck-4.jpg', title: 'Travelinkedd Expeditions — Slide 3' },
  { src: '/images/gallery/deck-5.jpg', title: 'Travelinkedd Expeditions — Slide 4' },
  { src: '/images/gallery/deck-6.jpg', title: 'Travelinkedd Expeditions — Slide 5' },
  { src: '/images/gallery/deck-7.jpg', title: 'Travelinkedd Expeditions — Slide 6' },
  { src: '/images/gallery/deck-8.jpg', title: 'Travelinkedd Expeditions — Slide 7' },
  { src: '/images/gallery/deck-9.jpg', title: 'Travelinkedd Expeditions — Slide 8' },
  { src: '/images/gallery/deck-10.jpg', title: 'Travelinkedd Expeditions — Slide 9' },
];

export function GlimpseDeckModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const slide = deckSlides[idx] || deckSlides[0];

  const prev = () => setIdx((i) => (i - 1 + deckSlides.length) % deckSlides.length);
  const next = () => setIdx((i) => (i + 1) % deckSlides.length);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.28 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#111315] border border-white/15 rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 text-white">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#E5A13B]">
                  Our Expeditions Presentation ({idx + 1} / {deckSlides.length})
                </p>
                <h3 className="font-display text-base font-medium mt-0.5">{slide.title}</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close presentation"
                className="p-2 rounded-full text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative aspect-[16/9] bg-black">
              <Image
                src={slide.src}
                alt={slide.title}
                fill
                sizes="(max-width: 1024px) 100vw, 900px"
                className="object-contain"
              />
              <button
                type="button"
                onClick={prev}
                aria-label="Previous slide"
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/65 hover:bg-[#D47422] text-white p-2.5 transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next slide"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/65 hover:bg-[#D47422] text-white p-2.5 transition-colors cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <div className="px-6 py-4 flex items-center justify-center gap-1.5 border-t border-white/10">
              {deckSlides.map((s, i) => (
                <button
                  key={s.src}
                  type="button"
                  onClick={() => setIdx(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    i === idx ? 'w-6 bg-[#D47422]' : 'w-2 bg-white/30 hover:bg-white/60'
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
