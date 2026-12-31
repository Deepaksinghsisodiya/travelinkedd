import { NextResponse } from 'next/server';
import { newsletterSchema } from '@/lib/validations';
import { fetchBackendJson } from '@/lib/backend-api';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
    }

    const res = await fetchBackendJson<{ subscribed: boolean; email: string }>('/public/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email: parsed.data.email }),
    });

    if (res.status === 0) {
      return NextResponse.json(
        { error: 'Newsletter backend server is currently offline.' },
        { status: 503 }
      );
    }

    if (!res.data?.success) {
      return NextResponse.json({ error: res.errorDetail || 'Subscription failed' }, { status: res.status || 400 });
    }

    return NextResponse.json({ ok: true, email: parsed.data.email });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
