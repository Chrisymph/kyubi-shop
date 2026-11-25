const steps = [
  'Vous envoyez votre commande via WhatsApp.',
  'Notre équipe vérifie la disponibilité des produits.',
  'Nous vous confirmons le montant à payer pour les articles.',
  'Après confirmation de votre paiement, votre commande est préparée et expédiée.',
  'Les frais de livraison sont réglés séparément auprès du livreur.',
];

export function OrderNote() {
  return (
    <aside className="note" aria-labelledby="note-title">
      <h3 id="note-title">Comment fonctionne votre commande ?</h3>
      <ol>
        {steps.map((s, i) => (
          <li key={s}><span>{i + 1}</span>{s}</li>
        ))}
      </ol>
      <p><b>La commande n’est définitive qu’après confirmation de disponibilité et de paiement.</b></p>
    </aside>
  );
}
