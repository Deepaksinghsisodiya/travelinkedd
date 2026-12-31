'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, Expand } from 'lucide-react';
import { isDynamicMediaUrl } from '@/lib/utils';

export interface LightboxPhoto {
  src: string;
  caption: string;
}

export function GalleryLightboxGrid({
  photos,
  aspectClass = 'aspect-[4/3]',
  columnsClass = 'grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3',
}: {
  photos: LightboxPhoto[];
  aspectClass?: string;
  columnsClass?: string;
}) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const activePhoto =
    lightboxIdx !== null && photos.length > 0 ? photos[lightboxIdx % photos.length] : null;

  useEffect(() => {
    if (lightboxIdx === null || photos.length === 0) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? 0 : (prev - 1 + photos.length) % photos.length
        );
      }
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) => (prev === null ? 0 : (prev + 1) % photos.length));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxIdx, photos.length]);

  return (
    <>
      <div className={`grid ${columnsClass} gap-4 sm:gap-5`}>
        {photos.map((photo, idx) => (
          <motion.figure
            key={`${photo.src}-${idx}`}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, delay: Math.min((idx % 3) * 0.06, 0.18), ease: [0.22, 1, 0.36, 1] }}
            className="bg-white border border-[#E2DAD0] hover:border-[#BE5224]/45 rounded-2xl overflow-hidden group shadow-[0_8px_24px_-14px_rgba(14,28,23,0.12)] hover:shadow-[0_22px_42px_-16px_rgba(12,21,18,0.26)] hover:-translate-y-1 transition-all duration-300"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(idx)}
              className={`relative block w-full ${aspectClass} overflow-hidden bg-[#0C1512] cursor-pointer text-left`}
            >
              <Image
                src={photo.src}
                alt={photo.caption}
                fill
                unoptimized={isDynamicMediaUrl(photo.src)}
                sizes="(max-width: 480px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-108"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08100D]/65 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
              <span className="sr-only">Open {photo.caption}</span>
              <span className="absolute top-3 right-3 h-8 px-2.5 rounded-full bg-[#08100D]/75 backdrop-blur-md border border-white/25 text-white inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                <Expand className="h-3 w-3 text-[#D6A24C]" />
                Inspect
              </span>
            </button>
            <figcaption className="px-4 py-3 text-xs font-semibold tracking-[0.06em] text-[#121A17] break-words leading-snug">
              {photo.caption}
            </figcaption>
          </motion.figure>
        ))}
      </div>

      <AnimatePresence>
        {activePhoto && lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 bg-[#08100D]/95 backdrop-blur-md flex flex-col items-center justify-center p-3 sm:p-8"
            onClick={() => setLightboxIdx(null)}
          >
            <div className="w-full max-w-5xl flex items-center justify-between text-white mb-3.5 gap-3">
              <p className="text-xs sm:text-sm font-medium text-white/90 break-words leading-snug">
                <span className="text-[#D6A24C] font-mono mr-2">
                  {String((lightboxIdx % photos.length) + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
                </span>
                {activePhoto.caption}
              </p>
              <button
                type="button"
                aria-label="Close lightbox"
                onClick={() => setLightboxIdx(null)}
                className="h-10 w-10 flex items-center justify-center rounded-full border border-white/20 text-white hover:bg-[#BE5224] hover:border-[#BE5224] transition-colors cursor-pointer shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
              className="relative max-w-5xl w-full max-h-[78vh] aspect-[4/3] bg-black rounded-2xl overflow-hidden border border-white/10 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activePhoto.src}
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -18 }}
                  transition={{ duration: 0.24 }}
                  className="absolute inset-0"
                >
                  <Image
                    src={activePhoto.src}
                    alt={activePhoto.caption || 'Expedition gallery preview'}
                    fill
                    unoptimized={isDynamicMediaUrl(activePhoto.src)}
                    sizes="(max-width: 1024px) 100vw, 1024px"
                    className="object-contain"
                  />
                </motion.div>
              </AnimatePresence>

              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() =>
                      setLightboxIdx((prev) =>
                        prev === null ? 0 : (prev - 1 + photos.length) % photos.length
                      )
                    }
                    className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 h-9 w-9 sm:h-11 sm:w-11 flex items-center justify-center rounded-full bg-[#08100D]/80 border border-white/20 text-white hover:bg-[#BE5224] hover:border-[#BE5224] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() =>
                      setLightboxIdx((prev) => (prev === null ? 0 : (prev + 1) % photos.length))
                    }
                    className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 h-9 w-9 sm:h-11 sm:w-11 flex items-center justify-center rounded-full bg-[#08100D]/80 border border-white/20 text-white hover:bg-[#BE5224] hover:border-[#BE5224] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
                  </button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
