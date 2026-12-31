import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { journalPosts } from '@/data/journal';
import { getLiveJournalPostBySlug } from '@/lib/live-catalog';
import { Container } from '@/components/atoms/Container';
import { Button } from '@/components/atoms/Button';
import { isDynamicMediaUrl } from '@/lib/utils';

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
    <article className="pt-20 md:pt-28 lg:pt-30 pb-10 sm:pb-14 lg:pb-16 bg-[#F4F0E8]">
      <Container className="max-w-3xl space-y-6 sm:space-y-8">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-[#525E58]">
            <li><Link href="/" className="hover:text-[#121A17]">Home</Link></li>
            <li><ChevronRight className="h-3 w-3 opacity-60" /></li>
            <li><Link href="/journal" className="hover:text-[#121A17]">Journal</Link></li>
            <li><ChevronRight className="h-3 w-3 opacity-60" /></li>
            <li className="text-[#BE5224] truncate max-w-[200px] sm:max-w-xs">{post.category}</li>
          </ol>
        </nav>

        <header className="space-y-3.5">
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#BE5224]">
            {post.category} • {post.date} • {post.readTime}
          </p>
          <h1 className="font-display text-2xl min-[375px]:text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#121A17] leading-tight">
            {post.title}
          </h1>
          <p className="text-sm text-[#525E58] pt-1 border-t border-[#E2DAD0]">
            Written by <span className="font-semibold text-[#121A17]">{post.author}</span>
          </p>
        </header>

        <div className="relative aspect-[16/9] rounded-2xl overflow-hidden border border-[#E2DAD0] bg-[#0C1512] shadow-[0_14px_34px_-16px_rgba(14,28,23,0.22)]">
          <Image
            src={post.image}
            alt={post.title}
            fill
            priority
            unoptimized={isDynamicMediaUrl(post.image)}
            sizes="(max-width: 768px) 100vw, 768px"
            className="object-cover"
          />
        </div>

        <div className="bg-white border border-[#E2DAD0] rounded-2xl p-5 sm:p-8 space-y-5 text-sm sm:text-base text-[#121A17]/85 leading-relaxed">
          {post.content.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        <div className="bg-[#0C1512] text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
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
      </Container>
    </article>
  );
}
