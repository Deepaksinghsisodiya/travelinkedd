'use client';

import React, { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ExpeditionCarouselProps {
  children: React.ReactNode[];
  className?: string;
  autoPlay?: boolean;
  autoPlayInterval?: number;
  resetKey?: string | number;
  slideClassName?: string;
  fadeColorClass?: string;
}

export function ExpeditionCarousel({
  children,
  className,
  autoPlay = true,
  autoPlayInterval = 3600,
  resetKey,
  slideClassName = 'flex-[0_0_82%] min-[400px]:flex-[0_0_76%] sm:flex-[0_0_48%] md:flex-[0_0_38%] lg:flex-[0_0_24%]',
  fadeColorClass = 'from-white/85',
}: ExpeditionCarouselProps) {
  const canLoop = children.length > 2;
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    loop: canLoop,
    dragFree: false,
  });

  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [snapCount, setSnapCount] = useState(Math.max(1, children.length));
  const [isPaused, setIsPaused] = useState(false);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setCanPrev(canLoop || emblaApi.canScrollPrev());
    setCanNext(canLoop || emblaApi.canScrollNext());
    setSelectedIndex(emblaApi.selectedScrollSnap());
    setSnapCount(Math.max(1, emblaApi.scrollSnapList().length));
  }, [emblaApi, canLoop]);

  useEffect(() => {
    if (!emblaApi) return;
    const rafId = requestAnimationFrame(onSelect);
    const onPointerDown = () => setIsPaused(true);
    const onPointerUp = () => setIsPaused(false);

    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
    emblaApi.on('pointerDown', onPointerDown);
    emblaApi.on('pointerUp', onPointerUp);

    return () => {
      cancelAnimationFrame(rafId);
      emblaApi.off('select', onSelect);
      emblaApi.off('reInit', onSelect);
      emblaApi.off('pointerDown', onPointerDown);
      emblaApi.off('pointerUp', onPointerUp);
    };
  }, [emblaApi, onSelect]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.reInit();
    emblaApi.scrollTo(0, true);
  }, [emblaApi, resetKey, children.length]);

  useEffect(() => {
    if (!emblaApi || !autoPlay || isPaused || snapCount <= 1) return;

    const timer = window.setInterval(() => {
      if (emblaApi.canScrollNext()) {
        emblaApi.scrollNext();
      } else {
        emblaApi.scrollTo(0);
      }
    }, autoPlayInterval);

    return () => window.clearInterval(timer);
  }, [emblaApi, autoPlay, autoPlayInterval, isPaused, snapCount, selectedIndex]);

  const progressPct = Math.min(100, Math.round(((selectedIndex + 1) / snapCount) * 100));

  return (
    <div
      className={cn('relative', className)}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
    >
      <div className="flex items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-3 min-w-0 flex-1 max-w-[300px]">
          <span className="font-mono text-[11px] font-semibold tracking-wider text-[#0C1512] shrink-0 tabular-nums">
            {String(selectedIndex + 1).padStart(2, '0')}{' '}
            <span className="text-[#525E58]/60">/ {String(snapCount).padStart(2, '0')}</span>
          </span>
          <div className="flex-1 h-[2px] bg-[#E2DAD0] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#BE5224] to-[#D6A24C] rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          {autoPlay && snapCount > 1 && (
            <span
              className="hidden sm:inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#525E58] shrink-0"
              aria-live="off"
            >
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full transition-colors',
                  isPaused ? 'bg-[#D6A24C]' : 'bg-[#BE5224]'
                )}
              />
              {isPaused ? 'Paused' : 'Auto'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => emblaApi?.scrollPrev()}
            disabled={!canPrev}
            aria-label="Previous slide"
            className="h-11 w-11 flex items-center justify-center rounded-full border border-[#E2DAD0] bg-white text-[#121A17] shadow-xs hover:bg-[#BE5224] hover:border-[#BE5224] hover:text-white disabled:opacity-35 transition-all cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => emblaApi?.scrollNext()}
            disabled={!canNext}
            aria-label="Next slide"
            className="h-11 w-11 flex items-center justify-center rounded-full border border-[#E2DAD0] bg-white text-[#121A17] shadow-xs hover:bg-[#BE5224] hover:border-[#BE5224] hover:text-white disabled:opacity-35 transition-all cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="relative">
        <div ref={emblaRef} className="overflow-hidden cursor-grab active:cursor-grabbing">
          <div className="flex -ml-3 sm:-ml-5">
            {children.map((child, idx) => (
              <div
                key={idx}
                className={cn('pl-3 sm:pl-5 min-w-0 shrink-0', slideClassName)}
              >
                {child}
              </div>
            ))}
          </div>
        </div>
        {(canPrev || canLoop) && (
          <div
            aria-hidden="true"
            className={cn(
              'hidden sm:block pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r to-transparent',
              fadeColorClass
            )}
          />
        )}
        {(canNext || canLoop) && (
          <div
            aria-hidden="true"
            className={cn(
              'hidden sm:block pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l to-transparent',
              fadeColorClass
            )}
          />
        )}
      </div>
    </div>
  );
}
