import React, { Suspense } from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { Container } from '@/components/atoms/Container';
import { SectionHeading } from '@/components/shared/SectionHeading';
import { getLiveJournalPosts } from '@/lib/live-catalog';

export const metadata: Metadata = {
  title: 'Expedition Journal',
  description:
    'Field notes, winter 4x4 prep guides, and route dispatches from Travelinkedd Expeditions.',
};

async function LiveJournalList() {
  const posts = await getLiveJournalPosts();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      {posts.map((post) => (
        <article
          key={post.id}
          className="group bg-white border border-[#DDD6C9] overflow-hidden flex flex-col"
        >
          <Link href={`/journal/${post.slug}`} className="relative aspect-[16/9] bg-[#14241B] overflow-hidden">
            <Image
              src={post.image}
              alt={post.title}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </Link>
          <div className="p-7 flex-1 flex flex-col justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#C85A28]">
                {post.category} • {post.date} • {post.readTime}
              </p>
              <h2 className="font-display text-2xl font-medium mt-2 text-[#141714] group-hover:text-[#C85A28] transition-colors">
                <Link href={`/journal/${post.slug}`}>{post.title}</Link>
              </h2>
              <p className="mt-3 text-sm text-[#525852] leading-relaxed">{post.excerpt}</p>
            </div>
            <Link
              href={`/journal/${post.slug}`}
              className="inline-flex items-center gap-1 text-xs font-semibold tracking-[0.14em] uppercase text-[#14241B]"
            >
              Read Dispatch <ArrowUpRight className="h-4 w-4 text-[#C85A28]" />
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function JournalPage() {
  return (
    <div className="pt-36 pb-24 bg-[#F8F6F1]">
      <Container className="space-y-12">
        <SectionHeading
          eyebrow="Field Dispatches"
          title="The Travelinkedd Journal"
          description="Preparation insights, route notes, and stories from high-altitude passes across India, Bhutan, and Kyrgyzstan."
        />
        <Suspense fallback={<div className="p-8 bg-white border border-[#DDD6C9]">Loading dispatches...</div>}>
          <LiveJournalList />
        </Suspense>
      </Container>
    </div>
  );
}
