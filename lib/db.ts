import { promises as fs } from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import type { DB, Product } from './types';

// Stockage JSON sur disque. Pour passer à Postgres/Supabase/SQLite plus tard,
// seules getDB() et mutate() sont à remplacer : le reste du code n'y touche pas.
export const DATA_DIR = path.join(process.cwd(), 'data');
const FILE = path.join(DATA_DIR, 'db.json');

const seedProducts = (): Product[] => {
  const now = new Date().toISOString();
  const mk = (name: string, category: string, price: number, promo = 0): Product => ({
    id: randomUUID(), name, category, price, promo, createdAt: now,
  });
  return [
    mk('Écouteurs Bluetooth', 'Audio sans fil', 6000),
    mk('Casque Bluetooth', 'Audio sans fil', 12000, 15),
    mk('Mini-enceinte Bluetooth', 'Audio sans fil', 9000),
    mk('Powerbank 10 000 mAh', 'Énergie et recharge', 8500),
    mk('Powerbank 20 000 mAh', 'Énergie et recharge', 14000, 10),
    mk('Chargeur rapide 20 W', 'Énergie et recharge', 4500),
    mk('Câble USB-C renforcé', 'Énergie et recharge', 2000),
    mk('Hub USB 3 ports', 'Énergie et recharge', 3500, 20),
    mk('Mini-ventilateur USB', 'Gadgets pratiques', 3500, 20),
    mk('Lampe LED rechargeable', 'Éclairage', 5500, 10),
    mk('Trépied pour smartphone', 'Accessoires mobiles et création', 5000),
  ];
};

async function load(): Promise<DB> {
  try {
    return JSON.parse(await fs.readFile(FILE, 'utf8')) as DB;
  } catch {
    const fresh: DB = { products: seedProducts(), orders: [], visits: {} };
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(FILE, JSON.stringify(fresh, null, 2));
    return fresh;
  }
}

export const getDB = () => load();

// Les écritures sont mises en file pour éviter que deux requêtes simultanées s'écrasent.
let chain: Promise<unknown> = Promise.resolve();
export function mutate<T>(fn: (db: DB) => T | Promise<T>): Promise<T> {
  const run = chain.then(async () => {
    const db = await load();
    const result = await fn(db);
    const tmp = FILE + '.tmp';
    await fs.writeFile(tmp, JSON.stringify(db, null, 2));
    await fs.rename(tmp, FILE);
    return result;
  });
  chain = run.catch(() => undefined);
  return run;
}
