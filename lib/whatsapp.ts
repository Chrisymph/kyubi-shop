import { fmt } from './format';
import type { Order } from './types';

export function orderMessage(o: Order) {
  const lines = o.items.map((i) => `• ${i.name} × ${i.qty} : ${fmt(i.unit * i.qty)}`);
  return [
    '*Nouvelle commande – Kyubi-Shop*',
    '',
    '*Informations du client*',
    `• Nom : ${o.name}`,
    `• Téléphone : ${o.phone}`,
    `• Ville : ${o.city}`,
    `• Quartier : ${o.district}`,
    '',
    '*Produits commandés*',
    ...lines,
    '',
    '*Total des produits*',
    fmt(o.total),
    '_Livraison non comprise. Disponibilité à confirmer._',
    '',
    `Réf. #${o.ref}`,
  ].join('\n');
}

export const waLink = (number: string, text?: string) =>
  `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
