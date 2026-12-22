# poc-diamond

Preuve de concept d'un logiciel de gestion de soumissions. Pour l'instant :

- une page d'accueil avec un aperçu interactif (données fictives);
- un onglet SKU, où chaque SKU est défini par fournisseur et par prix unitaire.

Site en ligne : https://ben89duf-bit.github.io/poc-diamond/

## Voir la page en local

Ouvrir `index.html` dans un navigateur. Il n'y a rien à installer ni à compiler.

## Fichiers

- `index.html` et `app.js` : page d'accueil, données fictives, filtres et recherche
- `sku.html` et `sku.js` : liste des SKU, enregistrée dans le `localStorage` du navigateur
- `commun.js` : fonctions partagées
- `styles.css` : mise en forme (thèmes clair et sombre)

## Déploiement

GitHub Pages publie la branche `main` à chaque push. Site statique : aucune commande de build, dossier publié = racine du repo.
