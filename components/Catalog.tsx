'use client';
import { useMemo, useState } from 'react';
import { fmt, unitPrice } from '@/lib/format';
import type { Product } from '@/lib/types';
import { useCart } from './CartProvider';
import { Visual } from './Visual';

function Card({ p }: { p: Product }) {
  const { add } = useCart();
  const [done, setDone] = useState(false);
  return (
    <article className="card">
      <div className="card-media">
        <Visual p={p} />
        {p.promo > 0 && <span className="sticker">−{p.promo} %</span>}
      </div>
      <div className="card-body">
        <h3>{p.name}</h3>
        <p className="muted">{p.category}</p>
        <p className="price">
          {fmt(unitPrice(p))}
          {p.promo > 0 && <s>{fmt(p.price)}</s>}
        </p>
      </div>
      <button
        className={`btn btn-line ${done ? 'is-done' : ''}`}
        onClick={() => { add(p); setDone(true); setTimeout(() => setDone(false), 1100); }}
        aria-label={`Ajouter ${p.name} au panier`}
      >
        {done ? 'Ajouté' : 'Ajouter au panier'}
      </button>
    </article>
  );
}

export function Catalog({ products }: { products: Product[] }) {
  const [cat, setCat] = useState('Tout');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('rel');

  const cats = useMemo(() => {
    const m = new Map<string, number>();
    products.forEach((p) => m.set(p.category, (m.get(p.category) || 0) + 1));
    return [['Tout', products.length] as const, ...Array.from(m.entries())];
  }, [products]);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const l = products.filter((p) => (cat === 'Tout' || p.category === cat) && (!s || `${p.name} ${p.category}`.toLowerCase().includes(s)));
    if (sort === 'asc') l.sort((a, b) => unitPrice(a) - unitPrice(b));
    if (sort === 'desc') l.sort((a, b) => unitPrice(b) - unitPrice(a));
    if (sort === 'promo') l.sort((a, b) => b.promo - a.promo);
    return l;
  }, [products, cat, q, sort]);

  return (
    <section id="produits" className="catalog wrap">
      <div className="catalog-head">
        <h2>Les produits</h2>
        <div className="tools">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un produit" aria-label="Rechercher un produit" />
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Trier les produits">
            <option value="rel">Ordre du catalogue</option>
            <option value="promo">Promotions d’abord</option>
            <option value="asc">Prix croissant</option>
            <option value="desc">Prix décroissant</option>
          </select>
        </div>
      </div>
      <div className="tabs" role="tablist" aria-label="Catégories">
        {cats.map(([name, n]) => (
          <button key={name} role="tab" aria-selected={cat === name} className={`tab ${cat === name ? 'on' : ''}`} onClick={() => setCat(name)}>
            {name} <small>{n}</small>
          </button>
        ))}
      </div>
      {list.length ? (
        <div className="grid">{list.map((p) => <Card key={p.id} p={p} />)}</div>
      ) : (
        <p className="empty">Aucun produit ne correspond. Essayez un autre mot ou choisissez « Tout ».</p>
      )}
    </section>
  );
}
