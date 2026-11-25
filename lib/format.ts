import type { Product } from './types';

export const fmt = (n: number) =>
  String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f') + '\u00a0F';

export const unitPrice = (p: Pick<Product, 'price' | 'promo'>) =>
  p.promo > 0 ? Math.round(p.price * (1 - p.promo / 100)) : p.price;

export const monthKey = (d: Date) => d.toISOString().slice(0, 7);

const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
export const monthLabel = (key: string) => MONTHS[Number(key.slice(5, 7)) - 1];

export const TONES = ['#CFE6FA', '#D3EFDF', '#FBEFA9', '#FAD5DE', '#F3E2CC', '#FFE3D1'];
export const toneFor = (s: string) => {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return TONES[h % TONES.length];
};

export function normalizePhone(raw: string) {
  let d = raw.replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  const cc = process.env.DEFAULT_COUNTRY_CODE || '229';
  if (!d.startsWith(cc) || d.length <= cc.length + 6) d = cc + d;
  return d;
}
