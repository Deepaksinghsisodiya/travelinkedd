import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { journalPosts } from '@/data/journal';
import { getLiveJournalPostBySlug } from '@/lib/live-catalog';
import { Container } from '@/components/atoms/Container';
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
    <Suspense fallback={<div className="min-h-screen bg-[#F8F6F1] pt-36" />}>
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
    <article className="pt-36 pb-24 bg-[#F8F6F1]">
      <Container className="max-w-3xl space-y-8">
        <div className="space-y-4">
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#C85A28]">
            {post.category} • {post.date} • {post.readTime}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-medium leading-tight">
            {post.title}
          </h1>
          <p className="text-sm text-[#525852]">By {post.author}</p>
        </div>

        <div className="relative aspect-[16/9] overflow-hidden border border-[#DDD6C9] bg-[#14241B]">
          <Image src={post.image} alt={post.title} fill priority className="object-cover" />
        </div>

        <div className="space-y-5 text-base text-[#141714]/85 leading-relaxed">
          {post.content.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        <div className="pt-8 border-t border-[#DDD6C9] flex flex-wrap gap-4">
          <Button href="/expeditions" variant="primary">
            Explore Expeditions
          </Button>
          <Button href="/journal" variant="outline">
            Back to Journal
          </Button>
        </div>
      </Container>
    </article>
  );
}
