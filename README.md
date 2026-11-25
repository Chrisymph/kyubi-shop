# Kyubi-Shop

Boutique Next.js (App Router) : panier, validation par formulaire, message de commande WhatsApp, et interface admin cachée.

## Démarrer

```bash
npm install
cp .env.example .env.local   # puis remplissez les 4 variables
npm run dev
```

- Boutique : http://localhost:3000
- Admin : http://localhost:3000/studio (aucun lien public n'y mène)

## Comment ça marche

1. Le client remplit son panier, puis donne nom, téléphone, ville, quartier et case « livraison à ma charge ».
2. Le serveur enregistre la commande (prix relus en base) et génère un lien `wa.me` vers le WhatsApp de l'admin, message pré-rédigé.
3. Le client appuie sur « Envoyer » dans WhatsApp. L'admin gère la suite à la main, puis passe la commande en « Confirmée » dans /studio/commandes : c'est ce statut qui alimente « Argent généré ».

## Données

Tout est stocké dans `data/db.json` (produits, commandes, visites) et `data/uploads/` (photos). Sauvegardez ce dossier.
Ce stockage fonctionne sur un serveur classique (VPS, Railway avec volume, Render avec disque...). Sur Vercel/Netlify le disque est éphémère :
remplacez alors `getDB()` et `mutate()` dans `lib/db.ts` par Postgres/Supabase/Turso, et les images par Vercel Blob ou Cloudinary.

## Déploiement

```bash
npm run build && npm start
```
