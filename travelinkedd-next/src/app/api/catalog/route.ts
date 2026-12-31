import { NextResponse } from 'next/server';
import {
  fetchBackendJson,
  toNextExpeditionSlug,
  type PublicExpeditionDetailDto,
  type PublicExpeditionSummaryDto,
  type PublicUpcomingTourDto,
} from '@/lib/backend-api';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get('slug');
  const list = searchParams.get('list');

  if (slug) {
    const res = await fetchBackendJson<PublicExpeditionDetailDto>(
      `/public/expeditions/${encodeURIComponent(slug)}`,
      { cache: 'no-store' }
    );
    return NextResponse.json({
      live: Boolean(res.data?.success),
      departures: res.data?.data?.departures ?? [],
      price: res.data?.data?.basePrice ?? null,
      currency: res.data?.data?.currency ?? 'INR',
      isPriceOnRequest: res.data?.data?.isPriceOnRequest ?? true,
    });
  }

  if (list === 'expeditions') {
    const expsRes = await fetchBackendJson<PublicExpeditionSummaryDto[]>('/public/expeditions', {
      cache: 'no-store',
    });
    const options = (expsRes.data?.data ?? []).map((e) => ({
      slug: toNextExpeditionSlug(e.slug),
      title: e.name,
      duration: `${e.durationDays} Days / ${e.durationNights} Nights`,
      nextDepartureLabel: e.nextDepartureLabel || 'On Request',
    }));
    return NextResponse.json({ live: Boolean(expsRes.data?.success), expeditions: options });
  }

  const upcomingRes = await fetchBackendJson<PublicUpcomingTourDto[]>('/public/upcoming-tours', {
    cache: 'no-store',
  });
  return NextResponse.json({
    live: Boolean(upcomingRes.data?.success),
    upcomingTours: upcomingRes.data?.data ?? [],
  });
}
