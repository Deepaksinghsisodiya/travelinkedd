'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';

interface ContinuousGlideCarouselProps {
  children: React.ReactNode[];
  durationSec?: number;
  itemClassName?: string;
  className?: string;
}

export function ContinuousGlideCarousel({
  children,
  durationSec = 40,
  itemClassName = 'mr-4 sm:mr-5 w-[80vw] max-w-[340px] sm:w-[320px] lg:w-[360px]',
  className,
}: ContinuousGlideCarouselProps) {
  const [touchPaused, setTouchPaused] = useState(false);

  if (children.length === 0) return null;

  const shouldLoop = children.length > 1;
  const loopItems = shouldLoop ? [...children, ...children] : children;

  return (
    <div
      className={cn('relative overflow-hidden py-2', className)}
      onTouchStart={() => setTouchPaused(true)}
      onTouchEnd={() => setTouchPaused(false)}
      onTouchCancel={() => setTouchPaused(false)}
    >
      <div
        className={
          shouldLoop
            ? 'animate-glide-track items-stretch'
            : 'flex items-stretch gap-4 sm:gap-5'
        }
        style={
          shouldLoop
            ? {
                animationDuration: `${durationSec}s`,
                ...(touchPaused ? { animationPlayState: 'paused' } : {}),
              }
            : undefined
        }
      >
        {loopItems.map((child, idx) => (
          <div
            key={idx}
            className={cn(
              'shrink-0 flex flex-col',
              shouldLoop ? itemClassName : cn(itemClassName, 'mr-0')
            )}
          >
            {child}
          </div>
        ))}
      </div>
    </div>
  );
}
