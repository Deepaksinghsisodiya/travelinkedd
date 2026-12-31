import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Mail, Phone, MapPin } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { getDefaultSiteConfig, type LiveSiteData } from '@/lib/site-defaults';
import { NewsletterForm } from '@/components/forms/NewsletterForm';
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
    <footer className="bg-[#0B141A] text-[#FAF7F2] border-t border-white/10">
      <Container className="py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <Link href="/" className="inline-block relative h-10 w-44">
              <Image
                src="/images/logo/logo-travelinkedd.svg"
                alt={`${brand.name} Expeditions`}
                fill
                className="object-contain object-left brightness-0 invert"
              />
            </Link>
            <p className="text-sm text-white/70 leading-relaxed max-w-sm">
              {brand.description}
            </p>
            <div className="inline-block rounded-full border border-[#E5A13B]/40 bg-[#0F1E26] px-4 py-1.5 text-[11px] font-medium text-[#E5A13B]">
              {brand.partnerBadge}
            </div>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={brand.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="p-2.5 rounded-full border border-white/15 hover:border-[#D47422] hover:bg-[#D47422] transition-colors"
              >
                <InstagramIcon className="h-4 w-4" />
              </a>
              <a
                href={brand.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="p-2.5 rounded-full border border-white/15 hover:border-[#D47422] hover:bg-[#D47422] transition-colors"
              >
                <FacebookIcon className="h-4 w-4" />
              </a>
              <a
                href={brand.social.youtube}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="p-2.5 rounded-full border border-white/15 hover:border-[#D47422] hover:bg-[#D47422] transition-colors"
              >
                <YoutubeIcon className="h-4 w-4" />
              </a>
              <a
                href={brand.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="p-2.5 rounded-full border border-white/15 hover:border-[#D47422] hover:bg-[#D47422] transition-colors"
              >
                <LinkedinIcon className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Expeditions */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#E5A13B]">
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

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#E5A13B]">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/upcoming-tours" className="hover:text-white transition-colors">Upcoming Tours</Link></li>
              <li><Link href="/travel-memories" className="hover:text-white transition-colors">Travel Memories</Link></li>
              <li><Link href="/tour-glimpses" className="hover:text-white transition-colors">Tour Glimpses</Link></li>
              <li><Link href="/faqs" className="hover:text-white transition-colors">FAQs</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          {/* Contact & Single Newsletter */}
          <div className="lg:col-span-4 space-y-5">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#E5A13B]">
              New Delhi Office &amp; Updates
            </h3>
            <div className="space-y-2.5 text-sm text-white/75">
              <p className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#D47422] shrink-0 mt-1" />
                <span>{brand.contact.address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#D47422] shrink-0" />
                <a href={`tel:${brand.contact.phone}`} className="hover:text-white">
                  {brand.contact.phone}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#D47422] shrink-0" />
                <a href={`mailto:${brand.contact.email}`} className="hover:text-white">
                  {brand.contact.email}
                </a>
              </p>
            </div>
            <div className="pt-1">
              <p className="text-xs text-white/65 mb-2">
                Get 2027 departure announcements directly:
              </p>
              <NewsletterForm dark />
            </div>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-white/55">
          <div className="flex flex-wrap items-center gap-4">
            <span>© {brand.legalName} | 2026</span>
            <span>GST No. {brand.gstNumber}</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/terms-and-conditions" className="hover:text-white transition-colors">Terms &amp; Conditions</Link>
            <Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/disclaimer" className="hover:text-white transition-colors">Disclaimer</Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
