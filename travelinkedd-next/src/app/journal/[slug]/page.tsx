import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { journalPosts } from '@/data/journal';
import { getLiveJournalPostBySlug } from '@/lib/live-catalog';
import { Container } from '@/components/atoms/Container';
import { Reveal } from '@/components/animations/Reveal';
import { PageBanner } from '@/components/shared/PageBanner';
import { Button } from '@/components/atoms/Button';

export function generateStaticParams() {
  return journalPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = journalPosts.find((p) => p.slug === slug);
  if (!post) return { title: 'Article Not Found' };
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: { images: [{ url: post.image }] },
  };
}

export default function JournalArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F4F0E8] pt-20 md:pt-28 lg:pt-30" />}>
      <JournalArticleContent params={params} />
    </Suspense>
  );
}

async function JournalArticleContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getLiveJournalPostBySlug(slug);
  if (!post) notFound();

  return (
    <div className="bg-[#F4F0E8]">
      <PageBanner
        image={post.image}
        imageAlt={post.title}
        eyebrow={`${post.category} • ${post.date} • ${post.readTime}`}
        badge={`By ${post.author}`}
        title={post.title}
        description={post.excerpt}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Journal', href: '/journal' },
          { label: post.category },
        ]}
      />

      <article className="section-py bg-topo-light">
        <Container className="max-w-3xl space-y-6 sm:space-y-8">
          <Reveal>
            <div className="bg-white border border-[#E2DAD0] rounded-2xl overflow-hidden shadow-[0_14px_34px_-18px_rgba(14,28,23,0.14)]">
              <div
                aria-hidden="true"
                className="h-[2px] w-full bg-gradient-to-r from-[#BE5224] via-[#D6A24C] to-[#174233]"
              />
              <div className="p-5 sm:p-8 space-y-5 text-sm sm:text-base text-[#121A17]/85 leading-relaxed">
                {post.content.map((para, idx) => (
                  <p
                    key={idx}
                    className={idx === 0 ? 'text-base sm:text-lg text-[#121A17] font-medium leading-relaxed' : undefined}
                  >
                    {para}
                  </p>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="relative bg-[#0C1512] bg-topo-dark border border-white/10 text-white rounded-2xl overflow-hidden shadow-[0_18px_40px_-20px_rgba(12,21,18,0.42)]">
              <div
                aria-hidden="true"
                className="h-[2px] w-full bg-gradient-to-r from-[#BE5224] via-[#D6A24C] to-[#174233]"
              />
              <div className="p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D6A24C]">
                    Experience It Live
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-semibold mt-1">
                    Ready to Join an Expedition?
                  </h2>
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5 w-full sm:w-auto">
                  <Button href="/expeditions" variant="primary" size="sm" className="w-full sm:w-auto">
                    Explore Expeditions
                  </Button>
                  <Button href="/journal" variant="light" size="sm" className="w-full sm:w-auto">
                    <ArrowLeft className="h-3.5 w-3.5" />
                    All Dispatches
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </Container>
      </article>
    </div>
  );
}
