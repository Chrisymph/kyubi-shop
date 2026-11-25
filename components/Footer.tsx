import { Logo } from './Logo';
import { waLink } from '@/lib/whatsapp';

export function Footer() {
  const n = process.env.WHATSAPP_NUMBER;
  return (
    <footer className="footer">
      <div className="wrap footer-in">
        <Logo size={26} />
        <p>Paiement et livraison convenus avec vous sur WhatsApp.</p>
        {n && <a className="btn btn-line" href={waLink(n)} target="_blank" rel="noopener">Nous écrire sur WhatsApp</a>}
      </div>
    </footer>
  );
}
