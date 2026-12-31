import React from 'react';
import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  light?: boolean;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  light = false,
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        'max-w-3xl',
        align === 'center' && 'mx-auto text-center',
        className
      )}
    >
      {eyebrow && (
        <p
          className={cn(
            'text-[11px] font-semibold tracking-[0.2em] uppercase mb-2.5',
            light ? 'text-[#E2A23B]' : 'text-[#D45526]'
          )}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className={cn(
          'font-display text-2xl min-[375px]:text-[27px] sm:text-4xl lg:text-[44px] font-semibold tracking-tight leading-[1.1]',
          light ? 'text-[#FAF8F4]' : 'text-[#121A17]'
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            'mt-3.5 text-sm sm:text-base leading-relaxed',
            light ? 'text-[#FAF8F4]/75' : 'text-[#525E58]'
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
