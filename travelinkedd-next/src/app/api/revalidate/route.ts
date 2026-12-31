import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';

function corsHeaders(): HeadersInit {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-revalidate-secret',
  };
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders() });
}

export async function POST(req: Request) {
  const configuredSecret = process.env.REVALIDATE_SECRET?.trim();
  if (configuredSecret) {
    const headerSecret = req.headers.get('x-revalidate-secret')?.trim();
    const authHeader = req.headers.get('authorization')?.trim();
    const bearer = authHeader?.toLowerCase().startsWith('bearer ')
      ? authHeader.slice(7).trim()
      : undefined;
    if (headerSecret !== configuredSecret && bearer !== configuredSecret) {
      return NextResponse.json(
        { ok: false, revalidated: false, error: 'Unauthorized' },
        { status: 401, headers: corsHeaders() }
      );
    }
  }

  try {
    revalidatePath('/', 'layout');
    return NextResponse.json(
      { ok: true, revalidated: true, timestamp: new Date().toISOString() },
      { status: 200, headers: corsHeaders() }
    );
  } catch {
    return NextResponse.json(
      { ok: false, revalidated: false },
      { status: 500, headers: corsHeaders() }
    );
  }
}
