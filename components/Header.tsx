'use client';
import { useCart } from './CartProvider';
import { Logo } from './Logo';

export function Header() {
  const { count, setOpen } = useCart();
  return (
    <header className="header">
      <div className="wrap header-in">
        <a href="/" aria-label="Kyubi-Shop, accueil"><Logo /></a>
        <nav className="header-nav" aria-label="Navigation">
          <a href="#produits">Produits</a>
          <a href="#commander">Comment commander</a>
        </nav>
        <button className="btn btn-fox" onClick={() => setOpen(true)}>
          Panier
          <span className="count" aria-label={`${count} article${count > 1 ? 's' : ''}`}>{count}</span>
        </button>
      </div>
    </header>
  );
}
