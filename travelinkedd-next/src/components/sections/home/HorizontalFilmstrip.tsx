'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { isDynamicMediaUrl } from '@/lib/utils';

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
  const [touchPaused, setTouchPaused] = useState(false);

  if (images.length === 0) return null;

  const shouldLoop = images.length > 1;
  const loopItems = shouldLoop ? [...images, ...images] : images;

  return (
    <div
      className="relative overflow-hidden py-1"
      onTouchStart={() => setTouchPaused(true)}
      onTouchEnd={() => setTouchPaused(false)}
      onTouchCancel={() => setTouchPaused(false)}
    >
      {/* Soft Edge Fade Masks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 bg-gradient-to-r from-[#F4F0E8] to-transparent z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 bg-gradient-to-l from-[#F4F0E8] to-transparent z-10"
      />

      <div
        className={shouldLoop ? 'animate-filmstrip' : 'flex gap-4'}
        style={touchPaused ? { animationPlayState: 'paused' } : undefined}
      >
        {loopItems.map((img, i) => {
          const originalIdx = i % images.length;
          return (
            <button
              key={`${img.src}-${i}`}
              type="button"
              onClick={() => onSelect(originalIdx)}
              data-cursor="ZOOM"
              className="relative shrink-0 mr-3.5 sm:mr-4 w-[78vw] max-w-[310px] sm:w-[44vw] md:w-[33vw] lg:w-[290px] xl:w-[320px] aspect-[4/3] rounded-lg overflow-hidden bg-[#0C1512] group cursor-pointer border border-[#E2DAD0] shadow-[0_14px_34px_-18px_rgba(12,21,18,0.28)]"
            >
              <Image
                src={img.src}
                alt={img.caption}
                fill
                unoptimized={isDynamicMediaUrl(img.src)}
                sizes="(max-width: 640px) 76vw, (max-width: 1024px) 44vw, 320px"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-108"
              />
              <span className="sr-only">Open {img.caption}</span>
              <div className="flex items-end p-3.5 sm:p-4 absolute inset-0 bg-gradient-to-t from-[#08100D]/85 via-transparent to-transparent opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-300">
                <p className="text-xs font-medium text-white text-left break-words leading-snug lg:translate-y-2 lg:group-hover:translate-y-0 transition-transform duration-300">
                  {img.caption}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
