'use client';
import { fmt, unitPrice } from '@/lib/format';
import type { Product } from '@/lib/types';
import { useCart } from './CartProvider';
import { Visual } from './Visual';

function Item({ p, i, hidden }: { p: Product; i: number; hidden: boolean }) {
  const { add } = useCart();
  return (
    <figure className={`promo-item ${i % 2 ? 'low' : ''}`} style={{ ['--i' as string]: i }} aria-hidden={hidden || undefined}>
      <div className="promo-float">
        <div className="promo-media">
          <Visual p={p} />
          <span className="sticker">−{p.promo} %</span>
        </div>
        <figcaption>
          <span className="promo-name">{p.name}</span>
          <span className="promo-price">{fmt(unitPrice(p))}<s>{fmt(p.price)}</s></span>
        </figcaption>
        <button className="btn btn-line btn-sm" tabIndex={hidden ? -1 : 0} onClick={() => add(p)} aria-label={`Ajouter ${p.name} au panier`}>
          Ajouter
        </button>
      </div>
    </figure>
  );
}

export function PromoCarousel({ promos }: { promos: Product[] }) {
  // On répète la liste pour que la bande soit toujours pleine, puis on la double pour une boucle sans coupure.
  const reps = Math.max(1, Math.ceil(7 / promos.length));
  const half = Array.from({ length: reps }, () => promos).flat();
  const seconds = Math.max(28, half.length * 5);
  return (
    <section className="promos" aria-label="Produits en promotion">
      <div className="wrap promos-head">
        <h2>En promotion</h2>
        <p className="muted">Survolez la bande pour la mettre en pause.</p>
      </div>
      <div className="marquee">
        <div className="track" style={{ animationDuration: `${seconds}s` }}>
          {half.map((p, i) => <Item key={`a${i}`} p={p} i={i} hidden={false} />)}
          {half.map((p, i) => <Item key={`b${i}`} p={p} i={i} hidden />)}
        </div>
      </div>
    </section>
  );
}
