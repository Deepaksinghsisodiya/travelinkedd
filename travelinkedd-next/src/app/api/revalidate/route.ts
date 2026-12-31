import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';

function corsHeaders(): HeadersInit {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders() });
}

export async function POST() {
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
