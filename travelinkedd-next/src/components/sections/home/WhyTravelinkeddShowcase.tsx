'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { cn, isDynamicMediaUrl } from '@/lib/utils';

interface StandardItem {
  title: string;
  desc: string;
  image?: string;
}

const CHAPTER_IMAGES = [
  '/images/expeditions/ladakh.jpg',
  '/images/expeditions/bhutan.jpg',
  '/images/expeditions/spiti-drone.jpg',
  '/images/expeditions/kyrgyzstan.jpg',
];

export function WhyTravelinkeddShowcase({ items }: { items: StandardItem[] }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const chapterRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const safeIdx = items.length > 0 ? activeIdx % items.length : 0;
  const activeItem = items[safeIdx];
  const activeImage = activeItem?.image || CHAPTER_IMAGES[safeIdx % CHAPTER_IMAGES.length];

  useEffect(() => {
    if (typeof window === 'undefined' || window.innerWidth < 1024 || items.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => Math.abs(a.boundingClientRect.top - 260) - Math.abs(b.boundingClientRect.top - 260));
        const idxAttr = visible[0]?.target.getAttribute('data-chapter-idx');
        if (idxAttr !== null && idxAttr !== undefined) {
          setActiveIdx(Number(idxAttr));
        }
      },
      { rootMargin: '-30% 0px -45% 0px', threshold: 0.25 }
    );

    chapterRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [items.length]);

  if (!activeItem) return null;

  return (
    <div className="pt-8 sm:pt-10 border-t border-white/15">
      {/* Mobile & Tablet Compact Photo Stage + Tappable Chapters */}
      <div className="lg:hidden space-y-4">
        <div className="relative aspect-[16/10] sm:aspect-[16/8] max-h-[340px] rounded-2xl overflow-hidden border border-white/15 bg-[#08100D] shadow-xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeImage}
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              <Image
                src={activeImage}
                alt={activeItem.title}
                fill
                unoptimized={isDynamicMediaUrl(activeImage)}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </motion.div>
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-t from-[#08100D]/90 via-[#08100D]/25 to-transparent pointer-events-none" />
          <div className="absolute bottom-4 left-4 right-4 z-10">
            <p className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#D6A24C]">
              {String(safeIdx + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
            </p>
            <p className="font-display text-lg font-semibold text-white mt-0.5 leading-snug">
              {activeItem.title}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {items.map((item, idx) => {
            const isActive = idx === safeIdx;
            return (
              <button
                key={item.title}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={cn(
                  'text-left p-4 rounded-2xl border transition-all cursor-pointer space-y-1.5',
                  isActive
                    ? 'bg-white/10 border-[#D6A24C]/65 text-white'
                    : 'bg-white/[0.03] border-white/12 text-white/80 hover:border-white/30'
                )}
              >
                <span className="font-mono text-xs font-semibold tracking-[0.18em] text-[#D6A24C]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="font-display text-base font-semibold text-white leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs text-white/75 leading-relaxed">{item.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop Sticky Split Storytelling */}
      <div className="hidden lg:grid lg:grid-cols-12 lg:gap-12 items-start">
        <div className="lg:col-span-6 space-y-3">
          {items.map((item, idx) => {
            const isActive = idx === safeIdx;
            return (
              <button
                key={item.title}
                ref={(el) => {
                  chapterRefs.current[idx] = el;
                }}
                data-chapter-idx={idx}
                type="button"
                onClick={() => setActiveIdx(idx)}
                onMouseEnter={() => setActiveIdx(idx)}
                className={cn(
                  'relative w-full text-left pl-6 pr-5 py-6 rounded-2xl transition-all duration-300 cursor-pointer border',
                  isActive
                    ? 'bg-white/[0.07] border-white/18'
                    : 'bg-transparent border-transparent hover:bg-white/[0.03]'
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="why-chapter-bar"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute left-0 top-4 bottom-4 w-1 rounded-full bg-[#BE5224]"
                  />
                )}
                <div className="flex items-baseline gap-4">
                  <span
                    className={cn(
                      'font-mono text-xs font-semibold tracking-[0.2em] shrink-0 transition-colors',
                      isActive ? 'text-[#D6A24C]' : 'text-white/40'
                    )}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="space-y-2">
                    <h3
                      className={cn(
                        'font-display text-2xl font-semibold leading-snug transition-colors',
                        isActive ? 'text-white' : 'text-white/65'
                      )}
                    >
                      {item.title}
                    </h3>
                    <p
                      className={cn(
                        'text-sm leading-relaxed transition-colors',
                        isActive ? 'text-white/84' : 'text-white/50'
                      )}
                    >
                      {item.desc}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-6 lg:sticky lg:top-28">
          <div className="relative aspect-[4/3.2] rounded-2xl overflow-hidden border border-white/15 bg-[#08100D] shadow-2xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeImage}
                initial={{ opacity: 0, scale: 1.06 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0"
              >
                <Image
                  src={activeImage}
                  alt={activeItem.title}
                  fill
                  unoptimized={isDynamicMediaUrl(activeImage)}
                  sizes="48vw"
                  className="object-cover"
                />
              </motion.div>
            </AnimatePresence>
            <div className="absolute inset-0 bg-gradient-to-t from-[#08100D]/90 via-[#08100D]/22 to-transparent pointer-events-none" />
            <div className="absolute bottom-6 left-6 right-6 z-10 flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-semibold tracking-[0.2em] text-[#D6A24C]">
                  {String(safeIdx + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                </p>
                <p className="font-display text-2xl font-semibold text-white mt-1 leading-snug">
                  {activeItem.title}
                </p>
              </div>
              <div className="flex gap-1.5 shrink-0 pb-1.5">
                {items.map((item, idx) => (
                  <span
                    key={item.title}
                    className={cn(
                      'h-1.5 rounded-full transition-all duration-300',
                      idx === safeIdx ? 'w-7 bg-[#BE5224]' : 'w-2 bg-white/35'
                    )}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
