import { getDB } from '@/lib/db';
import { fmt, normalizePhone } from '@/lib/format';
import { setOrderStatus } from '../../actions';
import { OrderStatusCell } from '@/components/studio-ui';
import { waLink } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';

export default async function Orders() {
  const { orders } = await getDB();
  const list = [...orders].reverse();
  return (
    <>
      <h1 className="page-title">Commandes</h1>
      <section className="panel table-wrap">
        {list.length === 0 ? <p className="empty">Aucune commande pour le moment. Elles apparaîtront ici dès qu’un client valide son panier.</p> : (
          <table>
            <thead><tr><th>Commande</th><th>Client</th><th>Produits</th><th>Total</th><th>Statut</th></tr></thead>
            <tbody>
              {list.map((o) => (
                <tr key={o.id}>
                  <td data-label="Commande"><b>#{o.ref}</b><small>{new Date(o.createdAt).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</small></td>
                  <td data-label="Client">
                    <b>{o.name}</b>
                    <small>{o.city || '—'}, {o.district || '—'}</small>
                    <a className="link" href={waLink(normalizePhone(o.phone))} target="_blank" rel="noopener">{o.phone}</a>
                  </td>
                  <td data-label="Produits">{o.items.map((i) => <div key={i.productId}>{i.qty} × {i.name}</div>)}</td>
                  <td data-label="Total"><b>{fmt(o.total)}</b></td>
                  <td data-label="Statut"><OrderStatusCell id={o.id} status={o.status} orderRef={o.ref} customer={o.name} action={setOrderStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
