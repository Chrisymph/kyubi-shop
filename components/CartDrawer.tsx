'use client';
import { useEffect, useRef, useState } from 'react';
import { fmt } from '@/lib/format';
import { useCart } from './CartProvider';
import { OrderNote } from './OrderNote';

type Step = 'cart' | 'form' | 'done';

export function CartDrawer() {
  const { open, setOpen, lines, total, count, setQty, clear } = useCart();
  const [step, setStep] = useState<Step>('cart');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [accept, setAccept] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [wa, setWa] = useState('');
  const [ref, setRef] = useState('');
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    panel.current?.focus();
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [open, setOpen]);

  useEffect(() => { if (open && step !== 'done' && count === 0) setStep('cart'); }, [open, step, count]);

  if (!open) return null;

  const close = () => { setOpen(false); if (step === 'done') { setStep('cart'); setWa(''); } };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) return setError('Indiquez votre prénom.');
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 8 || digits.length > 15) return setError('Indiquez un numéro valide (8 à 15 chiffres).');
    if (city.trim().length < 2) return setError('Indiquez votre ville.');
    if (district.trim().length < 2) return setError('Indiquez votre quartier de livraison.');
    if (!accept) return setError('Cochez la case pour confirmer que la livraison est à votre charge.');
    setBusy(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, city, district, acceptDelivery: accept, items: lines.map((l) => ({ id: l.id, qty: l.qty })) }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Une erreur est survenue. Réessayez.'); return; }
      setWa(data.url); setRef(data.ref); clear(); setStep('done');
      window.open(data.url, '_blank', 'noopener');
    } catch {
      setError('Connexion impossible. Vérifiez votre réseau et réessayez.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="drawer" role="dialog" aria-modal="true" aria-label="Panier" tabIndex={-1} ref={panel}>
        <div className="drawer-head">
          <h2>{step === 'done' ? 'Commande enregistrée' : step === 'form' ? 'Vos coordonnées' : 'Votre panier'}</h2>
          <button className="icon-btn" onClick={close} aria-label="Fermer le panier">×</button>
        </div>

        {step === 'cart' && (
          <>
            <div className="drawer-body">
              {lines.length === 0 ? (
                <p className="empty">Votre panier est vide. Ajoutez un produit depuis le catalogue.</p>
              ) : lines.map((l) => (
                <div className="line" key={l.id}>
                  <div>
                    <b>{l.name}</b>
                    <small>{fmt(l.unit)} l’unité</small>
                  </div>
                  <b>{fmt(l.unit * l.qty)}</b>
                  <div className="qty">
                    <button onClick={() => setQty(l.id, l.qty - 1)} aria-label={`Retirer un ${l.name}`}>−</button>
                    <span aria-live="polite">{l.qty}</span>
                    <button onClick={() => setQty(l.id, l.qty + 1)} aria-label={`Ajouter un ${l.name}`}>+</button>
                  </div>
                </div>
              ))}
              {lines.length > 0 && <OrderNote />}
            </div>
            <div className="drawer-foot">
              <div className="total"><span>Total</span><b>{fmt(total)}</b></div>
              <button className="btn btn-fox wide" disabled={!lines.length} onClick={() => setStep('form')}>Valider mon panier</button>
            </div>
          </>
        )}

        {step === 'form' && (
          <form onSubmit={submit} noValidate className="drawer-form">
            <div className="drawer-body">
              <label htmlFor="f-name">Prénom et nom</label>
              <input id="f-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={60} placeholder="Ex. Jean Dupont" />
              <label htmlFor="f-phone">Numéro de téléphone (WhatsApp)</label>
              <input id="f-phone" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="Ex. 01 97 00 00 00" />
              <div className="two">
                <div>
                  <label htmlFor="f-city">Ville</label>
                  <input id="f-city" value={city} onChange={(e) => setCity(e.target.value)} autoComplete="address-level2" maxLength={60} placeholder="Ex. Cotonou" />
                </div>
                <div>
                  <label htmlFor="f-district">Quartier de livraison</label>
                  <input id="f-district" value={district} onChange={(e) => setDistrict(e.target.value)} maxLength={80} placeholder="Ex. Fidjrossè" />
                </div>
              </div>
              <label className={`agree ${accept ? 'on' : ''}`}>
                <input type="checkbox" checked={accept} onChange={(e) => setAccept(e.target.checked)} />
                <span>Je comprends que la livraison est à ma charge et que je la règle séparément auprès du livreur.</span>
              </label>
              <p className="recap">{count} article{count > 1 ? 's' : ''}, total {fmt(total)}</p>
              <p className="err" role="alert">{error}</p>
            </div>
            <div className="drawer-foot">
              <button className="btn btn-fox wide" disabled={busy}>{busy ? 'Envoi en cours…' : 'Envoyer ma commande'}</button>
              <button type="button" className="btn btn-plain wide" onClick={() => setStep('cart')}>Retour au panier</button>
            </div>
          </form>
        )}

        {step === 'done' && (
          <>
            <div className="drawer-body">
              <p>Merci {name.trim()}, votre commande <b>#{ref}</b> est enregistrée.</p>
              <p>Dernière étape : envoyez le message déjà rédigé sur WhatsApp. Nous vous répondons là-bas pour le paiement et la livraison.</p>
              <p className="muted">Si WhatsApp ne s’est pas ouvert, utilisez le bouton ci-dessous.</p>
            </div>
            <div className="drawer-foot">
              <a className="btn btn-fox wide" href={wa} target="_blank" rel="noopener">Ouvrir WhatsApp</a>
              <button className="btn btn-plain wide" onClick={close}>Continuer mes achats</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
