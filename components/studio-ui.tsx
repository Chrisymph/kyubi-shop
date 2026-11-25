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

export function StatusSelect({ id, status, action }: { id: string; status: string; action: (fd: FormData) => void }) {
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <select name="status" defaultValue={status} aria-label="Statut de la commande" className={`status ${status}`} onChange={(e) => e.currentTarget.form?.requestSubmit()}>
        <option value="pending">En attente</option>
        <option value="confirmed">Confirmée</option>
        <option value="cancelled">Annulée</option>
      </select>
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
