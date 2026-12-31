'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, X, ChevronDown, Phone, Mail, ArrowRight } from 'lucide-react';
import { mainNav } from '@/data/navigation';
import { getDefaultSiteConfig, type LiveSiteData } from '@/lib/site-defaults';
import { cn } from '@/lib/utils';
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
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const solidHeader = !isHome || scrolled;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-300">
      {/* Clean Contact Utility Strip */}
      <div className="hidden md:block bg-[#0F1E26] text-white/85 text-xs border-b border-white/10">
        <Container className="flex items-center justify-between py-1.5">
          <p className="text-[11px] tracking-wide text-white/75">
            {activeBrand.announcementBanner || activeBrand.partnerBadge}
          </p>
          <div className="flex items-center gap-6 text-[11px]">
            <a href={`tel:${activeBrand.contact.phone}`} className="inline-flex items-center gap-1.5 hover:text-[#E5A13B] transition-colors">
              <Phone className="h-3 w-3 text-[#E5A13B]" />
              {activeBrand.contact.phone}
            </a>
            <a href={`mailto:${activeBrand.contact.email}`} className="inline-flex items-center gap-1.5 hover:text-[#E5A13B] transition-colors">
              <Mail className="h-3 w-3 text-[#E5A13B]" />
              {activeBrand.contact.email}
            </a>
          </div>
        </Container>
      </div>

      {/* Main Navigation */}
      <nav
        aria-label="Primary Navigation"
        className={cn(
          'transition-all duration-300',
          solidHeader
            ? 'bg-white/95 backdrop-blur-md border-b border-black/8 shadow-sm text-[#121A1F]'
            : 'bg-gradient-to-b from-black/70 via-black/35 to-transparent text-white'
        )}
      >
        <Container className="flex items-center justify-between h-16 sm:h-[74px]">
          <Link href="/" className="flex items-center shrink-0" aria-label={`${activeBrand.name} Home`}>
            <div className="relative h-9 w-36 sm:h-10 sm:w-44">
              <Image
                src="/images/logo/logo-travelinkedd.svg"
                alt={`${activeBrand.name} Expeditions`}
                fill
                priority
                className={cn('object-contain object-left transition-all', !solidHeader && 'brightness-0 invert')}
              />
            </div>
          </Link>

          <div className="hidden xl:flex items-center gap-7">
            {activeNav.map((item) => {
              const hasChildren = Boolean(item.children?.length);
              const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));

              return (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => hasChildren && setActiveMenu(item.label)}
                  onMouseLeave={() => hasChildren && setActiveMenu(null)}
                >
                  <Link
                    href={item.href}
                    className={cn(
                      'inline-flex items-center gap-1 py-2 text-[13px] font-medium transition-colors',
                      isActive
                        ? 'text-[#D47422]'
                        : solidHeader
                          ? 'text-[#121A1F] hover:text-[#D47422]'
                          : 'text-white/90 hover:text-white'
                    )}
                  >
                    {item.label}
                    {hasChildren && <ChevronDown className="h-3.5 w-3.5 opacity-70" />}
                  </Link>

                  {hasChildren && activeMenu === item.label && (
                    <div className="absolute top-full left-1/2 -translate-x-1/2 pt-3 z-50 w-[640px]">
                      <div className="bg-white text-[#121A1F] rounded-2xl border border-black/8 shadow-2xl p-4 grid grid-cols-2 gap-2.5">
                        {item.children!.map((sub) => (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            onClick={() => setActiveMenu(null)}
                            className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#FAF7F2] transition-colors group"
                          >
                            {sub.image && (
                              <div className="relative w-14 h-12 rounded-lg shrink-0 overflow-hidden bg-[#0F1E26]">
                                <Image
                                  src={sub.image}
                                  alt={sub.label}
                                  fill
                                  sizes="56px"
                                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                              </div>
                            )}
                            <div>
                              <p className="text-xs font-semibold text-[#121A1F] group-hover:text-[#D47422]">
                                {sub.label}
                              </p>
                              {sub.description && (
                                <p className="text-[11px] text-[#4C5B63] line-clamp-1 mt-0.5">
                                  {sub.description}
                                </p>
                              )}
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/booking/kyrgyzstan-winter-4x4-expedition"
              className="hidden sm:inline-flex items-center gap-2 rounded-full bg-[#D47422] hover:bg-[#BA6117] text-white px-5 py-2.5 text-xs font-semibold transition-all shadow-sm"
            >
              Plan Your Trip
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className={cn(
                'xl:hidden p-2 rounded-full transition-colors',
                solidHeader ? 'text-[#121A1F] hover:bg-black/5' : 'text-white hover:bg-white/10'
              )}
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </Container>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 xl:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed top-0 right-0 bottom-0 w-[86%] max-w-sm bg-white text-[#121A1F] shadow-2xl flex flex-col overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-5 border-b border-black/10">
              <div className="relative h-8 w-36">
                <Image
                  src="/images/logo/logo-travelinkedd.svg"
                  alt="Travelinkedd"
                  fill
                  className="object-contain object-left"
                />
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="p-2 rounded-full text-[#121A1F] hover:bg-black/5"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="flex-1 px-6 py-5 flex flex-col gap-1">
              {activeNav.map((item) => {
                const hasChildren = Boolean(item.children?.length);
                const isOpen = mobileExpanded === item.label;
                return (
                  <div key={item.label} className="border-b border-black/5 pb-2">
                    <div className="flex items-center justify-between">
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className="py-2.5 text-sm font-semibold text-[#121A1F]"
                      >
                        {item.label}
                      </Link>
                      {hasChildren && (
                        <button
                          type="button"
                          onClick={() => setMobileExpanded(isOpen ? null : item.label)}
                          aria-label={`Toggle ${item.label}`}
                          className="p-2 text-[#4C5B63]"
                        >
                          <ChevronDown className={cn('h-4 w-4 transition-transform', isOpen && 'rotate-180')} />
                        </button>
                      )}
                    </div>
                    {hasChildren && isOpen && (
                      <div className="pl-3 pb-2 flex flex-col gap-1.5">
                        {item.children!.map((sub) => (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            onClick={() => setMobileOpen(false)}
                            className="py-1.5 text-xs text-[#4C5B63] hover:text-[#D47422]"
                          >
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="p-6 bg-[#FAF7F2] border-t border-black/10 space-y-4">
              <Link
                href="/booking/kyrgyzstan-winter-4x4-expedition"
                onClick={() => setMobileOpen(false)}
                className="w-full rounded-full inline-flex items-center justify-center gap-2 bg-[#D47422] text-white px-5 py-3 text-xs font-semibold"
              >
                Plan Your Trip
                <ArrowRight className="h-4 w-4" />
              </Link>
              <div className="text-xs text-[#4C5B63] space-y-1">
                <p>{activeBrand.contact.phone}</p>
                <p>{activeBrand.contact.email}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
