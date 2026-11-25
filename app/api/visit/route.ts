
import { NextResponse } from 'next/server';
import { incrementVisit } from '@/lib/db';
import { monthKey } from '@/lib/format';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const ua = req.headers.get('user-agent') || '';

  if (!ua || /bot|crawl|spider|slurp|headless|preview/i.test(ua)) {
    return new NextResponse(null, { status: 204 });
  }

  try {
    const key = monthKey(new Date());
    await incrementVisit(key);

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error('Erreur lors du comptage des visites :', error);

    return NextResponse.json(
      { error: 'Impossible de comptabiliser la visite.' },
      { status: 500 }
    );
  }
}
