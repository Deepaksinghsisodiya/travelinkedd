import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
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
      <article className="group bg-white border border-[#E2DAD0] hover:border-[#BE5224]/45 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-[0_10px_28px_-14px_rgba(14,28,23,0.12)] transition-all duration-300">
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
        </Link>
        <div className="lg:col-span-5 p-5 sm:p-8 flex flex-col justify-between gap-5">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#BE5224]">
              Featured • {featured.category} • {featured.date}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold mt-2.5 text-[#121A17] group-hover:text-[#BE5224] transition-colors leading-snug">
              <Link href={`/journal/${featured.slug}`}>{featured.title}</Link>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#525E58] leading-relaxed">
              {featured.excerpt}
            </p>
          </div>
          <div className="pt-4 border-t border-[#E2DAD0] flex items-center justify-between text-xs">
            <span className="text-[#525E58]">{featured.readTime}</span>
            <Link
              href={`/journal/${featured.slug}`}
              className="inline-flex items-center gap-1 font-semibold tracking-[0.12em] uppercase text-[#BE5224] hover:text-[#121A17]"
            >
              Read Dispatch <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </article>

      {/* Remaining Dispatches */}
      {rest.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {rest.map((post) => (
            <article
              key={post.id}
              className="group bg-white border border-[#E2DAD0] hover:border-[#BE5224]/50 rounded-2xl overflow-hidden flex flex-col shadow-[0_10px_28px_-14px_rgba(14,28,23,0.12)] hover:shadow-[0_22px_44px_-16px_rgba(14,28,23,0.2)] hover:-translate-y-1 transition-all duration-300"
            >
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
                  <p className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#BE5224]">
                    {post.category} • {post.date} • {post.readTime}
                  </p>
                  <h2 className="font-display text-lg sm:text-xl font-semibold mt-2 text-[#121A17] group-hover:text-[#BE5224] transition-colors leading-snug">
                    <Link href={`/journal/${post.slug}`}>{post.title}</Link>
                  </h2>
                  <p className="mt-2.5 text-sm text-[#525E58] line-clamp-2 leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>
                <Link
                  href={`/journal/${post.slug}`}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#0C1512] group-hover:text-[#BE5224]"
                >
                  Read Dispatch <ArrowUpRight className="h-4 w-4 text-[#BE5224]" />
                </Link>
              </div>
            </article>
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

      <section className="py-8 sm:py-12 lg:py-14">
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
