
import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const IMAGE_BUCKET = 'product-images';

const TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ name: string }> }
) {
  const { name } = await ctx.params;

  // Vérifier le nom et l'extension du fichier.
  const match = /^[a-f0-9-]{36}\.(jpg|png|webp)$/i.exec(name);

  if (!match) {
    return new NextResponse('Not found', { status: 404 });
  }

  try {
    // Télécharger l'image depuis le bucket privé Supabase.
    const { data, error } = await supabaseAdmin.storage
      .from(IMAGE_BUCKET)
      .download(name);

    if (error || !data) {
      return new NextResponse('Not found', { status: 404 });
    }

    // Retourner l'image au navigateur.
    const buffer = await data.arrayBuffer();

    return new Response(buffer, {
      status: 200,
      headers: {
        'Content-Type': TYPES[match[1].toLowerCase()],
        'Content-Length': String(buffer.byteLength),
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    console.error('Erreur lors du chargement de l’image :', error);

    return new NextResponse('Internal server error', { status: 500 });
  }
}
