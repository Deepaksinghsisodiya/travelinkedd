import { NextResponse } from 'next/server';
import {
  fetchBackendJson,
  type PublicExpeditionDetailDto,
  type PublicUpcomingTourDto,
} from '@/lib/backend-api';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get('slug');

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

  const upcomingRes = await fetchBackendJson<PublicUpcomingTourDto[]>('/public/upcoming-tours', {
    cache: 'no-store',
  });
  return NextResponse.json({
    live: Boolean(upcomingRes.data?.success),
    upcomingTours: upcomingRes.data?.data ?? [],
  });
}
