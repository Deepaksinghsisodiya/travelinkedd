'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { siteConfig } from '@/config/site';
import { cn, formatWhatsAppUrl } from '@/lib/utils';

const EXPEDITION_LIST_ROUTES = new Set([
  '/expeditions',
  '/expeditions/motorcycle',
  '/expeditions/4wd',
  '/expeditions/private',
]);

export function WhatsAppButton({ phone }: { phone?: string }) {
  const pathname = usePathname();
  const [scrolledPastHero, setScrolledPastHero] = useState(false);

  const hasMobileBottomBar =
    Boolean(pathname?.startsWith('/expeditions/')) && !EXPEDITION_LIST_ROUTES.has(pathname || '');

  useEffect(() => {
    const onScroll = () => setScrolledPastHero(window.scrollY > 220);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const url = formatWhatsAppUrl(
    phone || siteConfig.contact.whatsappIndia,
    'Hi, I have a query for one of your Travelinkedd expeditions!'
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      data-no-print="true"
      aria-label="Chat on WhatsApp with Travelinkedd"
      title="Chat on WhatsApp"
      className={cn(
        'group fixed right-3.5 sm:right-6 z-40 h-12 w-12 sm:h-13 sm:w-auto sm:min-w-[52px] sm:px-3.5 rounded-full bg-[#1B7A43] text-white shadow-xl hover:bg-[#156336] hover:scale-105 transition-all duration-300 flex items-center justify-center border-2 border-white/90',
        hasMobileBottomBar
          ? 'bottom-[calc(4.75rem+env(safe-area-inset-bottom))] lg:bottom-6'
          : 'bottom-[calc(1rem+env(safe-area-inset-bottom))] sm:bottom-6',
        scrolledPastHero
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-4 pointer-events-none sm:opacity-100 sm:translate-y-0 sm:pointer-events-auto'
      )}
    >
      <span className="absolute inset-0 rounded-full bg-[#1B7A43] animate-pulse-ring -z-10" />
      <MessageCircle className="h-5 w-5 shrink-0" />
      <span className="hidden sm:inline-block max-w-0 overflow-hidden whitespace-nowrap opacity-0 group-hover:max-w-[150px] group-hover:opacity-100 group-hover:ml-2 group-focus-visible:max-w-[150px] group-focus-visible:opacity-100 group-focus-visible:ml-2 transition-all duration-300 text-xs font-semibold tracking-wide">
        Expedition Desk
      </span>
    </a>
  );
}
