import { getDB } from '@/lib/db';
import { fmt, monthKey, monthLabel } from '@/lib/format';
import { BarChart, LineChart } from '@/components/Charts';

export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const db = await getDB();
  const now = new Date();
  const keys = Array.from({ length: 12 }, (_, i) => monthKey(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11 + i, 1))));
  const cur = keys[11];

  const confirmed = db.orders.filter((o) => o.status === 'confirmed');
  const revenue = keys.map((k) => ({ label: monthLabel(k), value: confirmed.filter((o) => o.createdAt.startsWith(k)).reduce((s, o) => s + o.total, 0) }));
  const visits = keys.map((k) => ({ label: monthLabel(k), value: db.visits[k] || 0 }));

  const monthOrders = db.orders.filter((o) => o.createdAt.startsWith(cur));
  const pendingCount = db.orders.filter((o) => o.status === 'pending').length;
  const avgBasket = confirmed.length ? confirmed.reduce((s, o) => s + o.total, 0) / confirmed.length : 0;

  const tally = new Map<string, number>();
  db.orders.filter((o) => o.status !== 'cancelled').forEach((o) => o.items.forEach((i) => tally.set(i.name, (tally.get(i.name) || 0) + i.qty)));
  const ranking = Array.from(tally.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const topMax = ranking[0]?.[1] || 1;

  const kpis: [string, string, string?][] = [
    ['Visites ce mois', String(visits[11].value)],
    ['Argent généré ce mois', fmt(revenue[11].value), 'Commandes confirmées'],
    ['Commandes ce mois', String(monthOrders.length), `${pendingCount} en attente`],
    ['Panier moyen', fmt(avgBasket), 'Commandes confirmées'],
  ];

  return (
    <>
      <h1 className="page-title">Statistiques</h1>
      <div className="kpis">
        {kpis.map(([label, value, hint]) => (
          <div className="kpi" key={label}>
            <span>{label}</span>
            <b>{value}</b>
            {hint && <small>{hint}</small>}
          </div>
        ))}
      </div>

      <div className="panels">
        <section className="panel">
          <h2>Argent généré par mois</h2>
          <div className="chart-scroll"><BarChart data={revenue} format={(n) => (n >= 1000 ? Math.round(n / 1000) + 'k' : String(n))} title="Argent généré par mois sur 12 mois" /></div>
          <p className="muted small">Seules les commandes marquées « Confirmée » sont comptées.</p>
        </section>
        <section className="panel">
          <h2>Visites par mois</h2>
          <div className="chart-scroll"><LineChart data={visits} title="Nombre de visites par mois sur 12 mois" /></div>
          <p className="muted small">Une visite = une session de navigation, robots exclus.</p>
        </section>
        <section className="panel">
          <h2>Produits les plus commandés</h2>
          {ranking.length ? (
            <ol className="rank">
              {ranking.map(([name, n], i) => (
                <li key={name}>
                  <span>{name}</span>
                  <span className="rank-bar"><i style={{ width: `${(n / topMax) * 100}%`, background: i === 0 ? 'var(--fox)' : 'var(--sky)' }} /></span>
                  <b>{n}</b>
                </li>
              ))}
            </ol>
          ) : <p className="empty">Aucune commande pour le moment. Le classement apparaîtra dès la première.</p>}
        </section>
        <section className="panel">
          <h2>Dernières commandes</h2>
          {db.orders.length ? (
            <ul className="recent">
              {db.orders.slice(-5).reverse().map((o) => (
                <li key={o.id}>
                  <span><b>{o.name}</b><small>{new Date(o.createdAt).toLocaleDateString('fr-FR')}</small></span>
                  <b>{fmt(o.total)}</b>
                </li>
              ))}
            </ul>
          ) : <p className="empty">Les commandes reçues s’afficheront ici.</p>}
        </section>
      </div>
    </>
  );
}
