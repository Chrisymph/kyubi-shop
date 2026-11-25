import { redirect } from 'next/navigation';
import Link from 'next/link';
import { isAdmin } from '@/lib/auth';
import { logoutAction } from '../actions';
import { Logo } from '@/components/Logo';

export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect('/studio/login');
  return (
    <>
      <header className="studio-bar">
        <div className="wrap studio-bar-in">
          <Logo size={26} />
          <nav aria-label="Administration">
            <Link href="/studio">Statistiques</Link>
            <Link href="/studio/produits">Produits</Link>
            <Link href="/studio/commandes">Commandes</Link>
          </nav>
          <span className="studio-right">
            <Link href="/" className="btn btn-line btn-sm">Voir la boutique</Link>
            <form action={logoutAction}><button className="btn btn-plain btn-sm">Se déconnecter</button></form>
          </span>
        </div>
      </header>
      <main className="wrap studio-main">{children}</main>
    </>
  );
}
