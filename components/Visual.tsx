import { toneFor } from '@/lib/format';
import type { Product } from '@/lib/types';

export function Visual({ p }: { p: Pick<Product, 'name' | 'category' | 'image'> }) {
  return (
    <div className="visual" style={{ background: toneFor(p.category) }}>
      {p.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/api/img/${p.image}`} alt={p.name} loading="lazy" />
      ) : (
        <span className="mono" aria-hidden="true">{p.name.trim().charAt(0)}</span>
      )}
    </div>
  );
}
