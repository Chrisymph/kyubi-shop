import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { mutate } from '@/lib/db';
import { unitPrice } from '@/lib/format';
import { orderMessage, waLink } from '@/lib/whatsapp';
import type { Order } from '@/lib/types';

export const dynamic = 'force-dynamic';

type Body = { name?: unknown; phone?: unknown; city?: unknown; district?: unknown; acceptDelivery?: unknown; items?: unknown };

export async function POST(req: Request) {
  const number = process.env.WHATSAPP_NUMBER;
  if (!number) return NextResponse.json({ error: 'La boutique n’est pas encore configurée.' }, { status: 500 });

  let body: Body;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 }); }

  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 60) : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim().slice(0, 30) : '';
  const digits = phone.replace(/\D/g, '');
  if (name.length < 2) return NextResponse.json({ error: 'Indiquez votre prénom.' }, { status: 400 });
  if (digits.length < 8 || digits.length > 15 || !/^[\d\s+().-]+$/.test(phone))
    return NextResponse.json({ error: 'Indiquez un numéro valide (8 à 15 chiffres).' }, { status: 400 });
  const city = typeof body.city === 'string' ? body.city.trim().slice(0, 60) : '';
  const district = typeof body.district === 'string' ? body.district.trim().slice(0, 80) : '';
  if (city.length < 2) return NextResponse.json({ error: 'Indiquez votre ville.' }, { status: 400 });
  if (district.length < 2) return NextResponse.json({ error: 'Indiquez votre quartier de livraison.' }, { status: 400 });
  if (body.acceptDelivery !== true) return NextResponse.json({ error: 'Cochez la case pour confirmer que la livraison est à votre charge.' }, { status: 400 });
  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 50)
    return NextResponse.json({ error: 'Votre panier est vide.' }, { status: 400 });

  const wanted = body.items.map((i: { id?: unknown; qty?: unknown }) => ({
    id: String(i?.id ?? ''),
    qty: Math.min(99, Math.max(1, Math.floor(Number(i?.qty) || 0))),
  }));

  const result = await mutate((db) => {
    // Les prix sont relus côté serveur : on ne fait jamais confiance au navigateur.
    const items = [];
    for (const w of wanted) {
      const p = db.products.find((x) => x.id === w.id);
      if (!p) return { error: 'Un produit de votre panier n’est plus disponible. Rouvrez le panier et réessayez.' };
      items.push({ productId: p.id, name: p.name, qty: w.qty, unit: unitPrice(p) });
    }
    const id = randomUUID();
    const order: Order = {
      id,
      ref: id.slice(0, 6).toUpperCase(),
      createdAt: new Date().toISOString(),
      name,
      phone,
      city,
      district,
      deliveryAccepted: true,
      items,
      total: items.reduce((s, i) => s + i.unit * i.qty, 0),
      status: 'pending',
    };
    db.orders.push(order);
    return { order };
  });

  if ('error' in result) return NextResponse.json({ error: result.error }, { status: 409 });
  return NextResponse.json({ url: waLink(number, orderMessage(result.order)), ref: result.order.ref });
}
