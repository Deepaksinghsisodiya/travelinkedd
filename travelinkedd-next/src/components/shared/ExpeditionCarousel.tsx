'use client';

import React, { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ExpeditionCarouselProps {
  children: React.ReactNode[];
  className?: string;
}

export function ExpeditionCarousel({ children, className }: ExpeditionCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    loop: false,
    dragFree: true,
  });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setCanPrev(emblaApi.canScrollPrev());
    setCanNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    const rafId = requestAnimationFrame(onSelect);
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
    return () => {
      cancelAnimationFrame(rafId);
      emblaApi.off('select', onSelect);
      emblaApi.off('reInit', onSelect);
    };
  }, [emblaApi, onSelect]);

  return (
    <div className={cn('relative', className)}>
      <div className="flex justify-end gap-2 mb-5">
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

      <div ref={emblaRef} className="overflow-hidden cursor-grab active:cursor-grabbing">
        <div className="flex gap-3 sm:gap-5">
          {children.map((child, idx) => (
            <div
              key={idx}
              className="flex-[0_0_82%] min-[400px]:flex-[0_0_76%] sm:flex-[0_0_48%] md:flex-[0_0_38%] lg:flex-[0_0_24%] min-w-0"
            >
              {child}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
