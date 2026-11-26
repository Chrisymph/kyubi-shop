import { getDB } from '@/lib/db';
import { fmt, unitPrice } from '@/lib/format';
import { deleteProduct, saveProduct, setPromo } from '../../actions';
import { DeleteButton } from '@/components/studio-ui';
import { Visual } from '@/components/Visual';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function Products({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const { products } = await getDB();
  const e = edit ? products.find((p) => p.id === edit) : undefined;
  const categories = Array.from(new Set(products.map((p) => p.category)));

  return (
    <>
      <h1 className="page-title">Produits</h1>

      <form action={saveProduct} className="panel form-grid" key={e?.id || 'new'}>
        <h2>{e ? `Modifier « ${e.name} »` : 'Ajouter un produit'}</h2>
        {e && <input type="hidden" name="id" value={e.id} />}
        <div><label htmlFor="n">Nom</label><input id="n" name="name" required maxLength={80} defaultValue={e?.name} /></div>
        <div>
          <label htmlFor="c">Catégorie</label>
          <input id="c" name="category" required maxLength={40} list="cats" defaultValue={e?.category} />
          <datalist id="cats">{categories.map((c) => <option key={c} value={c} />)}</datalist>
        </div>
        <div><label htmlFor="p">Prix (F CFA)</label><input id="p" name="price" type="number" min={1} step={50} required defaultValue={e?.price} /></div>
        <div><label htmlFor="r">Promotion (%)</label><input id="r" name="promo" type="number" min={0} max={90} defaultValue={e?.promo ?? 0} /></div>
        <div className="span2">
          <label htmlFor="i">Photo {e?.image ? '(laissez vide pour garder l’actuelle)' : '(facultatif)'}</label>
          <input id="i" name="image" type="file" accept="image/jpeg,image/png,image/webp" />
          <small className="muted">JPG, PNG ou WebP, 5 Mo maximum. Sans photo, une initiale colorée est affichée.</small>
        </div>
        <div className="span2 actions">
          <button className="btn btn-fox">{e ? 'Enregistrer les modifications' : 'Ajouter le produit'}</button>
          {e && <Link href="/studio/produits" className="btn btn-plain">Annuler</Link>}
        </div>
      </form>

      <section className="panel table-wrap">
        <h2>Catalogue ({products.length})</h2>
        {products.length === 0 ? <p className="empty">Aucun produit. Ajoutez le premier avec le formulaire ci-dessus.</p> : (
          <table>
            <thead><tr><th>Produit</th><th>Prix affiché</th><th>Promotion</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td data-label="Produit">
                    <div className="cell-product">
                      <div className="thumb"><Visual p={p} /></div>
                      <span><b>{p.name}</b><small>{p.category}</small></span>
                    </div>
                  </td>
                  <td data-label="Prix affiché">{fmt(unitPrice(p))}{p.promo > 0 && <small className="strike">{fmt(p.price)}</small>}</td>
                  <td data-label="Promotion">
                    <form action={setPromo} className="promo-form">
                      <input type="hidden" name="id" value={p.id} />
                      <input name="promo" type="number" min={0} max={90} defaultValue={p.promo} aria-label={`Promotion en % pour ${p.name}`} />
                      <span>%</span>
                      <button className="btn btn-line btn-sm">Appliquer</button>
                    </form>
                  </td>
                  <td data-label="Actions">
                    <div className="row-actions">
                      <Link href={`/studio/produits?edit=${p.id}`} className="btn btn-line btn-sm">Modifier</Link>
                      <DeleteButton id={p.id} name={p.name} action={deleteProduct} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
