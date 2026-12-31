import { NextResponse } from 'next/server';
import { getBackendApiBaseUrl } from '@/lib/backend-api';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!id) {
    return new NextResponse('Missing media id', { status: 400 });
  }

  try {
    const res = await fetch(`${getBackendApiBaseUrl()}/public/media/${encodeURIComponent(id)}`, {
      cache: 'no-store',
    });
    if (!res.ok || !res.body) {
      return new NextResponse('Media not found', { status: res.status || 404 });
    }

    const headers = new Headers();
    headers.set('Content-Type', res.headers.get('Content-Type') || 'application/octet-stream');
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    return new NextResponse(res.body, { status: 200, headers });
  } catch {
    return new NextResponse('Media service unavailable', { status: 503 });
  }
}
