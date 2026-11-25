import { NextResponse } from 'next/server';
import { mutate } from '@/lib/db';
import { monthKey } from '@/lib/format';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const ua = req.headers.get('user-agent') || '';
  if (!ua || /bot|crawl|spider|slurp|headless|preview/i.test(ua)) return new NextResponse(null, { status: 204 });
  const key = monthKey(new Date());
  await mutate((db) => { db.visits[key] = (db.visits[key] || 0) + 1; });
  return new NextResponse(null, { status: 204 });
}
