'use server';
import { promises as fs } from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { DATA_DIR, mutate } from '@/lib/db';
import { endSession, isAdmin, startSession } from '@/lib/auth';
import type { OrderStatus } from '@/lib/types';

async function guard() {
  if (!(await isAdmin())) redirect('/studio/login');
}

const refresh = () => { revalidatePath('/'); revalidatePath('/studio', 'layout'); };

export async function loginAction(_prev: { error: string } | null, fd: FormData) {
  await new Promise((r) => setTimeout(r, 700)); // freine les essais en rafale
  const ok = await startSession(String(fd.get('password') || ''));
  if (!ok) return { error: 'Mot de passe incorrect, ou variables ADMIN_PASSWORD / SESSION_SECRET manquantes.' };
  redirect('/studio');
}

export async function logoutAction() {
  await endSession();
  redirect('/studio/login');
}

const EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

async function saveImage(file: File | null): Promise<string | undefined> {
  if (!file || file.size === 0) return undefined;
  const ext = EXT[file.type];
  if (!ext || file.size > 5 * 1024 * 1024) return undefined;
  const name = `${randomUUID()}.${ext}`;
  await fs.mkdir(path.join(DATA_DIR, 'uploads'), { recursive: true });
  await fs.writeFile(path.join(DATA_DIR, 'uploads', name), Buffer.from(await file.arrayBuffer()));
  return name;
}

async function removeImage(name?: string) {
  if (name) await fs.unlink(path.join(DATA_DIR, 'uploads', name)).catch(() => {});
}

export async function saveProduct(fd: FormData) {
  await guard();
  const id = String(fd.get('id') || '');
  const name = String(fd.get('name') || '').trim().slice(0, 80);
  const category = String(fd.get('category') || '').trim().slice(0, 40);
  const price = Math.max(0, Math.round(Number(fd.get('price')) || 0));
  const promo = Math.min(90, Math.max(0, Math.round(Number(fd.get('promo')) || 0)));
  if (!name || !category || price <= 0) return;
  const image = await saveImage(fd.get('image') as File | null);

  let oldImage: string | undefined;
  await mutate((db) => {
    const p = id ? db.products.find((x) => x.id === id) : undefined;
    if (p) {
      Object.assign(p, { name, category, price, promo });
      if (image) { oldImage = p.image; p.image = image; }
    } else {
      db.products.push({ id: randomUUID(), name, category, price, promo, image, createdAt: new Date().toISOString() });
    }
  });
  await removeImage(oldImage);
  refresh();
  redirect('/studio/produits');
}

export async function setPromo(fd: FormData) {
  await guard();
  const id = String(fd.get('id'));
  const promo = Math.min(90, Math.max(0, Math.round(Number(fd.get('promo')) || 0)));
  await mutate((db) => { const p = db.products.find((x) => x.id === id); if (p) p.promo = promo; });
  refresh();
}

export async function deleteProduct(fd: FormData) {
  await guard();
  const id = String(fd.get('id'));
  let img: string | undefined;
  await mutate((db) => {
    const p = db.products.find((x) => x.id === id);
    img = p?.image;
    db.products = db.products.filter((x) => x.id !== id);
  });
  await removeImage(img);
  refresh();
}

export async function setOrderStatus(fd: FormData) {
  await guard();
  const id = String(fd.get('id'));
  const status = String(fd.get('status')) as OrderStatus;
  if (!['pending', 'confirmed', 'cancelled'].includes(status)) return;
  await mutate((db) => { const o = db.orders.find((x) => x.id === id); if (o) o.status = status; });
  refresh();
}
