import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { Mail, MapPin, Phone, MessageCircle } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { SectionHeading } from '@/components/shared/SectionHeading';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { getLiveSiteConfig } from '@/lib/live-catalog';
import { getDefaultSiteConfig } from '@/lib/site-defaults';
import { formatWhatsAppUrl } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Contact Us',
  description:
    'Contact Travelinkedd Expeditions in New Delhi or connect with our international representatives in UK, Netherlands, USA, New Zealand, Australia, and Nepal.',
};

async function LiveContactContent() {
  const site = await getLiveSiteConfig();
  const brand = site.brand;
  const waIndia = formatWhatsAppUrl(
    brand.contact.whatsappIndia,
    `Hi ${brand.name}, I have a query regarding your expeditions.`
  );

  return (
    <div className="pt-36 pb-24 bg-[#F8F6F1]">
      <Container className="space-y-16">
        <SectionHeading
          eyebrow="Get in Touch"
          title="Let Us Plan Your Travel Experience"
          description="Reach out for upcoming batch availability, custom private itineraries, corporate offsites, or motorcycle/4x4 rental queries."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 bg-white border border-[#DDD6C9] p-6 sm:p-10">
            <h2 className="font-display text-2xl font-medium mb-6">Send an Enquiry</h2>
            <EnquiryForm />
          </div>

          <aside className="lg:col-span-5 space-y-6">
            <div className="bg-[#14241B] text-[#F8F6F1] p-8 space-y-5">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#D9922B]">
                Contact Information
              </p>
              <h3 className="font-display text-2xl font-medium">
                {brand.founder.name} ({brand.founder.alias})
              </h3>
              <div className="space-y-3 text-sm text-[#F8F6F1]/80">
                <p className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-[#D9922B] shrink-0" />
                  <a href={`tel:${brand.contact.phone}`} className="hover:text-white">
                    {brand.contact.phone}
                  </a>
                </p>
                <p className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-[#D9922B] shrink-0" />
                  <a href={`mailto:${brand.contact.email}`} className="hover:text-white">
                    {brand.contact.email} / {brand.contact.supportEmail}
                  </a>
                </p>
                <p className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-[#D9922B] shrink-0 mt-1" />
                  <span>{brand.contact.address}</span>
                </p>
              </div>
              <a
                href={waIndia}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#C85A28] hover:bg-[#AD491D] text-white px-5 py-3 text-xs font-semibold tracking-[0.14em] uppercase transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp
              </a>
            </div>

            <div className="bg-white border border-[#DDD6C9] p-6 space-y-4">
              <h3 className="font-display text-lg font-medium">International Representatives</h3>
              <div className="divide-y divide-[#DDD6C9]/60 text-sm">
                {site.associates.slice(1).map((a) => (
                  <div key={a.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-[#141714]">{a.name}</p>
                      <p className="text-xs text-[#525852]">
                        {[a.city, a.country].filter(Boolean).join(', ')}
                      </p>
                    </div>
                    <span className="text-xs text-[#C85A28] font-medium">{a.phone}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </Container>
    </div>
  );
}

export default function ContactPage() {
  getDefaultSiteConfig();
  return (
    <Suspense
      fallback={
        <div className="pt-36 pb-24 bg-[#F8F6F1]">
          <Container>
            <SectionHeading eyebrow="Get in Touch" title="Let Us Plan Your Travel Experience" />
          </Container>
        </div>
      }
    >
      <LiveContactContent />
    </Suspense>
  );
}
