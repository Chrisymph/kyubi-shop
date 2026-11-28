
'use server';

import { randomUUID } from 'crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import {
  getDB,
  insertProduct,
  updateProduct,
  updateProductPromo,
  removeProduct,
  updateOrderStatus,
} from '@/lib/db';

import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { endSession, isAdmin, startSession } from '@/lib/auth';

async function guard() {
  if (!(await isAdmin())) {
    redirect('/studio/login');
  }
}

const refresh = () => {
  revalidatePath('/');
  revalidatePath('/studio', 'layout');
};

export async function loginAction(
  _prev: { error: string } | null,
  fd: FormData
) {
  await new Promise((r) => setTimeout(r, 700));

  const ok = await startSession(String(fd.get('password') || ''));

  if (!ok) {
    return {
      error:
        'Mot de passe incorrect, ou variables ADMIN_PASSWORD / SESSION_SECRET manquantes.',
    };
  }

  redirect('/studio');
}

export async function logoutAction() {
  await endSession();
  redirect('/studio/login');
}

const EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const IMAGE_BUCKET = 'product-images';

async function saveImage(file: File | null): Promise<string | undefined> {
  if (!file || file.size === 0) {
    return undefined;
  }

  const ext = EXT[file.type];

  if (!ext || file.size > 5 * 1024 * 1024) {
    throw new Error(
      'Format ou taille d’image non autorisé. Utilisez JPG, PNG ou WEBP (5 Mo maximum).'
    );
  }

  const name = `${randomUUID()}.${ext}`;

  const { data, error } = await supabaseAdmin.storage
    .from(IMAGE_BUCKET)
    .upload(name, file, {
      contentType: file.type,
      cacheControl: '31536000',
      upsert: false,
    });

  if (error || !data) {
    console.error('Erreur Supabase Storage lors de l’envoi :', error);
    throw new Error(
      'Impossible d’envoyer l’image vers Supabase Storage.'
    );
  }

  return name;
}

async function removeImage(name?: string) {
  if (!name) return;

  const { error } = await supabaseAdmin.storage
    .from(IMAGE_BUCKET)
    .remove([name]);

  if (error) {
    console.error('Erreur lors de la suppression de l’image :', error);
  }
}

export async function saveProduct(fd: FormData) {
  await guard();

  const id = String(fd.get('id') || '');
  const name = String(fd.get('name') || '').trim().slice(0, 80);
  const category = String(fd.get('category') || '').trim().slice(0, 40);
  const price = Math.max(0, Math.round(Number(fd.get('price')) || 0));
  const promo = Math.min(
    90,
    Math.max(0, Math.round(Number(fd.get('promo')) || 0))
  );

  if (!name || !category || price <= 0) {
    return;
  }

  const image = await saveImage(fd.get('image') as File | null);

  let oldImage: string | undefined;

  try {
    const db = await getDB();

    const existingProduct = id
      ? db.products.find((product) => product.id === id)
      : undefined;

    if (existingProduct) {
      oldImage = image ? existingProduct.image : undefined;

      await updateProduct(id, {
        name,
        category,
        price,
        promo,
        ...(image ? { image } : {}),
      });
    } else {
      await insertProduct({
        id: randomUUID(),
        name,
        category,
        price,
        promo,
        image,
        createdAt: new Date().toISOString(),
      });
    }
  } catch (error) {
    await removeImage(image);
    throw error;
  }

  if (oldImage) {
    await removeImage(oldImage);
  }

  refresh();
  redirect('/studio/produits');
}

export async function setPromo(fd: FormData) {
  await guard();

  const id = String(fd.get('id') || '');
  const promo = Math.min(
    90,
    Math.max(0, Math.round(Number(fd.get('promo')) || 0))
  );

  if (!id) return;

  await updateProductPromo(id, promo);
  refresh();
}

export async function deleteProduct(fd: FormData) {
  await guard();

  const id = String(fd.get('id') || '');

  if (!id) return;

  const db = await getDB();
  const product = db.products.find((item) => item.id === id);

  await removeProduct(id);
  await removeImage(product?.image);

  refresh();
}

export async function setOrderStatus(fd: FormData) {
  await guard();

  const id = String(fd.get('id') || '');
  const status = String(fd.get('status'));

  // On ne peut jamais revenir à « en attente » : seules ces deux décisions finales existent.
  if (!id || (status !== 'confirmed' && status !== 'cancelled')) return;

  await updateOrderStatus(id, status);
  refresh();
}
