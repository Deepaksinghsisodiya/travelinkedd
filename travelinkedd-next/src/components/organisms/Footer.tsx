import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Mail, Phone, MapPin } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { Reveal } from '@/components/animations/Reveal';
import { getDefaultSiteConfig, type LiveSiteData } from '@/lib/site-defaults';
import { NewsletterForm } from '@/components/forms/NewsletterForm';
import { isDynamicMediaUrl } from '@/lib/utils';
import {
  InstagramIcon,
  FacebookIcon,
  YoutubeIcon,
  LinkedinIcon,
} from '@/components/shared/SocialIcons';

export function Footer({ siteData }: { siteData?: LiveSiteData }) {
  const resolved = siteData ?? getDefaultSiteConfig();
  const brand = resolved.brand;
  const destLinks =
    resolved.navItems.find((n) => n.children && n.children.length > 0)?.children?.slice(0, 6) ?? [];

  return (
    <footer className="bg-[#0B1713] bg-topo-dark text-[#F4F0E8] border-t border-white/10 overflow-hidden">
      {/* Integrated Trust Credentials Strip */}
      <div className="border-b border-white/10">
        <Container className="py-4 sm:py-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-3 text-xs">
            <p className="text-white/85 font-medium leading-snug">
              <span className="block text-[10px] uppercase tracking-[0.16em] text-[#D6A24C] mb-0.5">
                Royal Enfield
              </span>
              {brand.partnerBadge.replace(/^Authorised Tour Partner of Royal Enfield/i, 'Authorised Tour Partner')}
            </p>
            <p className="text-white/85 font-medium leading-snug">
              <span className="block text-[10px] uppercase tracking-[0.16em] text-[#D6A24C] mb-0.5">
                Registered Entity
              </span>
              LLP &amp; GST Verified Operator
            </p>
            <p className="text-white/85 font-medium leading-snug">
              <span className="block text-[10px] uppercase tracking-[0.16em] text-[#D6A24C] mb-0.5">
                Leadership
              </span>
              {brand.experienceYears}+ Years Led by {brand.founder.alias}
            </p>
            <p className="text-white/85 font-medium leading-snug">
              <span className="block text-[10px] uppercase tracking-[0.16em] text-[#D6A24C] mb-0.5">
                Global Presence
              </span>
              {Math.max(1, resolved.associates.length - 1)} International Regional Desks
            </p>
          </div>
        </Container>
      </div>

      <Container className="py-8 sm:py-12 lg:py-14">
        <Reveal y={18}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12">
          {/* Brand Column */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-5">
            <Link href="/" className="inline-block relative h-10 w-44">
              <Image
                src={brand.logoUrl || '/images/logo/logo-travelinkedd.svg'}
                alt={`${brand.name} Expeditions`}
                fill
                unoptimized={isDynamicMediaUrl(brand.logoUrl)}
                className="object-contain object-left brightness-0 invert"
              />
            </Link>
            <p className="text-sm text-white/70 leading-relaxed max-w-sm">
              {brand.description}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative h-9 w-28 bg-white rounded-lg px-2 py-1 shadow-xs">
                <Image
                  src="/images/trust/google-review.png"
                  alt="Verified Google Reviews"
                  fill
                  sizes="112px"
                  className="object-contain p-1"
                />
              </div>
              <div className="inline-block border border-[#D6A24C]/40 bg-[#0C1512] px-3.5 py-1.5 text-[11px] font-medium tracking-[0.04em] text-[#D6A24C] rounded-lg">
                {brand.partnerBadge}
              </div>
            </div>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href={brand.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="p-2.5 rounded-xl border border-white/15 bg-white/[0.04] hover:border-[#BE5224] hover:bg-[#BE5224] hover:-translate-y-0.5 transition-all"
              >
                <InstagramIcon className="h-4 w-4" />
              </a>
              <a
                href={brand.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="p-2.5 rounded-xl border border-white/15 bg-white/[0.04] hover:border-[#BE5224] hover:bg-[#BE5224] hover:-translate-y-0.5 transition-all"
              >
                <FacebookIcon className="h-4 w-4" />
              </a>
              <a
                href={brand.social.youtube}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="p-2.5 rounded-xl border border-white/15 bg-white/[0.04] hover:border-[#BE5224] hover:bg-[#BE5224] hover:-translate-y-0.5 transition-all"
              >
                <YoutubeIcon className="h-4 w-4" />
              </a>
              <a
                href={brand.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="p-2.5 rounded-xl border border-white/15 bg-white/[0.04] hover:border-[#BE5224] hover:bg-[#BE5224] hover:-translate-y-0.5 transition-all"
              >
                <LinkedinIcon className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Expeditions */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#D6A24C]">
              Our Expeditions
            </h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              {destLinks.length > 0 ? (
                destLinks.map((d) => (
                  <li key={d.href}>
                    <Link href={d.href} className="hover:text-white transition-colors">
                      {d.label}
                    </Link>
                  </li>
                ))
              ) : (
                <>
                  <li><Link href="/expeditions/bhutan-motorcycle-expedition" className="hover:text-white transition-colors">Bhutan</Link></li>
                  <li><Link href="/expeditions/ladakh-expedition" className="hover:text-white transition-colors">Ladakh</Link></li>
                  <li><Link href="/expeditions/tibet-expedition" className="hover:text-white transition-colors">Tibet</Link></li>
                  <li><Link href="/expeditions/upper-mustang-expedition" className="hover:text-white transition-colors">Upper Mustang</Link></li>
                  <li><Link href="/expeditions/manang-expedition" className="hover:text-white transition-colors">Manang</Link></li>
                  <li><Link href="/expeditions/motorcycle" className="hover:text-white transition-colors">Motorcycle Tours</Link></li>
                </>
              )}
            </ul>
          </div>

          {/* Explore */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#D6A24C]">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/about/founder" className="hover:text-white transition-colors">Founder (ADG)</Link></li>
              <li><Link href="/upcoming-tours" className="hover:text-white transition-colors">Upcoming Tours</Link></li>
              <li><Link href="/travel-memories" className="hover:text-white transition-colors">Travel Memories</Link></li>
              <li><Link href="/tour-glimpses" className="hover:text-white transition-colors">Tour Glimpses</Link></li>
              <li><Link href="/gallery" className="hover:text-white transition-colors">Gallery</Link></li>
              <li><Link href="/journal" className="hover:text-white transition-colors">Journal</Link></li>
              <li><Link href="/faqs" className="hover:text-white transition-colors">FAQs</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          {/* Contact & Newsletter */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-5">
            <h3 className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#D6A24C]">
              New Delhi Office &amp; Updates
            </h3>
            <div className="space-y-2.5 text-sm text-white/75">
              <p className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#BE5224] shrink-0 mt-1" />
                <span className="break-words min-w-0">{brand.contact.address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#BE5224] shrink-0" />
                <a href={`tel:${brand.contact.phone}`} className="hover:text-white break-words">
                  {brand.contact.phone}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#BE5224] shrink-0" />
                <a href={`mailto:${brand.contact.email}`} className="hover:text-white break-all min-w-0">
                  {brand.contact.email}
                </a>
              </p>
            </div>
            {resolved.features.enableNewsletter && (
              <div className="pt-1">
                <p className="text-xs text-white/65 mb-2.5">
                  Get 2027 departure announcements directly:
                </p>
                <NewsletterForm dark />
              </div>
            )}
          </div>
          </div>
        </Reveal>

        <div className="mt-7 sm:mt-10 pt-5 sm:pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-y-2.5 gap-x-4 text-xs text-white/55">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>© {brand.legalName} | {brand.copyrightYear}</span>
            <span>GST No. {brand.gstNumber}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <Link href="/terms-and-conditions" className="hover:text-white transition-colors">Terms &amp; Conditions</Link>
            <Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/disclaimer" className="hover:text-white transition-colors">Disclaimer</Link>
          </div>
        </div>
      </Container>

      <div
        aria-hidden="true"
        className="select-none pointer-events-none font-display font-bold tracking-[0.18em] uppercase text-[clamp(2.4rem,9.5vw,8rem)] leading-[0.85] text-white/[0.035] text-center overflow-hidden pt-2 pb-1 whitespace-nowrap"
      >
        TRAVELINKEDD
      </div>
    </footer>
  );
}
