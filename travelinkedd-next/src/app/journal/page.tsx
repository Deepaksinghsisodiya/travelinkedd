import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { Reveal } from '@/components/animations/Reveal';
import { PageBanner } from '@/components/shared/PageBanner';
import { getLiveJournalPosts } from '@/lib/live-catalog';
import { isDynamicMediaUrl } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Expedition Journal',
  description:
    'Field notes, winter 4x4 prep guides, and route dispatches from Travelinkedd Expeditions.',
};

async function LiveJournalList() {
  const posts = await getLiveJournalPosts();
  const [featured, ...rest] = posts;

  if (!featured) {
    return (
      <div className="p-8 bg-white border border-[#E2DAD0] rounded-2xl text-sm text-[#525E58]">
        No journal dispatches published yet.
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Featured Lead Dispatch */}
      <Reveal>
        <article className="group bg-white border border-[#E2DAD0] hover:border-[#BE5224]/50 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-[0_14px_34px_-16px_rgba(14,28,23,0.16)] transition-all duration-300">
          <div className="lg:col-span-12 h-[2px] w-full bg-gradient-to-r from-[#BE5224] via-[#D6A24C] to-[#174233]" />
          <Link
            href={`/journal/${featured.slug}`}
            className="relative lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:min-h-[340px] bg-[#0C1512] overflow-hidden block"
          >
            <Image
              src={featured.image}
              alt={featured.title}
              fill
              unoptimized={isDynamicMediaUrl(featured.image)}
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <span className="absolute top-4 left-4 rounded-full bg-[#08100D]/76 backdrop-blur-md border border-white/16 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#E8BE72]">
              Featured Dispatch
            </span>
          </Link>
          <div className="lg:col-span-5 p-5 sm:p-8 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center gap-2.5 mb-2.5">
                <span className="h-[2px] w-6 rounded-full bg-[#BE5224] shrink-0" />
                <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#BE5224]">
                  {featured.category} • {featured.date}
                </p>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#121A17] group-hover:text-[#BE5224] transition-colors leading-snug">
                <Link href={`/journal/${featured.slug}`}>{featured.title}</Link>
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#525E58] leading-relaxed">
                {featured.excerpt}
              </p>
            </div>
            <div className="pt-4 border-t border-[#E2DAD0] flex items-center justify-between text-xs">
              <span className="text-[#525E58] font-medium">{featured.readTime}</span>
              <Link
                href={`/journal/${featured.slug}`}
                className="inline-flex items-center gap-2 font-semibold tracking-[0.12em] uppercase text-[#BE5224] hover:text-[#121A17]"
              >
                Read Dispatch
                <span className="h-8 w-8 rounded-full bg-[#F4F0E8] group-hover:bg-[#BE5224] group-hover:text-white inline-flex items-center justify-center transition-colors">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </Link>
            </div>
          </div>
        </article>
      </Reveal>

      {/* Remaining Dispatches */}
      {rest.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {rest.map((post, idx) => (
            <Reveal key={post.id} delay={Math.min(idx * 0.06, 0.24)}>
              <article className="group h-full bg-white border border-[#E2DAD0] hover:border-[#BE5224]/50 rounded-2xl overflow-hidden flex flex-col shadow-[0_12px_28px_-14px_rgba(14,28,23,0.14)] hover:shadow-[0_22px_44px_-16px_rgba(14,28,23,0.22)] hover:-translate-y-1 transition-all duration-300">
                <Link href={`/journal/${post.slug}`} className="relative aspect-[16/10] bg-[#0C1512] overflow-hidden">
                  <Image
                    src={post.image}
                    alt={post.title}
                    fill
                    unoptimized={isDynamicMediaUrl(post.image)}
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </Link>
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="h-[2px] w-5 rounded-full bg-[#BE5224] shrink-0" />
                      <p className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#BE5224]">
                        {post.category} • {post.date} • {post.readTime}
                      </p>
                    </div>
                    <h2 className="font-display text-lg sm:text-xl font-semibold text-[#121A17] group-hover:text-[#BE5224] transition-colors leading-snug">
                      <Link href={`/journal/${post.slug}`}>{post.title}</Link>
                    </h2>
                    <p className="mt-2.5 text-sm text-[#525E58] break-words leading-relaxed">
                      {post.excerpt}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#E2DAD0]/80 flex items-center justify-between">
                    <Link
                      href={`/journal/${post.slug}`}
                      className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#0C1512] group-hover:text-[#BE5224]"
                    >
                      Read Dispatch
                      <span className="h-7 w-7 rounded-full bg-[#F4F0E8] group-hover:bg-[#BE5224] group-hover:text-white inline-flex items-center justify-center transition-colors">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </Link>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}

export default function JournalPage() {
  return (
    <div className="bg-[#F4F0E8]">
      <PageBanner
        image="/images/expeditions/nepal-aerial.jpg"
        imageAlt="Nepal mountain landscape aerial view"
        eyebrow="Field Dispatches"
        title="The Travelinkedd Journal"
        description="Preparation insights, route notes, and stories from high-altitude passes across India, Bhutan, and Kyrgyzstan."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Journal' }]}
      />

      <section className="section-py bg-topo-light">
        <Container>
          <Suspense
            fallback={
              <div className="p-8 bg-white border border-[#E2DAD0] rounded-2xl text-sm text-[#525E58]">
                Loading dispatches...
              </div>
            }
          >
            <LiveJournalList />
          </Suspense>
        </Container>
      </section>
    </div>
  );
}
