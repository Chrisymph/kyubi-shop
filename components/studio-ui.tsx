'use client';
import { useActionState, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { loginAction } from '@/app/studio/actions';

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, null);
  return (
    <form action={action} className="panel login">
      <h1>Accès réservé</h1>
      <label htmlFor="pw">Mot de passe</label>
      <input id="pw" name="password" type="password" autoComplete="current-password" required autoFocus />
      <p className="err" role="alert">{state?.error}</p>
      <button className="btn btn-ink wide" disabled={pending}>{pending ? 'Vérification…' : 'Entrer'}</button>
    </form>
  );
}

type Action = (fd: FormData) => void | Promise<void>;

/** Boîte de dialogue de confirmation propre à la plateforme (remplace le confirm() du navigateur). */
function ConfirmDialog({
  title, message, confirmLabel, cancelLabel = 'Retour', danger, busy, error, onConfirm, onCancel,
}: {
  title: string; message: React.ReactNode; confirmLabel: string; cancelLabel?: string;
  danger?: boolean; busy: boolean; error?: string; onConfirm: () => void; onCancel: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !busy) onCancel(); };
    window.addEventListener('keydown', onKey);
    cancelRef.current?.focus();
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [busy, onCancel]);

  return createPortal(
    <div className="modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) onCancel(); }}>
      <div className="modal" role="alertdialog" aria-modal="true" aria-labelledby="modal-title" aria-describedby="modal-text">
        <h2 id="modal-title">{title}</h2>
        <p id="modal-text">{message}</p>
        <p className="err" role="alert">{error}</p>
        <div className="modal-actions">
          <button type="button" ref={cancelRef} className="btn btn-line" onClick={onCancel} disabled={busy}>{cancelLabel}</button>
          <button type="button" className={`btn ${danger ? 'btn-danger-solid' : 'btn-fox'}`} onClick={onConfirm} disabled={busy}>
            {busy ? 'Un instant…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

const LABELS: Record<string, string> = { pending: 'En attente', confirmed: 'Commandé', cancelled: 'Annulé' };

export function OrderStatusCell({
  id, status, orderRef, customer, action,
}: { id: string; status: string; orderRef: string; customer: string; action: Action }) {
  const [pending, setPending] = useState<null | 'confirmed' | 'cancelled'>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Une fois « Commandé » ou « Annulé », la commande est verrouillée : aucun contrôle n'est affiché.
  if (status !== 'pending') {
    return (
      <div>
        <span className={`badge ${status}`}>{LABELS[status] ?? status}</span>
        <small className="status-note">Décision définitive</small>
      </div>
    );
  }

  async function apply() {
    if (!pending) return;
    setBusy(true);
    setError('');
    try {
      // On passe l'identifiant et le statut explicitement : plus de dépendance au bouton cliqué.
      const fd = new FormData();
      fd.set('id', id);
      fd.set('status', pending);
      await action(fd); // la page se met à jour toute seule (revalidatePath côté serveur)
      setPending(null);
    } catch {
      setError('Le changement n’a pas pu être enregistré. Réessayez.');
    } finally {
      setBusy(false);
    }
  }

  const who = <b>#{orderRef} ({customer})</b>;
  return (
    <div>
      <span className="badge pending">{LABELS.pending}</span>
      <div className="status-actions">
        <button type="button" className="btn btn-ok btn-sm" onClick={() => setPending('confirmed')}>Confirmer</button>
        <button type="button" className="btn btn-danger btn-sm" onClick={() => setPending('cancelled')}>Annuler</button>
      </div>
      {pending && (
        <ConfirmDialog
          title={pending === 'confirmed' ? 'Confirmer cette commande ?' : 'Annuler cette commande ?'}
          message={<>La commande {who} passera à l’état <b>« {pending === 'confirmed' ? 'Commandé' : 'Annulé'} »</b>. Ce choix est définitif : vous ne pourrez plus la modifier.</>}
          confirmLabel={pending === 'confirmed' ? 'Oui, confirmer' : 'Oui, annuler la commande'}
          danger={pending === 'cancelled'}
          busy={busy}
          error={error}
          onConfirm={apply}
          onCancel={() => { setPending(null); setError(''); }}
        />
      )}
    </div>
  );
}

export function DeleteButton({ id, name, action }: { id: string; name: string; action: Action }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function remove() {
    setBusy(true);
    setError('');
    try {
      const fd = new FormData();
      fd.set('id', id);
      await action(fd);
      setOpen(false);
    } catch {
      setError('La suppression a échoué. Réessayez.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" className="btn btn-danger btn-sm" onClick={() => setOpen(true)}>Supprimer</button>
      {open && (
        <ConfirmDialog
          title="Supprimer ce produit ?"
          message={<>Le produit <b>« {name} »</b> sera supprimé du catalogue. Cette action est définitive.</>}
          confirmLabel="Oui, supprimer"
          danger
          busy={busy}
          error={error}
          onConfirm={remove}
          onCancel={() => { setOpen(false); setError(''); }}
        />
      )}
    </>
  );
}
