'use client';

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, ChevronDown, Phone, Mail, ArrowRight, MessageCircle } from 'lucide-react';
import { mainNav } from '@/data/navigation';
import { getDefaultSiteConfig, type LiveSiteData } from '@/lib/site-defaults';
import { cn, formatWhatsAppUrl, isDynamicMediaUrl } from '@/lib/utils';
import { Container } from '@/components/atoms/Container';

export function Navbar({ siteData }: { siteData?: LiveSiteData }) {
  const resolved = siteData ?? getDefaultSiteConfig();
  const activeNav = resolved.navItems.length > 0 ? resolved.navItems : mainNav;
  const activeBrand = resolved.brand;
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [hoveredSub, setHoveredSub] = useState<{
    label: string;
    href: string;
    description?: string;
    image?: string;
  } | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const scrollY = window.scrollY;
    const html = document.documentElement;
    const body = document.body;

    const prevHtmlOverflow = html.style.overflow;
    const prevHtmlOverscroll = html.style.overscrollBehavior;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPosition = body.style.position;
    const prevBodyTop = body.style.top;
    const prevBodyLeft = body.style.left;
    const prevBodyRight = body.style.right;
    const prevBodyWidth = body.style.width;
    const prevBodyOverscroll = body.style.overscrollBehavior;

    html.style.overflow = 'hidden';
    html.style.overscrollBehavior = 'none';
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.width = '100%';
    body.style.overflow = 'hidden';
    body.style.overscrollBehavior = 'none';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      html.style.overflow = prevHtmlOverflow;
      html.style.overscrollBehavior = prevHtmlOverscroll;
      body.style.overflow = prevBodyOverflow;
      body.style.position = prevBodyPosition;
      body.style.top = prevBodyTop;
      body.style.left = prevBodyLeft;
      body.style.right = prevBodyRight;
      body.style.width = prevBodyWidth;
      body.style.overscrollBehavior = prevBodyOverscroll;
      window.removeEventListener('keydown', onKey);
      window.scrollTo({ top: scrollY, behavior: 'instant' as ScrollBehavior });
    };
  }, [mobileOpen]);

  const solidHeader = !isHome || scrolled;
  const waUrl = formatWhatsAppUrl(
    activeBrand.contact.whatsappIndia,
    `Hi ${activeBrand.name}, I would like to enquire about an upcoming expedition.`
  );

  return (
    <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-300">
      {/* Slim Scroll-Collapse Utility Dispatch Bar */}
      {resolved.features.showAnnouncementBar && (
        <div
          className={cn(
            'hidden md:block bg-[#0B1713] text-[#F4F0E8]/80 overflow-hidden transition-all duration-300',
            scrolled ? 'max-h-0 opacity-0 border-b-0' : 'max-h-10 opacity-100 border-b border-white/10'
          )}
        >
          <Container className="flex items-center justify-between py-1.5 text-[11px] tracking-[0.04em]">
            <p className="pr-4 text-[#D6A24C] font-medium leading-snug break-words">
              {activeBrand.announcementBanner || activeBrand.partnerBadge}
            </p>
            <div className="flex items-center gap-3.5 lg:gap-5 shrink-0">
              <a
                href={`tel:${activeBrand.contact.phone}`}
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap"
              >
                <Phone className="h-3 w-3 text-[#D6A24C]" />
                {activeBrand.contact.phone}
              </a>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap"
              >
                <MessageCircle className="h-3 w-3 text-[#4ADE80]" />
                WhatsApp Desk
              </a>
              <a
                href={`mailto:${activeBrand.contact.email}`}
                className="hidden lg:inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap"
              >
                <Mail className="h-3 w-3 text-[#D6A24C]" />
                {activeBrand.contact.email}
              </a>
            </div>
          </Container>
        </div>
      )}

      {/* Main Navigation */}
      <nav
        aria-label="Primary Navigation"
        className={cn(
          'transition-all duration-300',
          solidHeader
            ? 'bg-white/92 backdrop-blur-lg border-b border-[#E2DAD0] text-[#121A17] shadow-[0_6px_24px_-12px_rgba(14,28,23,0.14)]'
            : 'bg-gradient-to-b from-[#08100D]/80 via-[#08100D]/38 to-transparent text-white'
        )}
      >
        <Container className="flex items-center justify-between h-15 sm:h-16 md:h-[72px] gap-3 sm:gap-4">
          <Link href="/" className="flex items-center shrink-0 group" aria-label={`${activeBrand.name} Home`}>
            <div className="relative h-7 w-28 min-[375px]:h-8 min-[375px]:w-32 sm:h-9 sm:w-36 lg:w-32 xl:w-40 transition-transform duration-200 group-hover:scale-[1.02]">
              <Image
                src={activeBrand.logoUrl || '/images/logo/logo-travelinkedd.svg'}
                alt={`${activeBrand.name} Expeditions`}
                fill
                priority
                unoptimized={isDynamicMediaUrl(activeBrand.logoUrl)}
                className={cn('object-contain object-left transition-all', !solidHeader && 'brightness-0 invert')}
              />
            </div>
          </Link>

          <div className="hidden lg:flex items-center gap-3.5 xl:gap-6">
            {activeNav.map((item) => {
              const hasChildren = Boolean(item.children?.length);
              const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));

              return (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => {
                    if (hasChildren) {
                      if (activeMenu !== item.label) setHoveredSub(null);
                      setActiveMenu(item.label);
                    }
                  }}
                  onMouseLeave={() => {
                    if (hasChildren) {
                      setActiveMenu(null);
                      setHoveredSub(null);
                    }
                  }}
                >
                  <Link
                    href={item.href}
                    className={cn(
                      'relative inline-flex items-center gap-1 py-2 text-[11.5px] xl:text-[12.5px] font-medium tracking-[0.025em] transition-colors whitespace-nowrap',
                      isActive
                        ? 'text-[#BE5224]'
                        : solidHeader
                          ? 'text-[#121A17] hover:text-[#BE5224]'
                          : 'text-white/90 hover:text-white'
                    )}
                  >
                    {item.label}
                    {hasChildren && (
                      <ChevronDown
                        className={cn(
                          'h-3.5 w-3.5 opacity-70 transition-transform duration-200',
                          activeMenu === item.label && 'rotate-180'
                        )}
                      />
                    )}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-bar"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-[#BE5224]"
                      />
                    )}
                  </Link>

                  <AnimatePresence>
                    {hasChildren && activeMenu === item.label && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute top-full left-1/2 -translate-x-1/2 pt-3 z-50 w-[min(740px,calc(100vw-3rem))]"
                      >
                        <div className="bg-white text-[#121A17] rounded-2xl border border-[#E2DAD0] shadow-[0_24px_56px_-18px_rgba(14,28,23,0.28)] overflow-hidden">
                          <div className="grid grid-cols-12 gap-3 p-3.5">
                            {(() => {
                              const previewItem =
                                hoveredSub ?? item.children?.find((c) => Boolean(c.image)) ?? null;
                              return (
                                <div className="col-span-4 relative overflow-hidden bg-[#0C1512] text-white rounded-xl p-5 flex flex-col justify-between gap-4 min-h-[220px]">
                                  {previewItem?.image && (
                                    <AnimatePresence mode="wait">
                                      <motion.div
                                        key={previewItem.image}
                                        initial={{ opacity: 0, scale: 1.06 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                                        className="absolute inset-0"
                                      >
                                        <Image
                                          src={previewItem.image}
                                          alt={previewItem.label}
                                          fill
                                          unoptimized={isDynamicMediaUrl(previewItem.image)}
                                          sizes="260px"
                                          className="object-cover"
                                        />
                                      </motion.div>
                                    </AnimatePresence>
                                  )}
                                  <div className="absolute inset-0 bg-gradient-to-t from-[#08100D]/92 via-[#08100D]/68 to-[#08100D]/40 pointer-events-none" />
                                  <div className="relative z-10 space-y-2">
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D6A24C]">
                                      Curated Expeditions
                                    </p>
                                    <p className="font-display text-lg font-semibold leading-snug text-white">
                                      {previewItem?.label ?? item.label}
                                    </p>
                                    <p className="text-xs text-white/80 leading-relaxed break-words">
                                      {previewItem?.description ||
                                        'Speak directly with our New Delhi expedition desk for 2027 batches & private convoys.'}
                                    </p>
                                  </div>
                                  <Link
                                    href={previewItem?.href || item.href || '/expeditions'}
                                    onClick={() => {
                                      setActiveMenu(null);
                                      setHoveredSub(null);
                                    }}
                                    className="relative z-10 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#D6A24C] hover:text-white transition-colors"
                                  >
                                    Explore {previewItem ? previewItem.label : 'All'}
                                    <ArrowRight className="h-3.5 w-3.5" />
                                  </Link>
                                </div>
                              );
                            })()}

                            <div className="col-span-8 grid grid-cols-2 gap-1.5 content-start">
                              {item.children!.map((sub) => (
                                <Link
                                  key={sub.href}
                                  href={sub.href}
                                  onMouseEnter={() => setHoveredSub(sub)}
                                  onFocus={() => setHoveredSub(sub)}
                                  onClick={() => {
                                    setActiveMenu(null);
                                    setHoveredSub(null);
                                  }}
                                  className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#F4F0E8] transition-colors group"
                                >
                                  {sub.image && (
                                    <div className="relative w-14 h-11 rounded-lg shrink-0 overflow-hidden bg-[#0C1512]">
                                      <Image
                                        src={sub.image}
                                        alt={sub.label}
                                        fill
                                        unoptimized={isDynamicMediaUrl(sub.image)}
                                        sizes="56px"
                                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                                      />
                                    </div>
                                  )}
                                  <div className="min-w-0">
                                    <p className="text-xs font-semibold text-[#121A17] group-hover:text-[#BE5224] transition-colors break-words leading-snug">
                                      {sub.label}
                                    </p>
                                    {sub.description && (
                                      <p className="text-[11px] text-[#525E58] break-words leading-snug mt-0.5">
                                        {sub.description}
                                      </p>
                                    )}
                                  </div>
                                </Link>
                              ))}
                            </div>
                          </div>

                          <div className="px-4 py-2.5 bg-[#F4F0E8] border-t border-[#E2DAD0] flex items-center justify-between text-[11px] text-[#525E58]">
                            <span className="font-medium text-[#0C1512]">
                              {activeBrand.partnerBadge}
                            </span>
                            <div className="flex items-center gap-4">
                              <a
                                href={`tel:${activeBrand.contact.phone}`}
                                className="inline-flex items-center gap-1 hover:text-[#BE5224] font-medium"
                              >
                                <Phone className="h-3 w-3 text-[#BE5224]" />
                                {activeBrand.contact.phone}
                              </a>
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[#156336] hover:underline font-medium"
                              >
                                <MessageCircle className="h-3 w-3" />
                                WhatsApp
                              </a>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href={activeBrand.headerCta.href}
              className="group hidden sm:inline-flex items-center gap-2 rounded-full bg-[#BE5224] hover:bg-[#9E421B] text-white px-4 xl:px-5 py-2.5 text-[11px] font-semibold tracking-[0.1em] xl:tracking-[0.11em] uppercase shadow-md shadow-[#BE5224]/25 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 whitespace-nowrap"
            >
              {activeBrand.headerCta.label}
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className={cn(
                'lg:hidden p-2.5 rounded-full transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center',
                solidHeader
                  ? 'text-[#121A17] hover:bg-[#EAE3D6] border border-[#E2DAD0]'
                  : 'text-white hover:bg-white/15 border border-white/25'
              )}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </Container>
      </nav>

      {/* Animated Tablet & Mobile Drawer (Portaled to body for true full-viewport anchoring) */}
      {isClient &&
        createPortal(
          <AnimatePresence>
            {mobileOpen && (
              <div
                data-lenis-prevent
                className="fixed inset-0 z-[70] lg:hidden"
              >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="fixed inset-0 w-full h-[100lvh] bg-[#08100D]/70 backdrop-blur-xs touch-none"
                  onClick={() => setMobileOpen(false)}
                />
                <motion.div
                  data-lenis-prevent
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ type: 'spring', stiffness: 360, damping: 36 }}
                  className="fixed top-0 right-0 w-[90%] max-w-sm sm:max-w-md h-[100dvh] max-h-[100dvh] bg-[#F4F0E8] text-[#121A17] shadow-2xl border-l border-[#E2DAD0] flex flex-col overflow-hidden overscroll-contain"
                >
                  <div className="shrink-0 flex items-center justify-between px-5 py-4 bg-white border-b border-[#E2DAD0]">
                    <div className="relative h-8 w-36">
                      <Image
                        src={activeBrand.logoUrl || '/images/logo/logo-travelinkedd.svg'}
                        alt={activeBrand.name}
                        fill
                        unoptimized={isDynamicMediaUrl(activeBrand.logoUrl)}
                        className="object-contain object-left"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setMobileOpen(false)}
                      aria-label="Close menu"
                      className="p-2 rounded-full text-[#121A17] border border-[#E2DAD0] hover:bg-[#EAE3D6] min-h-[40px] min-w-[40px] flex items-center justify-center transition-colors"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="flex-1 min-h-0 px-5 py-4 flex flex-col divide-y divide-[#E2DAD0] overflow-y-auto overscroll-contain">
                    {activeNav.map((item) => {
                      const hasChildren = Boolean(item.children?.length);
                      const isOpen = mobileExpanded === item.label;
                      return (
                        <div key={item.label} className="py-1.5 shrink-0">
                          <div className="flex items-center justify-between">
                            <Link
                              href={item.href}
                              onClick={() => setMobileOpen(false)}
                              className="py-2.5 text-sm font-semibold text-[#121A17] hover:text-[#BE5224] transition-colors flex-1"
                            >
                              {item.label}
                            </Link>
                            {hasChildren && (
                              <button
                                type="button"
                                onClick={() => setMobileExpanded(isOpen ? null : item.label)}
                                aria-label={`Toggle ${item.label}`}
                                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#525E58]"
                              >
                                <ChevronDown
                                  className={cn(
                                    'h-4 w-4 transition-transform duration-200',
                                    isOpen && 'rotate-180 text-[#BE5224]'
                                  )}
                                />
                              </button>
                            )}
                          </div>
                          <AnimatePresence initial={false}>
                            {hasChildren && isOpen && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                                className="overflow-hidden"
                              >
                                <div className="pb-3 pt-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  {item.children!.map((sub) => (
                                    <Link
                                      key={sub.href}
                                      href={sub.href}
                                      onClick={() => setMobileOpen(false)}
                                      className="flex items-center gap-3 p-2.5 bg-white border border-[#E2DAD0] rounded-xl hover:border-[#BE5224] transition-colors"
                                    >
                                      {sub.image && (
                                        <div className="relative w-12 h-9 rounded-lg overflow-hidden shrink-0 bg-[#0C1512]">
                                          <Image
                                            src={sub.image}
                                            alt={sub.label}
                                            fill
                                            unoptimized={isDynamicMediaUrl(sub.image)}
                                            sizes="48px"
                                            className="object-cover"
                                          />
                                        </div>
                                      )}
                                      <div className="min-w-0">
                                        <p className="text-xs font-semibold text-[#121A17] break-words leading-snug">{sub.label}</p>
                                        {sub.description && (
                                          <p className="text-[11px] text-[#525E58] break-words leading-snug">{sub.description}</p>
                                        )}
                                      </div>
                                    </Link>
                                  ))}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>

                  <div className="shrink-0 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] bg-white border-t border-[#E2DAD0] space-y-3">
                    <Link
                      href={activeBrand.headerCta.href}
                      onClick={() => setMobileOpen(false)}
                      className="w-full min-h-[44px] rounded-full inline-flex items-center justify-center gap-2 bg-[#BE5224] hover:bg-[#9E421B] text-white px-5 py-3 text-xs font-semibold tracking-[0.12em] uppercase shadow-md shadow-[#BE5224]/25 transition-colors"
                    >
                      {activeBrand.headerCta.label}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <div className="grid grid-cols-2 gap-2.5">
                      <a
                        href={`tel:${activeBrand.contact.phone}`}
                        className="min-h-[42px] inline-flex items-center justify-center gap-1.5 border border-[#E2DAD0] bg-[#F4F0E8] text-[#121A17] text-xs font-semibold rounded-full"
                      >
                        <Phone className="h-3.5 w-3.5 text-[#BE5224]" />
                        Call Desk
                      </a>
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[42px] inline-flex items-center justify-center gap-1.5 border border-[#1B7A43]/30 bg-[#1B7A43]/10 text-[#156336] text-xs font-semibold rounded-full"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        WhatsApp
                      </a>
                    </div>
                    <p className="text-[11px] text-[#525E58] text-center break-all">{activeBrand.contact.email}</p>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </header>
  );
}
