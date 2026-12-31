import { NextResponse } from 'next/server';
import { bookingSchema } from '@/lib/validations';
import { fetchBackendJson, type PublicSubmissionResponse } from '@/lib/backend-api';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = bookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid booking details' },
        { status: 400 }
      );
    }

    const res = await fetchBackendJson<PublicSubmissionResponse>('/public/bookings/request', {
      method: 'POST',
      body: JSON.stringify({
        ...parsed.data,
        departureId: parsed.data.departureId || null,
      }),
    });

    if (res.status === 0) {
      return NextResponse.json(
        {
          error: 'Travelinkedd reservation server is unreachable. Start Travelinkedd.API or message us on WhatsApp.',
        },
        { status: 503 }
      );
    }

    if (!res.data?.success) {
      return NextResponse.json(
        { error: res.errorDetail || 'Booking request could not be processed' },
        { status: res.status || 400 }
      );
    }

    return NextResponse.json(res.data.data, { status: res.status });
  } catch {
    return NextResponse.json({ error: 'Invalid request payload' }, { status: 400 });
  }
}
