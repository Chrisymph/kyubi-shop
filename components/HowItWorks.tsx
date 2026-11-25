const steps = [
  ['Remplissez le panier', 'Ajoutez les produits qui vous plaisent, ajustez les quantités.'],
  ['Laissez vos coordonnées', 'Prénom, numéro WhatsApp, et dites-nous si vous voulez être livré.'],
  ['Envoyez le message', 'Il est déjà écrit. Nous vous répondons pour le paiement et la livraison.'],
];

export function HowItWorks() {
  return (
    <section id="commander" className="how wrap">
      <h2>Comment commander</h2>
      <ol className="steps">
        {steps.map(([t, d], i) => (
          <li key={t}>
            <span className="step-n">{i + 1}</span>
            <h3>{t}</h3>
            <p>{d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
