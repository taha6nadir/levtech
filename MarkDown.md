# 🖥️ Boutique E-commerce Hardware & Gaming (React.js)

Application e-commerce moderne spécialisée dans le **matériel informatique et les accessoires gaming**, développée avec **React.js**.

Les clients peuvent parcourir le catalogue, consulter les caractéristiques techniques, remplir un panier et passer commande. Une interface d'administration permet de gérer la boutique.

> Projet **frontend uniquement** : l'authentification et le paiement sont **simulés**, et les données utilisateur sont persistées dans le **LocalStorage**. Le catalogue réel provient de l'API **VantaSpec**.

---

## 📑 Sommaire

1. [Objectifs](#-objectifs)
2. [Rôles et fonctionnalités](#-rôles-et-fonctionnalités)
3. [Exigences obligatoires](#-exigences-obligatoires-du-professeur)
4. [Stack technique](#-stack-technique)
5. [Structure du projet](#-structure-du-projet)
6. [Pages et routes](#-pages-et-routes)
7. [Comportement de la navigation](#-comportement-de-la-navigation)
8. [Systèmes CRUD](#-systèmes-crud)
9. [API VantaSpec](#-api-vantaspec)
10. [Gestion d'état (Redux Toolkit)](#-gestion-détat-redux-toolkit)
11. [Persistance LocalStorage](#-persistance-localstorage)
12. [Installation et lancement](#-installation-et-lancement)
13. [Déploiement GitHub Pages](#-déploiement-github-pages)
14. [Priorités de développement](#-priorités-de-développement)

---

## 🎯 Objectifs

- Développer une boutique en ligne de matériel informatique avec **React.js**.
- Permettre aux clients de **naviguer, rechercher, filtrer** et **commander**.
- Fournir un **tableau de bord admin** pour gérer produits, catégories, commandes et utilisateurs.
- Respecter une **architecture propre** : dossiers organisés et composants réutilisables.

---

## 👥 Rôles et fonctionnalités

### 1. Client (User)

- S'inscrire, se connecter, récupérer son mot de passe
- Parcourir les produits et les catégories
- Rechercher et filtrer les produits
- Consulter les détails et spécifications d'un produit
- Ajouter, retirer et modifier les produits du panier
- Passer commande
- Consulter l'historique de ses commandes

### 2. Administrateur (Admin)

- Accéder au tableau de bord admin
- Gérer les **produits** (ajouter, voir, modifier, supprimer)
- Gérer les **catégories** (ajouter, voir, modifier, supprimer)
- Gérer les **commandes** des clients
- Gérer les **comptes clients** (voir, rechercher, désactiver, supprimer)
- Gérer les rôles avec des permissions restreintes

> 🔒 **Sécurité** : un admin ne doit **jamais** pouvoir voir les mots de passe des clients.

---

## ✅ Exigences obligatoires du professeur

| Exigence | Description |
| --- | --- |
| Authentification | Login, Register, Forgot Password |
| Page d'accueil | Page principale de la boutique |
| Page À propos | Description de la boutique et guide d'utilisation |
| Au moins 3 CRUD | Opérations Create, Read, Update, Delete complètes |
| Routing | Navigation avec React Router |
| Gestion d'état | Redux ou Redux Toolkit |
| UI/UX | Design professionnel et attractif |
| Structure du projet | Dossiers organisés et composants réutilisables |

---

## 🧰 Stack technique

| Technologie | Rôle |
| --- | --- |
| React.js | Développement frontend |
| React Router | Navigation entre les pages |
| Redux Toolkit | Gestion d'état globale |
| CSS / Tailwind | Stylisation |
| LocalStorage | Persistance locale des données |
| API VantaSpec | Informations réelles sur le matériel informatique |
| GitHub | Versionning et collaboration |
| GitHub Pages | Hébergement de l'application |

> GitHub Pages ne fournit ni backend ni base de données : le paiement et l'authentification sont donc simulés.

---

## 📁 Structure du projet

```
src/
│
├── app/
│   ├── store.js
│   └── router.jsx
│
├── assets/
│   ├── images/
│   └── fonts/
│
├── components/
│   ├── ui/
│   │   ├── Button.jsx
│   │   ├── Input.jsx
│   │   ├── Modal.jsx
│   │   └── Loader.jsx
│   │
│   ├── layout/
│   │   ├── Navbar.jsx
│   │   ├── Footer.jsx
│   │   └── AdminSidebar.jsx
│   │
│   └── common/
│       ├── ProductCard.jsx
│       ├── SearchBar.jsx
│       └── EmptyState.jsx
│
├── features/
│   ├── auth/
│   │   ├── authSlice.js
│   │   ├── authService.js
│   │   └── pages/
│   │
│   ├── products/
│   │   ├── productsSlice.js
│   │   ├── productsService.js
│   │   ├── components/
│   │   └── pages/
│   │
│   ├── categories/
│   │   ├── categoriesSlice.js
│   │   ├── categoriesService.js
│   │   └── pages/
│   │
│   ├── cart/
│   │   ├── cartSlice.js
│   │   └── pages/
│   │
│   ├── orders/
│   │   ├── ordersSlice.js
│   │   ├── ordersService.js
│   │   └── pages/
│   │
│   └── users/
│       ├── usersSlice.js
│       ├── usersService.js
│       └── pages/
│
├── hooks/
│
├── services/
│   └── api.js
│
├── styles/
│   ├── global.css
│   └── variables.css
│
├── utils/
│
├── App.jsx
└── main.jsx
```

**Principe** : organisation *par fonctionnalité* (`features/`). Chaque feature regroupe son slice Redux, son service et ses pages. Les composants partagés vivent dans `components/`.

---

## 🗺️ Pages et routes

La **page par défaut** est la page d'accueil `/` : les visiteurs peuvent explorer la boutique sans se connecter.

### A. Interface client

| Page | Route | Accès |
| --- | --- | --- |
| Accueil | `/` | Public |
| Produits | `/products` | Public |
| Détails produit | `/products/:id` | Public |
| Panier | `/cart` | Public |
| Checkout | `/checkout` | Client |
| Mes commandes | `/my-orders` | Client |
| Détails commande | `/my-orders/:id` | Client (propriétaire uniquement) |
| Profil | `/profile` | Client |
| À propos | `/about` | Public |
| Login | `/login` | Public |
| Register | `/register` | Public |
| Mot de passe oublié | `/forgot-password` | Public |

### B. Interface admin (layout avec sidebar)

| Page | Route | Accès |
| --- | --- | --- |
| Dashboard | `/admin` | Admin |
| Gérer les produits | `/admin/products` | Admin |
| Ajouter un produit | `/admin/products/new` | Admin |
| Modifier un produit | `/admin/products/:id/edit` | Admin |
| Gérer les catégories | `/admin/categories` | Admin |
| Gérer les commandes | `/admin/orders` | Admin |
| Détails commande | `/admin/orders/:id` | Admin |
| Gérer les utilisateurs | `/admin/users` | Admin |

> 💡 Ajout et modification d'un produit peuvent utiliser **le même composant de formulaire** réutilisable.

### Niveaux d'accès

- **Public** : Home, Products, Product Details, Cart, About, Login, Register, Forgot Password
- **Client** : Checkout, My Orders, Order Details, Profile
- **Admin** : Dashboard, Manage Products / Categories / Orders / Users

Un admin peut aussi accéder à la boutique client, mais un client **ne doit pas** accéder aux pages admin.

### Routes dynamiques

`:id` est lu avec le hook `useParams()` de React Router.

| Route | Signification |
| --- | --- |
| `/products/101` | Détails du produit 101 |
| `/my-orders/25` | Détails de la commande 25 |
| `/admin/products/101/edit` | Modifier le produit 101 |
| `/admin/orders/25` | Gérer la commande 25 |

---

## 🧭 Comportement de la navigation

### Boutons et liens

| Bouton / Lien | Comportement attendu |
| --- | --- |
| Shop Now | Aller à Products |
| Carte produit | Ouvrir Product Details |
| Add to Cart | Ajouter le produit au panier |
| Icône panier | Ouvrir le panier |
| Remove from Cart | Retirer le produit sélectionné |
| Checkout | Aller à Checkout (ou Login si non connecté) |
| Place Order | Créer la commande et afficher une confirmation |
| Login | Authentifier et rediriger |
| Register | Créer le compte et rediriger vers Login |
| Forgot Password | Ouvrir la page de récupération |
| Logout | Fermer la session et rediriger vers Home |
| My Orders | Afficher les commandes du client |
| Add / Edit Product | Ouvrir le formulaire de création / modification |
| Delete Product | Demander confirmation, puis supprimer |
| Manage Users | Ouvrir la gestion des utilisateurs |

### Règles après authentification

| Situation | Comportement attendu |
| --- | --- |
| Login client réussi | Redirection vers Home |
| Login admin réussi | Redirection vers Admin Dashboard |
| Inscription réussie | Redirection vers Login |
| Logout | Session effacée, redirection vers Home |
| Soumission Forgot Password | Message de confirmation |
| Client sur une page admin | Redirection vers Home ou page « Accès refusé » |
| Visiteur sur Checkout | Redirection vers Login |
| Visiteur sur My Orders | Redirection vers Login |
| URL invalide | Page **404 Not Found** |
| Utilisateur connecté ouvre Login | Redirection vers sa page d'accueil adaptée |

---

## 🔄 Systèmes CRUD

Le professeur exige **au moins 3 CRUD** ; le 4ᵉ (Users) est un bonus.

| CRUD | Create | Read | Update | Delete |
| --- | --- | --- | --- | --- |
| Produits | Ajouter un produit | Voir les produits | Modifier un produit | Supprimer un produit |
| Catégories | Ajouter une catégorie | Voir les catégories | Modifier une catégorie | Supprimer une catégorie |
| Commandes | Créer une commande | Voir les commandes | Changer le statut | Supprimer / annuler |
| Utilisateurs | Inscrire un utilisateur | Voir les utilisateurs | Modifier un utilisateur | Supprimer un utilisateur |

---

## 🌐 API VantaSpec

Site : <https://vantaspec.com> · Documentation : <https://vantaspec.com/api-docs> · Spécification : <https://vantaspec.com/api/openapi.json>

VantaSpec est un comparateur de prix de composants PC pour le **Royaume-Uni** (plus de 20 000 produits, 30 catégories : GPUs, CPUs, RAM, SSDs, moniteurs, laptops gaming, claviers, souris, etc.).

### ⚠️ Points importants à connaître

- **API en lecture seule** : on ne peut pas créer, modifier ou supprimer des produits sur VantaSpec. Les CRUD admin sur produits et catégories doivent donc s'appliquer à une **couche locale** (voir [Persistance LocalStorage](#-persistance-localstorage)).
- **Prix en livres sterling (£)** et chez des revendeurs britanniques : prévoir l'affichage de la devise (ou une conversion fixe documentée).
- **Pas de panier ni de paiement** chez VantaSpec : le panier et les commandes sont gérés entièrement par notre application.
- Les endpoints `session` (builds, favoris, alertes, forum…) ne sont **pas utilisables** depuis notre app : ils nécessitent un cookie de session du site VantaSpec.
- Les endpoints `/api/v1/public/*` et `/api/mcp` sont indiqués **« en préversion »** (réponse 404 pour l'instant) : ne pas s'appuyer dessus.
- Les endpoints publics de lecture autorisent le **CORS** depuis n'importe quelle origine, donc ils fonctionnent depuis le navigateur (GitHub Pages inclus).

### Endpoints utilisés

| Besoin de l'application | Endpoint | Auth |
| --- | --- | --- |
| Lister / rechercher / filtrer les produits | `GET /api/products/search` | Ouvert (clé optionnelle) |
| Suggestions pendant la saisie (SearchBar) | `GET /api/search/suggest?q=` | Ouvert |
| Liste des catégories + nombre de produits | `GET /api/categories` | Ouvert |
| Détails d'un produit (specs, offres, images) | `GET /api/mobile/product?slug=` | Ouvert |
| Options de filtres d'une catégorie (marques, specs) | `GET /api/mobile/filters?category=` | Ouvert |
| Comparer des produits côte à côte | `GET /api/compare?slugs=a,b` | Ouvert |
| Historique de prix (graphique) | `GET /api/products/price-history?productId=&days=` | Ouvert |

#### Paramètres de `/api/products/search`

| Paramètre | Description |
| --- | --- |
| `q` | Terme de recherche |
| `category` | Slug de catégorie (ex. `gpus`, `ram`, `monitors`) |
| `brand` | Nom de la marque |
| `page` | Numéro de page (défaut : 1) |
| `limit` | Résultats par page (défaut : 12, max : 50) |
| `inStock` | `1` pour ne garder que les produits en stock |
| `sort` | `popular`, `cheapest_in_stock`, `price_asc`, `price_desc`, `offers`, `newest`, `name` |
| `minPrice` / `maxPrice` | Fourchette de prix en livres |
| `specs` | Filtres de specs, ex. `Capacity:32 GB\|Type:DDR5` |

Réponse : `{ products, total, page, totalPages, correctedQuery? }`

### Exemples d'appels

```bash
# Recherche
curl "https://vantaspec.com/api/products/search?q=rtx+5090&limit=5"

# Produits d'une catégorie, triés par prix croissant
curl "https://vantaspec.com/api/products/search?category=gpus&sort=price_asc&limit=12&page=1"

# Catégories
curl "https://vantaspec.com/api/categories"

# Détails d'un produit
curl "https://vantaspec.com/api/mobile/product?slug=gigabyte-geforce-rtx-5060-ti-eagle-oc"
```

### Limites de débit

Un appel anonyme est limité **par adresse IP**. Une clé API (préfixe `vspec_`, créée dans les paramètres de profil VantaSpec) relève le plafond : 100 requêtes/jour (Free), 1 000 (Basic), 10 000 (Pro).

> ⚠️ Une clé placée dans un projet frontend est **visible** dans le bundle. Ne jamais la committer : utiliser un fichier `.env` (ignoré par Git) et considérer la clé comme publique.

Les réponses limitées contiennent `X-RateLimit-Limit` et `X-RateLimit-Remaining` ; un `429` ajoute `Retry-After`.

### Exemple de `services/api.js`

```js
const BASE_URL = "https://vantaspec.com/api";

async function request(path, params = {}) {
  const url = new URL(`${BASE_URL}${path}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") url.searchParams.set(key, value);
  });

  const headers = {};
  const apiKey = import.meta.env.VITE_VANTASPEC_KEY; // optionnel
  if (apiKey) headers["x-api-key"] = apiKey;

  const res = await fetch(url, { headers });
  if (res.status === 429) {
    throw new Error("Limite de requêtes atteinte, réessayez plus tard.");
  }
  if (!res.ok) throw new Error(`Erreur API : ${res.status}`);
  return res.json();
}

export const api = {
  searchProducts: (params) => request("/products/search", params),
  suggest: (q) => request("/search/suggest", { q }),
  getCategories: () => request("/categories"),
  getProduct: (slug) => request("/mobile/product", { slug }),
  getFilters: (category) => request("/mobile/filters", { category }),
  compare: (slugs) => request("/compare", { slugs: slugs.join(",") }),
  getPriceHistory: (productId, days = 30) =>
    request("/products/price-history", { productId, days }),
};
```

> 🔎 La forme exacte des objets `Product` n'est pas détaillée dans la documentation. Faire un `console.log` d'une réponse réelle avant de figer `ProductCard` et les slices.

---

## 🧠 Gestion d'état (Redux Toolkit)

| Slice | Responsabilité |
| --- | --- |
| `authSlice` | Utilisateur connecté, rôle, session simulée |
| `productsSlice` | Liste, filtres, pagination, produit sélectionné, produits admin locaux |
| `categoriesSlice` | Catégories (API + catégories ajoutées localement) |
| `cartSlice` | Articles du panier, quantités, total |
| `ordersSlice` | Commandes passées, statuts |
| `usersSlice` | Comptes clients (vue admin) |

Utiliser `createAsyncThunk` pour les appels à l'API VantaSpec, avec les états `loading`, `error` et `data`.

---

## 💾 Persistance LocalStorage

Comme il n'y a pas de backend, le LocalStorage joue le rôle de base de données.

| Clé | Contenu |
| --- | --- |
| `users` | Comptes inscrits (mots de passe **hachés ou simulés**, jamais affichés à l'admin) |
| `session` | Utilisateur actuellement connecté |
| `cart` | Contenu du panier |
| `orders` | Commandes passées |
| `customProducts` | Produits créés par l'admin |
| `productOverrides` | Modifications locales de produits venant de l'API |
| `deletedProductIds` | Produits de l'API masqués par l'admin |
| `customCategories` | Catégories ajoutées ou modifiées par l'admin |

**Stratégie pour les CRUD sur les produits** (API en lecture seule) :

1. **Create** : le produit est enregistré dans `customProducts`.
2. **Read** : fusion de la liste de l'API, des `customProducts` et des `productOverrides`, en excluant `deletedProductIds`.
3. **Update** : produit local → modifié dans `customProducts` ; produit de l'API → modification stockée dans `productOverrides`.
4. **Delete** : produit local → retiré ; produit de l'API → son id est ajouté à `deletedProductIds`.

Un **compte admin par défaut** doit être créé au premier lancement pour pouvoir tester l'interface d'administration.

---

## 🚀 Installation et lancement

```bash
# 1. Cloner le dépôt
git clone https://github.com/<votre-utilisateur>/<nom-du-projet>.git
cd <nom-du-projet>

# 2. Installer les dépendances
npm install

# 3. (Optionnel) Ajouter une clé API VantaSpec
echo "VITE_VANTASPEC_KEY=vspec_votre_cle" > .env

# 4. Lancer le serveur de développement
npm run dev
```

Dépendances principales :

```bash
npm install react-router-dom @reduxjs/toolkit react-redux
```

---

## 🌍 Déploiement GitHub Pages

1. Installer `gh-pages` :
   ```bash
   npm install --save-dev gh-pages
   ```
2. Dans `package.json`, ajouter :
   ```json
   {
     "homepage": "https://<votre-utilisateur>.github.io/<nom-du-projet>",
     "scripts": {
       "predeploy": "npm run build",
       "deploy": "gh-pages -d dist"
     }
   }
   ```
3. Si le projet utilise Vite, définir `base: "/<nom-du-projet>/"` dans `vite.config.js`.
4. Utiliser **`HashRouter`** (ou une redirection `404.html`), car GitHub Pages ne gère pas les routes côté serveur.
5. Lancer :
   ```bash
   npm run deploy
   ```

---

## 🏁 Priorités de développement

**Obligatoire (exigences du professeur)**

- Pages d'authentification
- Page d'accueil
- Page À propos
- Au moins 3 CRUD
- Routing
- Redux / Redux Toolkit
- Bonne UI et structure de projet organisée

**Essentiel au concept de la boutique**

- Catalogue produits
- Détails produit
- Panier
- Checkout

**Fonctionnalités complémentaires recommandées**

- Dashboard admin
- Gestion des utilisateurs
- Recherche et filtres
- Historique des commandes

**Optionnel**

- Favoris / Wishlist
- Avis produits
- Vrai paiement
- Vraie récupération de mot de passe par email

---

## 📜 Crédits

Données produits : [VantaSpec](https://vantaspec.com). Projet réalisé dans le cadre d'un TP React à l'ISMO (OFPPT).