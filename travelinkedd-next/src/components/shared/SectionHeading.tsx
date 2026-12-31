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
            'text-[11px] sm:text-xs font-semibold tracking-[0.22em] uppercase mb-3',
            light ? 'text-[#D9922B]' : 'text-[#C85A28]'
          )}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className={cn(
          'font-display text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.12]',
          light ? 'text-[#F8F6F1]' : 'text-[#141714]'
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            'mt-4 text-base sm:text-lg leading-relaxed',
            light ? 'text-[#F8F6F1]/75' : 'text-[#525852]'
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
