
import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { getDB, insertOrder } from '@/lib/db';
import { unitPrice } from '@/lib/format';
import { orderMessage, waLink } from '@/lib/whatsapp';
import type { Order, OrderItem } from '@/lib/types';

export const dynamic = 'force-dynamic';

type Body = {
  name?: unknown;
  phone?: unknown;
  city?: unknown;
  district?: unknown;
  acceptDelivery?: unknown;
  items?: unknown;
};

export async function POST(req: Request) {
  const number = process.env.WHATSAPP_NUMBER;

  if (!number) {
    return NextResponse.json(
      { error: 'La boutique n’est pas encore configurée.' },
      { status: 500 }
    );
  }

  let body: Body;

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 });
  }

  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 60) : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim().slice(0, 30) : '';
  const digits = phone.replace(/\D/g, '');

  if (name.length < 2) {
    return NextResponse.json({ error: 'Indiquez votre prénom.' }, { status: 400 });
  }

  if (digits.length < 8 || digits.length > 15 || !/^[\d\s+().-]+$/.test(phone)) {
    return NextResponse.json(
      { error: 'Indiquez un numéro valide (8 à 15 chiffres).' },
      { status: 400 }
    );
  }

  const city = typeof body.city === 'string' ? body.city.trim().slice(0, 60) : '';
  const district = typeof body.district === 'string' ? body.district.trim().slice(0, 80) : '';

  if (city.length < 2) {
    return NextResponse.json({ error: 'Indiquez votre ville.' }, { status: 400 });
  }

  if (district.length < 2) {
    return NextResponse.json(
      { error: 'Indiquez votre quartier de livraison.' },
      { status: 400 }
    );
  }

  if (body.acceptDelivery !== true) {
    return NextResponse.json(
      { error: 'Cochez la case pour confirmer que la livraison est à votre charge.' },
      { status: 400 }
    );
  }

  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 50) {
    return NextResponse.json({ error: 'Votre panier est vide.' }, { status: 400 });
  }

  const wanted = body.items.map((item: unknown) => {
    const value = item as { id?: unknown; qty?: unknown } | null;

    return {
      id: String(value?.id ?? ''),
      qty: Math.min(99, Math.max(1, Math.floor(Number(value?.qty) || 0))),
    };
  });

  try {
    const db = await getDB();
    const items: OrderItem[] = [];

    // Les prix sont toujours relus depuis Supabase.
    for (const wantedItem of wanted) {
      const product = db.products.find((p) => p.id === wantedItem.id);

      if (!product) {
        return NextResponse.json(
          {
            error:
              'Un produit de votre panier n’est plus disponible. Rouvrez le panier et réessayez.',
          },
          { status: 409 }
        );
      }

      items.push({
        productId: product.id,
        name: product.name,
        qty: wantedItem.qty,
        unit: unitPrice(product),
      });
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
      total: items.reduce((sum, item) => sum + item.unit * item.qty, 0),
      status: 'pending',
    };

    await insertOrder(order);

    return NextResponse.json({
      url: waLink(number, orderMessage(order)),
      ref: order.ref,
    });
  } catch (error) {
    console.error('Erreur lors de la création de la commande :', error);

    return NextResponse.json(
      { error: 'Impossible d’enregistrer votre commande. Veuillez réessayer.' },
      { status: 500 }
    );
  }
}
