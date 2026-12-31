import { NextResponse } from 'next/server';
import { fetchBackendJson, type PublicSubmissionResponse } from '@/lib/backend-api';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body || !body.email || !body.fullName) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const isBooking = body.type === 'booking_request';
    const endpoint = isBooking ? '/public/bookings/request' : '/public/enquiries';

    const payload = isBooking
      ? {
          expeditionSlug: body.expeditionSlug,
          departureId: body.departureId || null,
          departureDate: body.departureDate,
          adults: Number(body.adults) || 1,
          children: Number(body.children) || 0,
          roomPreference: body.roomPreference || 'Twin Sharing',
          vehiclePreference: body.vehiclePreference || 'Own Motorcycle / 4x4',
          fullName: body.fullName,
          email: body.email,
          country: body.country || 'India',
          phone: body.phone || '',
          specialRequirements: body.specialRequirements || null,
          additionalMessage: body.additionalMessage || null,
        }
      : {
          fullName: body.fullName,
          email: body.email,
          phone: body.phone || null,
          country: body.country || null,
          tourSlug: body.tourSlug || null,
          tourName: body.tourName || null,
          adults: Number(body.adults) || 1,
          children: Number(body.children) || 0,
          message: body.message || 'General enquiry from website',
        };

    const res = await fetchBackendJson<PublicSubmissionResponse>(endpoint, {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (res.status === 0) {
      return NextResponse.json(
        {
          error: 'Travelinkedd booking & CRM server is currently offline. Please try again or contact us on WhatsApp.',
        },
        { status: 503 }
      );
    }

    if (!res.data?.success) {
      return NextResponse.json(
        { error: res.errorDetail || 'Unable to submit enquiry' },
        { status: res.status || 400 }
      );
    }

    return NextResponse.json(res.data.data);
  } catch {
    return NextResponse.json({ error: 'Invalid request payload' }, { status: 400 });
  }
}
