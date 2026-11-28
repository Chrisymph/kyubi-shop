
import path from 'path';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import type { DB, Product, Order, OrderStatus } from './types';

// Conservé temporairement pour l'ancien système d'images.
// Nous migrerons les images vers Supabase Storage ensuite.
export const DATA_DIR = path.join(process.cwd(), 'data');

export async function getDB(): Promise<DB> {
  const [productsResult, ordersResult, visitsResult] = await Promise.all([
    supabaseAdmin.from('products').select('*').order('createdAt', { ascending: false }),
    supabaseAdmin.from('orders').select('*').order('createdAt', { ascending: true }),
    supabaseAdmin.from('visits').select('*'),
  ]);

  if (productsResult.error) throw productsResult.error;
  if (ordersResult.error) throw ordersResult.error;
  if (visitsResult.error) throw visitsResult.error;

  const products: Product[] = (productsResult.data ?? []).map((p) => ({
    id: p.id,
    name: p.name,
    category: p.category,
    price: Number(p.price),
    promo: Number(p.promo),
    image: p.image ?? undefined,
    createdAt: p.createdAt,
  }));

  const orders: Order[] = (ordersResult.data ?? []).map((o) => ({
    id: o.id,
    ref: o.ref,
    createdAt: o.createdAt,
    name: o.name,
    phone: o.phone,
    city: o.city,
    district: o.district,
    deliveryAccepted: o.deliveryAccepted,
    items: o.items,
    total: Number(o.total),
    status: o.status,
  }));

  const visits: Record<string, number> = {};
  for (const visit of visitsResult.data ?? []) {
    visits[visit.month] = Number(visit.count);
  }

  return { products, orders, visits };
}

export async function insertProduct(product: Product) {
  const { error } = await supabaseAdmin.from('products').insert(product);
  if (error) throw error;
}

export async function updateProduct(
  id: string,
  values: Pick<Product, 'name' | 'category' | 'price' | 'promo'> & { image?: string }
) {
  const { error } = await supabaseAdmin
    .from('products')
    .update(values)
    .eq('id', id);

  if (error) throw error;
}

export async function updateProductPromo(id: string, promo: number) {
  const { error } = await supabaseAdmin
    .from('products')
    .update({ promo })
    .eq('id', id);

  if (error) throw error;
}

export async function removeProduct(id: string) {
  const { error } = await supabaseAdmin
    .from('products')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

export async function insertOrder(order: Order) {
  const { error } = await supabaseAdmin.from('orders').insert(order);
  if (error) throw error;
}

// Une commande ne change d'état qu'une seule fois : de « en attente » vers « confirmée » ou « annulée ».
// Le filtre .eq('status', 'pending') est appliqué directement en base : même deux clics simultanés
// ou une requête forgée ne peuvent pas modifier une commande déjà traitée.
export async function updateOrderStatus(id: string, status: Exclude<OrderStatus, 'pending'>) {
  const { data, error } = await supabaseAdmin
    .from('orders')
    .update({ status })
    .eq('id', id)
    .eq('status', 'pending')
    .select('id');

  if (error) throw error;
  return (data?.length ?? 0) > 0;
}

export async function incrementVisit(month: string) {
  const { error } = await supabaseAdmin.rpc('increment_visit', {
    p_month: month,
  });

  if (error) throw error;
}
