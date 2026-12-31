'use client';

import React, { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { siteConfig } from '@/config/site';
import { cn, formatWhatsAppUrl } from '@/lib/utils';

export function WhatsAppButton({ phone }: { phone?: string }) {
  const [scrolledPastHero, setScrolledPastHero] = useState(false);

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
      aria-label="Chat on WhatsApp with Travelinkedd"
      title="Chat on WhatsApp"
      className={cn(
        'fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 h-12 w-12 sm:h-13 sm:w-13 rounded-full bg-[#1B7A43] text-white shadow-xl hover:bg-[#156336] hover:scale-105 transition-all duration-300 flex items-center justify-center border-2 border-white/80',
        scrolledPastHero
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-4 pointer-events-none sm:opacity-100 sm:translate-y-0 sm:pointer-events-auto'
      )}
    >
      <MessageCircle className="h-6 w-6" />
    </a>
  );
}
