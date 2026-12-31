'use client';

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cn, isDynamicMediaUrl } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

interface ParallaxImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  sizes?: string;
  priority?: boolean;
  strength?: number;
  children?: React.ReactNode;
}

export function ParallaxImage({
  src,
  alt,
  className,
  imgClassName,
  sizes = '(max-width: 1024px) 100vw, 50vw',
  priority = false,
  strength = 8,
  children,
}: ParallaxImageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !containerRef.current || !imgRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        imgRef.current,
        { yPercent: -strength, scale: 1.16 },
        {
          yPercent: strength,
          scale: 1.16,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [strength]);

  return (
    <div ref={containerRef} className={cn('relative overflow-hidden bg-[#0C1512]', className)}>
      <div ref={imgRef} className="absolute inset-0 w-full h-full will-change-transform">
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          unoptimized={isDynamicMediaUrl(src)}
          sizes={sizes}
          className={cn('object-cover', imgClassName)}
        />
      </div>
      {children}
    </div>
  );
}
