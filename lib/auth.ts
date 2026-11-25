import { createHash, createHmac, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';

const COOKIE = 'kyubi_studio';
const DURATION = 1000 * 60 * 60 * 24 * 7;

const sign = (payload: string) =>
  createHmac('sha256', process.env.SESSION_SECRET || '').update(payload).digest('hex');

const sha = (s: string) => createHash('sha256').update(s).digest();

export function configured() {
  return Boolean(process.env.ADMIN_PASSWORD && (process.env.SESSION_SECRET || '').length >= 32);
}

export async function isAdmin() {
  if (!configured()) return false;
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return false;
  const [exp, sig] = value.split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const good = Buffer.from(sign(exp));
  const got = Buffer.from(sig);
  return good.length === got.length && timingSafeEqual(good, got);
}

export async function startSession(password: string) {
  if (!configured()) return false;
  if (!timingSafeEqual(sha(password), sha(process.env.ADMIN_PASSWORD as string))) return false;
  const exp = String(Date.now() + DURATION);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: DURATION / 1000,
  });
  return true;
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}
