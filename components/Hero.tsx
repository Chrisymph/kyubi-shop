import type { Product } from '@/lib/types';
import { PromoCarousel } from './PromoCarousel';

export function Hero({ products }: { products: Product[] }) {
  const promos = products.filter((p) => p.promo > 0).sort((a, b) => b.promo - a.promo);
  return (
    <>
      <section className="hero wrap">
        <h1>Le son, la charge et la lumière qu’il vous faut.</h1>
        <div className="hero-side">
          <p>
            Choisissez vos produits, validez votre panier : la commande part sur WhatsApp et nous
            confirmons ensemble la disponibilité et le paiement.
          </p>
          <a className="btn btn-ink" href="#produits">Voir les produits</a>
        </div>
      </section>
      {promos.length > 0 && <PromoCarousel promos={promos} />}
    </>
  );
}
