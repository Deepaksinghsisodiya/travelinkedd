'use client';

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { isDynamicMediaUrl } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

interface FilmstripImage {
  src: string;
  caption: string;
}

export function HorizontalFilmstrip({
  images,
  onSelect,
}: {
  images: FilmstripImage[];
  onSelect: (index: number) => void;
}) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || window.innerWidth < 1024 || !sectionRef.current || !trackRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        trackRef.current,
        { xPercent: 0 },
        {
          xPercent: -18,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [images.length]);

  return (
    <div ref={sectionRef} className="overflow-hidden">
      {/* Desktop Scroll-Driven Horizontal Filmstrip */}
      <div
        ref={trackRef}
        className="hidden lg:flex gap-4 will-change-transform w-[124%]"
      >
        {images.map((img, i) => (
          <button
            key={`${img.src}-${i}`}
            type="button"
            onClick={() => onSelect(i)}
            data-cursor="ZOOM"
            className="relative shrink-0 w-[23%] aspect-[4/3] rounded-lg overflow-hidden bg-[#0C1512] group cursor-pointer border border-[#E2DAD0] shadow-[0_14px_34px_-18px_rgba(12,21,18,0.28)]"
          >
            <Image
              src={img.src}
              alt={img.caption}
              fill
              unoptimized={isDynamicMediaUrl(img.src)}
              sizes="24vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-108"
            />
            <span className="sr-only">Open {img.caption}</span>
            <div className="flex items-end p-4 absolute inset-0 bg-gradient-to-t from-[#08100D]/85 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <p className="text-xs font-medium text-white text-left line-clamp-1 translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                {img.caption}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Mobile & Tablet Touch-Swipe Snap Gallery */}
      <div className="flex lg:hidden gap-3.5 overflow-x-auto pb-2 no-scrollbar snap-x snap-mandatory">
        {images.map((img, i) => (
          <button
            key={`mob-${img.src}-${i}`}
            type="button"
            onClick={() => onSelect(i)}
            className="relative shrink-0 w-[78vw] max-w-[320px] sm:w-[46%] aspect-[4/3] rounded-lg overflow-hidden bg-[#0C1512] group cursor-pointer snap-start border border-[#E2DAD0] shadow-[0_10px_28px_-14px_rgba(12,21,18,0.22)]"
          >
            <Image
              src={img.src}
              alt={img.caption}
              fill
              unoptimized={isDynamicMediaUrl(img.src)}
              sizes="(max-width: 640px) 78vw, 46vw"
              className="object-cover"
            />
            <div className="flex items-end p-3.5 absolute inset-0 bg-gradient-to-t from-[#08100D]/80 via-transparent to-transparent">
              <p className="text-xs font-medium text-white text-left line-clamp-1">
                {img.caption}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
