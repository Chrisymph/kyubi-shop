'use client';
import { useActionState } from 'react';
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

const LABELS: Record<string, string> = { pending: 'En attente', confirmed: 'Confirmée', cancelled: 'Annulée' };

export function OrderStatusCell({ id, status, action }: { id: string; status: string; action: (fd: FormData) => void }) {
  // Une fois confirmée ou annulée, la commande est verrouillée : aucun contrôle n'est affiché.
  if (status !== 'pending') {
    return (
      <div>
        <span className={`badge ${status}`}>{LABELS[status] ?? status}</span>
        <small className="status-note">Décision définitive</small>
      </div>
    );
  }
  const ask = (msg: string) => (e: React.MouseEvent) => { if (!confirm(msg)) e.preventDefault(); };
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <span className="badge pending">{LABELS.pending}</span>
      <div className="status-actions">
        <button name="status" value="confirmed" className="btn btn-ok btn-sm" onClick={ask('Confirmer cette commande ? Ce choix est définitif et ne pourra plus être modifié.')}>Confirmer</button>
        <button name="status" value="cancelled" className="btn btn-danger btn-sm" onClick={ask('Annuler cette commande ? Ce choix est définitif et ne pourra plus être modifié.')}>Annuler</button>
      </div>
    </form>
  );
}

export function DeleteButton({ id, name, action }: { id: string; name: string; action: (fd: FormData) => void }) {
  return (
    <form action={action} onSubmit={(e) => { if (!confirm(`Supprimer « ${name} » ? Cette action est définitive.`)) e.preventDefault(); }}>
      <input type="hidden" name="id" value={id} />
      <button className="btn btn-danger btn-sm">Supprimer</button>
    </form>
  );
}
