# LevTech — Full Project Report

**Academic team project · PC hardware e-commerce storefront (frontend only)**  
**Repository:** `https://github.com/taha6nadir/levtech`  
**Live demo:** `https://taha6nadir.github.io/levtech/#/`  
**Report date:** 22 December 2026

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Project Context](#2-project-context)
3. [Objectives and Requirements](#3-objectives-and-requirements)
4. [Team Organization](#4-team-organization)
5. [Architecture](#5-architecture)
6. [Storefront and Product Catalogue](#6-storefront-and-product-catalogue)
7. [Authentication and User Management](#7-authentication-and-user-management)
8. [Cart, Checkout and Orders](#8-cart-checkout-and-orders)
9. [Administration](#9-administration)
10. [API Integration and Deployment](#10-api-integration-and-deployment)
11. [End-to-End Data Flows](#11-end-to-end-data-flows)
12. [Verification and Quality Checks](#12-verification-and-quality-checks)
13. [Known Limits and Security Notes](#13-known-limits-and-security-notes)
14. [Deliverables and Documentation](#14-deliverables-and-documentation)
15. [Conclusion](#15-conclusion)

---

## 1. Executive Summary

**LevTech** is a React single-page application that simulates a PC hardware and gaming e-commerce store. It combines a real external product catalogue (**VantaSpec**) with a complete customer shopping experience and an administration workspace, all implemented in the browser with **Redux Toolkit** and **LocalStorage**.

The application was built collaboratively by three developers under a shared technical agreement (`ensemble.md`) defining common Redux slices, data structures, and route names. The final merged application on `main` includes:

- A full multi-category product catalogue (30 API-backed categories), filtering, sorting, pagination, global search, product detail pages, and favorites.
- Simulated authentication (registration, login, forgot password), role-based route guards, customer profiles, and admin user management.
- A working shopping cart, checkout validation, order history, cancellation, and admin order management.
- Admin CRUD for products (local overlay over the read-only API), categories, users, and orders, plus a dashboard.
- Deployment to **GitHub Pages** with hash-based routing and a Vercel proxy for live catalogue requests.

**Status:** the production build compiles successfully. The merged test suite currently has 11 passing and 15 failing tests caused by integration mismatches between the independently developed feature test harnesses and the merged store/App (detailed in §12). No backend, payment processor, or secure authentication server exists — this is an academic frontend simulation.

---

## 2. Project Context

| Item | Details |
| --- | --- |
| Project name | `levtech` (LevTech — "Engineer your next level") |
| Workspace | `C:\Users\LEGION\OneDrive\Documents\Amine\levtech` |
| Application type | Client-side SPA (Create React App, no SSR) |
| Frontend | React 19, React Router 7 (`HashRouter`), Redux Toolkit 2, React Redux 9, Axios |
| Styling | Custom CSS (responsive layouts, orange/graphite visual identity) |
| Testing | Jest, React Testing Library, `@testing-library/user-event` |
| Build & deploy | `react-scripts` 5, `gh-pages`, GitHub Pages (`/levtech/#/`), Vercel API proxy |
| External data | VantaSpec hardware catalogue API (`https://vantaspec.com`) |
| Persistence | Browser `localStorage` only (no database) |
| Branches | `main` (integrated delivery), `ProductsCatalog` (catalogue work branch), `gh-pages` (deployment) |
| Live demo | https://taha6nadir.github.io/levtech/#/ |

### Documentation present in the repository

| File | Role |
| --- | --- |
| `MarkDown.md` | French project specification: roles, professor requirements, stack, structure, routes, CRUD requirements, deployment |
| `ensemble.md` | Shared technical agreement between the three developers: Redux slices, data structures, route names, shared rules |
| `DEVELOPER_3_REPORT.md` | Individual implementation and verification report for Developer 3 (cart, categories, orders) |
| `SaidixMohamedxAmine_Report.md` | Individual report for the catalogue/search/product-detail work (Developer 1) |
| `README.md` | Public project overview, features, setup, architecture, deployment notes, 24 screenshots |
| `PROJECT_REPORT.md` | This document — consolidated report for the entire integrated project |

---

## 3. Objectives and Requirements

### 3.1 Project goals

- Build a modern online store for PC hardware and gaming accessories using React.
- Let customers browse categories, search/filter products, inspect technical specifications and offers, manage favorites, build a cart, and place orders.
- Provide an admin dashboard for managing products, categories, orders, and customer accounts.
- Use clean component-based architecture, centralized state, client-side routing, and browser persistence.

### 3.2 Professor requirements mapped to delivery

| Requirement | Delivered implementation |
| --- | --- |
| Authentication (Login, Register, Forgot Password) | `Login.jsx`, `register.jsx`, `ForgotPassword.jsx`, `AuthSlice.js`, `AuthContext.jsx`, seeded demo accounts, simulated sessions |
| Home page | `HomePage.jsx` with hero search, 30-category grid, hardware/homelab menus, featured presentation |
| At least 3 complete CRUDs | **Products** (`catalogSlice`), **Categories** (`categoriesSlice`), **Users** (`usersSlice`), **Orders** (`ordersSlice` status/delete) |
| Routing | Centralized in `src/App.jsx` using React Router with `HashRouter` and role guards |
| State management | Redux Toolkit with 8 slices in `src/app/store.js` |
| UI/UX | Responsive dark/orange branded interface, shared header/footer/admin sidebar, toasts (`notify.js`), loading/empty/error states, 24 desktop screenshots |
| Organized project structure | `src/app`, `src/components`, `src/features/*`, `src/services`, `src/styles`, `src/assets` |
| Real hardware data | VantaSpec API via Axios through dev proxy and Vercel production proxy |

---

## 4. Team Organization

Work was coordinated through a shared contract (`ensemble.md`) specifying slice ownership, data models, and route names.

| Developer | Area of responsibility | Main files |
| --- | --- | --- |
| **Developer 1** (Saidix Mohamed Amine) | Product catalogue, all categories, search/filters/pagination, product detail page, favorites, local admin product catalog | `src/features/products/*`, `src/features/favorites/*`, `src/features/admin/*`, `src/services/api.js`, `src/styles/products.css`, `src/styles/product-detail.css` |
| **Developer 2** | Authentication, registration/password recovery, customer profile, user management, role guards, account/persist integration | `src/features/auth/*`, `src/features/users/*`, `src/app/persist.js`, `src/styles/auth.css`, `src/styles/customer-pages.css` |
| **Developer 3** | Cart, checkout, orders, category CRUD, commerce helpers/tests, admin navigation | `src/features/cart/*`, `src/features/orders/*`, `src/features/categories/categoriesSlice.js`, `src/features/categories/pages/AdminCategories.jsx`, `src/features/commerce.test.jsx`, `src/features/cart/pages/commerce.css` |
| **Shared / integration** | Central routing, store, shared layout and styling, deployment | `src/App.jsx`, `src/app/store.js`, `src/index.js`, `src/components/layout/*`, `src/components/common/*`, `vercel.json`, `README.md` |

> Note: several files were co-edited during integration. For example, `src/features/categories/data/categories.js` (catalogue data) and `src/features/categories/categoriesSlice.js` (category CRUD) live in the same feature folder but serve different parts of the system: the static category definitions drive the storefront category grid and slugs, while `categoriesSlice` loads API categories and maintains local admin overrides.

---

## 5. Architecture

### 5.1 Folder structure

```text
levtech/
├── api/                       # Server-side catalogue proxy (Vercel function / rewrite target)
├── public/                    # Static public assets
├── screenshots/               # 24 desktop captures for documentation
├── src/
│   ├── app/
│   │   ├── store.js           # Redux store: 8 slices + preloaded persisted state
│   │   └── persist.js         # LocalStorage load/save + guest→customer cart merge
│   ├── assets/                # Branding SVG logos, banners, fonts
│   ├── components/
│   │   ├── common/            # About, Feedback/notify, NotFound
│   │   ├── layout/            # Header, Footer, AdminLayout
│   │   └── ui/                # Icons.jsx
│   ├── features/
│   │   ├── admin/             # Local product catalog overlay + admin product form/page
│   │   ├── auth/              # AuthSlice, AuthContext, ProtectedRoute, login/register/forgot
│   │   ├── cart/              # Cart slice/helpers, useAddProduct, Cart, Checkout
│   │   ├── categories/        # Static category data, HomePage, categoriesSlice, AdminCategories
│   │   ├── favorites/         # Favorites slice + LikedPage
│   │   ├── orders/            # Orders slice, order table, customer and admin order pages
│   │   ├── products/          # Products slice, adapter, cache, ProductCard, listing/detail/search
│   │   └── users/             # Users slice, Profile, ManageUsers
│   ├── services/api.js        # Axios client and VantaSpec API calls
│   ├── styles/                # Modular CSS files
│   ├── App.jsx                # Central routing and AdminDashboard
│   ├── index.js               # ReactDOM.createRoot + Provider + HashRouter
│   └── setupProxy.js          # Dev proxy: /api → https://vantaspec.com
├── .env.example               # Optional server-side API key / proxy origin
├── vercel.json                # API rewrites + SPA fallback
└── package.json
```

### 5.2 Redux store (`src/app/store.js`)

| Slice | State | Responsibility |
| --- | --- | --- |
| `auth` | `{ user }` | Current signed-in profile (password stripped), `login`, `logout` |
| `users` | `{ users }` | Registered accounts, seeded admin/customer, `addUser`, `updateUser`, `deleteUser`, `resetPassword`, `toggleUserStatus`, `updateUserRole` |
| `products` | `{ pages, currentKey, requestId, status, error }` | Async catalogue pages keyed by query, cache + request guards |
| `catalog` | `{ created, edits, deleted }` | Local admin product overlay over the read-only API |
| `favorites` | `{ items }` | Liked product snapshots, toggle/remove/replace/clear |
| `categories` | `{ base, overrides, categories, status, error }` | API categories merged with local admin overrides |
| `cart` | `{ items }` | Cart lines with product snapshots, add/update/remove/clear/replace |
| `orders` | `{ orders }` | Order records with immutable item snapshots, statuses |

### 5.3 Persistence (`src/app/persist.js` + feature-level storage)

`persist.js` loads state before store creation and subscribes to store changes, saving only when relevant slices change (not on every product fetch). Cart and favorites are keys per account (`guest` vs `user:<id>`), and a guest cart is merged into the customer cart on login with stock-aware quantity clamping.

| LocalStorage key | Owner / content |
| --- | --- |
| `levtech:users` | Registered user accounts |
| `levtech:session` | Current session (`{ id }`) |
| `levtech:cart:<owner>` / legacy `cart` | Per-account cart items |
| `levtech:favorites:<owner>` | Per-account liked products |
| `vantaspec:catalog` | Admin product overlay (`created`, `edits`, `deleted`) |
| `levtech:category-overrides` | Admin category overrides |
| `orders` | Orders (read/written by `ordersSlice`) |
| `vantaspec:known-products` | Cached full product data for direct detail links (capped) |
| `vantaspec:role` | Legacy/simplified role key used by `AuthContext` |

### 5.4 Routing and guards (`src/App.jsx` + `src/index.js`)

`HashRouter` is used so the static GitHub Pages deployment works on deep links without server rewrites for the SPA itself. Routes are defined centrally in `App.jsx`.

| Route | Page | Access |
| --- | --- | --- |
| `/` | `HomePage` | Public |
| `/products`, `/search` | `SearchPage` (global search) | Public |
| `/category/:slug` | `CategoryPage` | Public |
| `/products/:id`, `/product/:slug` | `ProductDetailPage` | Public |
| `/liked` | `LikedPage` | Non-admin / store actions |
| `/about` | `About` | Public |
| `/cart` | `Cart` | Non-admin / store actions |
| `/checkout` | `Checkout` | Customer (`ProtectedRoute role="customer"`) |
| `/my-orders`, `/my-orders/:id` | `MyOrders`, `OrderDetails` | Customer |
| `/profile` | `Profile` | Authenticated |
| `/login`, `/register`, `/forgot-password` | Auth pages | Public |
| `/admin` | `AdminDashboard` | Admin (`ProtectedRoute role="admin"` + `AdminLayout`) |
| `/admin/products` | `AdminProductsPage` | Admin |
| `/admin/categories` | `AdminCategories` | Admin |
| `/admin/orders`, `/admin/orders/:id` | `AdminOrders`, `AdminOrderDetails` | Admin |
| `/admin/users` | `ManageUsers` | Admin |
| `*` | `NotFound` | Public |

- **`ProtectedRoute`** looks up the signed-in user in `state.users.users`, requires `isActive`, and enforces an optional `role`; unauthenticated users go to `/login`, wrong-role users go to `/`.
- **`NonAdminShopActions`** redirects admins away from customer shopping actions (`/liked`, `/cart`) to `/admin`.
- `App` dispatches `loadCategories()` on mount to fetch API categories once.

---

## 6. Storefront and Product Catalogue

### 6.1 Home and category navigation

`HomePage.jsx` presents the brand hero, global hardware search, hardware/homelab menus, and a 30-category grid built from `src/features/categories/data/categories.js` (entries of `[icon, label, partCount, slug]`). `ENABLED_CATEGORY_SLUGS` is derived directly from the category list, so **every API category is enabled** and links to `/category/<slug>`.

Category labels and menu mappings were unified so names match across the navigation menu and catalogue grid (notably `CPU Coolers` → `coolers` and `Power Supplies` → `psus`). Header search and hero search navigate to `/search?q=...` for global, cross-category search.

### 6.2 Shared listing page (`ProductListPage.jsx`)

`CategoryPage` (reads `:slug`) and `SearchPage` (reads `q`) both render `ProductListPage`, which provides:

- Search input with URL query sync, submit, and clear.
- Sort options (popularity, price ascending/descending, offers, name).
- Free-text **Brand** filter (works across all categories).
- Minimum / maximum price filter and "clear filters".
- Pagination (page size 12) with total/page counts.
- Loading skeleton, error with retry, and empty state.
- Merging of API products with the local admin catalog via `applyCatalog`.

### 6.3 Products Redux cache (`productsSlice.js`)

- Query key: `category | page | limit | q | sort | brand | minPrice | maxPrice` (`all` for global search).
- `viewPage(query)` switches the visible key synchronously; cached pages become `ready` immediately, uncached ones `loading`.
- `fetchCategoryProducts` thunk calls `fetchProducts` with an abort `signal`; its `condition` skips refetching already-cached queries unless `force` is set.
- `requestId` guard ensures only the latest in-flight response updates visible status/error; failed requests are not cached so retry works.

### 6.4 Product cards and detail page

- `ProductCard.jsx` shows image, category label (from `product.category?.name`), name, brand, price/range, offers count, Like button, and Add to cart button. The whole card navigates internally to `/product/:slug` (no external retailer links). `Like` and `Add to cart` stop propagation so they don't trigger navigation.
- **Add to cart is fully wired on the integrated `main` branch** through `useAddProduct(product)` + `productAdapter.js`: it validates active status, positive price, stock availability, and admin role, dispatches `addToCart`, shows a notification, and navigates to `/cart`.
- `ProductDetailPage.jsx` (`/product/:slug`, also `/products/:id`) shows breadcrumb, large image, category/title/brand, best price and range, stock, Like, Add to cart, retailer offers as plain text (prices/stock/retailer, no outbound links), description, and a specs table (brand, model, MPN, GTIN, category, release date, retailer count, best price).
- Because VantaSpec has no reliable product-by-id endpoint, detail data is resolved in order: **navigation state → known-products cache → local admin catalog → `fetchProductBySlug` API fallback (direct lookup then search with exact slug/id match) → NotFound**. Admin edits/deletes are respected, and favorite snapshots are upgraded to full product data when available.

### 6.5 Favorites

`favoritesSlice.js` stores liked product snapshots with toggle/remove/replace/clear actions. Likes are gated by simulated login via `AuthContext` (`useAuth().isLoggedIn` / `openLogin`), persisted per account, and displayed on `/liked` with removal support.

---

## 7. Authentication and User Management

- **Slices/context:** `AuthSlice.js` holds the current profile (`login`, `logout`); `usersSlice.js` holds accounts with seeded demo credentials (`admin` / `admin@levtech.com` and `nadir` / `nadirtaha29@gmail.com`) plus CRUD actions (`addUser`, `updateUser`, `deleteUser`, `resetPassword`, `toggleUserStatus`, `updateUserRole`).
- **Pages:** `Login.jsx`, `register.jsx`, `ForgotPassword.jsx`, `Profile.jsx`, `ManageUsers.jsx`, plus `AuthContext.jsx` (simulated role/login modal used by catalogue features) and `ProtectedRoute.jsx`.
- **Password handling:** the persisted session strips `password` from `state.auth.user` (`delete profile.password`), and admin interfaces must never display customer passwords. Passwords are only simulated for the academic project.
- **Account persistence:** `levtech:users`, `levtech:session`, plus per-account cart and favorites; guest cart merges on customer login.

---

## 8. Cart, Checkout and Orders

### 8.1 Cart (`src/features/cart/`)

- `cartSlice.js`: `addToCart`, `updateQuantity`, `removeFromCart`, `clearCart`, `replaceItems`, selectors `selectCartItems`, `selectCartCount`, `selectCartTotal` (£, 2 decimals).
- Items keep a snapshot (`productName`, `unitPrice`, `image`, `stock`, `slug`) so the cart works even when live product data isn't loaded; `cartHelpers.resolveCartItems` prefers live `products` data and falls back to the snapshot.
- `getCartError` blocks invalid quantities, missing/unavailable prices, inactive products, and quantities exceeding known stock.
- `useAddProduct.js` is the integration hook used by product cards and detail pages; admins cannot add to cart.

### 8.2 Checkout (`Checkout.jsx`)

- Requires an authenticated customer (`ProtectedRoute role="customer"`).
- Validates shipping address fields and cart errors before creating an order.
- Uses immutable product-name and price snapshots, clears the cart, and navigates to confirmation.
- Handles persistence failures with an error/retry path while preserving the cart; if the order saves but clearing the cart fails, confirmation is shown with a warning instead of inviting a duplicate submission.

### 8.3 Orders (`src/features/orders/`)

- `ordersSlice.js`: `placeOrder`, `updateOrderStatus`, `cancelOrder`, `deleteOrder`; persisted in `orders` LocalStorage.
- Statuses: `Pending`, `Confirmed`, `Shipped`, `Delivered`, `Cancelled`.
- Customer pages: `MyOrders.jsx` (own orders only), `OrderDetails.jsx` (owner-only, cancellation allowed unless Delivered/Cancelled).
- Admin pages: `AdminOrders.jsx` (search, status filter, details, status update, confirmed deletion), `AdminOrderDetails.jsx`, shared `OrderTable.jsx`.

---

## 9. Administration

Access is guarded by `ProtectedRoute role="admin"` and wrapped in `AdminLayout` (sidebar + topbar).

| Admin area | Capabilities | Key files |
| --- | --- | --- |
| Dashboard | Store stats (orders, customers, categories, non-cancelled order value), recent orders, catalogue activity (local adds/edits/hides) | `AdminDashboard` in `src/App.jsx` |
| Products | Category-aware listing of API products + local overlay, create/edit/delete/restore/reset; form with category select `{ name, slug }`, live preview, validation; filter matching and cross-category isolation in `applyCatalog` | `AdminProductsPage.jsx`, `ProductFormModal.jsx`, `catalogSlice.js`, `catalog.js` |
| Categories | API-backed category list (`loadCategories` thunk) merged with local `created`/`edits`/`deleted` overrides in `levtech:category-overrides`; create/read/update/delete with search, required-name/duplicate checks, image URL validation, confirmation, and deletion guard when products still reference a category | `categoriesSlice.js`, `AdminCategories.jsx`, `AdminNavigation.jsx` |
| Orders | Search, status filtering, details, status transitions, confirmed deletion | `AdminOrders.jsx`, `AdminOrderDetails.jsx`, `OrderTable.jsx` |
| Users | View/search accounts, activate/deactivate, change roles, delete; no password display | `ManageUsers.jsx`, `usersSlice.js` |

Because the VantaSpec API is **read-only**, product and category admin changes are local overlays layered over API responses, not server writes.

---

## 10. API Integration and Deployment

### 10.1 Axios service (`src/services/api.js`)

- Axios instance with `baseURL = REACT_APP_API_BASE || ''` and a 20 s timeout.
- On `*.github.io` production hosts, `baseURL` defaults to the trusted Vercel proxy `https://levtech-lake.vercel.app`.
- `fetchProducts({ category, page, limit, q, sort, brand, minPrice, maxPrice, signal })` → `GET /api/products/search`, sending only non-empty params; returns `{ products, total, page, totalPages }`.
- `fetchCategories({ signal })` → `GET /api/categories`, normalizes `{ id, apiId, slug, name, description, image, count, source }`.
- `fetchProductBySlug(slug, { signal })` → direct product endpoint (`/api/products/:slug` locally, `/api/mobile/product?slug=...` on GitHub Pages) with search-based exact slug/id fallback.

### 10.2 Proxies and secrets

- **Development:** `src/setupProxy.js` forwards `/api` to `https://vantaspec.com` with `changeOrigin`, and attaches `x-api-key` from `process.env.VANTASPEC_API_KEY` when configured.
- **Production:** `vercel.json` rewrites `/api/categories`, `/api/products/search`, `/api/mobile/product` to `/api/vantaspec?path=...`, plus an SPA fallback rewrite ` /((?!api/).*) → /index.html`.
- **`.env.example`** documents `VANTASPEC_API_KEY` (server-side only, never `REACT_APP_`) and optional `REACT_APP_API_BASE`. No secret key is committed.

### 10.3 Deployment

`npm run deploy` runs `predeploy` (`npm run build`) and publishes `build/` to the `gh-pages` branch via `gh-pages -d build --nojekyll`. The site is hosted at `https://taha6nadir.github.io/levtech/#/` using `HashRouter` so deep links resolve on static hosting.

---

## 11. End-to-End Data Flows

### 11.1 Clicking a category → displayed products

1. User clicks a category card or nav item → `/category/<slug>`.
2. `CategoryPage` reads `:slug`, resolves the label with `categoryLabelBySlug`, renders `ProductListPage`.
3. `ProductListPage` dispatches `viewPage(query)` and `fetchCategoryProducts(query)`.
4. `productsSlice` checks `pages[queryKey]`; `condition` skips the network call if cached.
5. On a cache miss, `api.fetchProducts` calls `/api/products/search` via Axios (dev proxy or Vercel proxy).
6. `fulfilled` stores the page in Redux under the query key; `requestId` ensures stale responses are ignored.
7. `applyCatalog` overlays local admin edits/deletes/creations; `ProductCard` items render.
8. Clicking a card navigates to `/product/:slug` and `useAddProduct` enables Add to cart for eligible customers.

### 11.2 Adding to cart → order

`ProductCard`/`ProductDetailPage` → `useAddProduct` validates eligibility → `addToCart` → `/cart` (live prices/stock via `resolveCartItems`, errors via `getCartError`) → `/checkout` (customer guard, address validation) → `placeOrder` with immutable snapshots → `clearCart` → order history (`/my-orders`) and admin order management (`/admin/orders`).

### 11.3 Login → persistence and access

`Login` validates against `users` → `login` sets `state.auth.user` (without password) → `persist.js` writes `levtech:session`, switches cart/favorites owner key, merges guest cart → `ProtectedRoute` and `NonAdminShopActions` now resolve customer/admin permissions.

---

## 12. Verification and Quality Checks

Checks were executed on the **merged `main` branch** (`42a35bb`) at report time.

### 12.1 Production build

```powershell
npm run build
```

**Result: PASS** — "Compiled successfully." Output: `main.4908a0ff.js` (144.59 kB gzip), `main.3dcaff9f.css` (20.51 kB gzip), `453.6900fbcc.chunk.js` (1.77 kB gzip). Built assuming hosting at `/levtech/`.

### 12.2 Automated test suite

```powershell
$env:CI='true'; npm test -- --watchAll=false --runInBand
```

**Result: 2 suites failed, 2 passed — 11 passed, 15 failed, 26 total.**

| Suite | Result |
| --- | --- |
| `src/features/cart/cartSlice.test.js` | PASS |
| `src/features/categories/categoriesSlice.test.js` | PASS |
| `src/features/commerce.test.jsx` | FAIL — 15 failures |
| `src/App.test.js` | FAIL — 1 failure |

**Root causes (integration drift from independently developed feature branches):**

1. **Test harness store missing slices:** `commerce.test.jsx` builds a custom store containing only the commerce slices; the integrated `Header` now calls `selectFavoriteCount(state)` which reads `state.favorites.items`, causing most failures (`Cannot read properties of undefined (reading 'items')`).
2. **`App.test.js` missing `<Provider>`:** the integrated `App` calls `useDispatch()` to dispatch `loadCategories()`, but the first test renders `<App />` without a Redux `Provider`.
3. **Category source changed:** `categoriesSlice.js` was updated to fetch API categories with local overrides, while `commerce.test.jsx` still expects locally seeded categories (e.g. `Gaming Mice`, duplicate-name alert).

These are test-harness mismatches rather than build blockers; the production bundle compiles. Before the merge, `DEVELOPER_3_REPORT.md` recorded 26/26 passing tests on Developer 3's branch, and `SaidixMohamedxAmine_Report.md` recorded 20/20 passing tests on `ProductsCatalog`. Re-aligning the two test files with the integrated store/category implementation is the main follow-up quality task.

### 12.3 Earlier milestone checks

- Category/search generalization: 16/16 tests passing; `npm run build` successful; dev routes `/category/gpus` and `/search?q=rtx` returned 200.
- Product detail implementation: 21/21 tests passing; `npm run build` successful; `/product/...` returned 200.
- Auth cleanup (`ProductsCatalog`): 20/20 tests passing.
- Developer 3 branch: 26 tests across 4 suites, ESLint clean, production build passing, public cart browser checks passing; authenticated browser checks were partially blocked by a login handoff timeout.

---

## 13. Known Limits and Security Notes

- **Frontend-only demo:** authentication, roles, checkout, and persistence are simulated in the browser. There is no database, secure authentication server, or payment processing. Route guards and LocalStorage are not server-side security; do not use real passwords or payment data.
- **Read-only external API:** admin product/category changes are local overlays only and do not modify VantaSpec. Catalogue availability depends on the external API and proxy.
- **No product-by-id endpoint:** product detail relies on navigation state/cache plus a search-and-exact-match fallback, so direct links to uncommon products may fail if the search query doesn't surface them.
- **Hash routing:** `#/` URLs are used for GitHub Pages compatibility; this differs from the clean path routes listed in the early agreement (`ensemble.md`), though aliases exist (e.g. `/products` and `/search`, `/products/:id` and `/product/:slug`).
- **LocalStorage-only data:** clearing browser storage resets demo users, orders, cart, favorites, and admin overlays; data is per browser/device.
- **Admin restrictions:** admins are redirected away from customer shopping actions (`/cart`, `/liked`) and cannot add products to cart; category deletion is blocked when referenced by available products.
- **Test suite drift:** 15 failing tests on merged `main` as described in §12.2.
- **No SSR:** CRA client-side SPA; deployment requires hash routing or SPA rewrite rules.

---

## 14. Deliverables and Documentation

### Main application files

| Area | Key files |
| --- | --- |
| Entry & routing | `src/index.js`, `src/App.jsx` |
| Store & persistence | `src/app/store.js`, `src/app/persist.js` |
| API & proxy | `src/services/api.js`, `src/setupProxy.js`, `vercel.json`, `.env.example` |
| Storefront | `src/features/categories/pages/HomePage.jsx`, `src/features/categories/data/categories.js`, `src/components/layout/Header.jsx`, `src/components/layout/Footer.jsx`, `src/components/ui/Icons.jsx` |
| Products | `src/features/products/productsSlice.js`, `productAdapter.js`, `knownProducts.js`, `commerceSelectors.js`, `pages/ProductListPage.jsx`, `CategoryPage.jsx`, `SearchPage.jsx`, `ProductDetailPage.jsx`, `components/ProductCard.jsx` |
| Favorites | `src/features/favorites/favoritesSlice.js`, `pages/LikedPage.jsx` |
| Auth & users | `src/features/auth/*`, `src/features/users/*` |
| Cart & orders | `src/features/cart/*`, `src/features/orders/*` |
| Admin | `src/features/admin/*`, `src/features/categories/pages/AdminCategories.jsx`, `src/components/layout/AdminLayout.jsx` |
| Styles | `src/styles/*.css`, `src/features/*/*.css`, `src/features/cart/pages/commerce.css` |
| Tests | `src/App.test.js`, `src/features/commerce.test.jsx`, `src/features/cart/cartSlice.test.js`, `src/features/categories/categoriesSlice.test.js` |

### Repository documentation

- `README.md` — public overview, installation, architecture, live demo, screenshot gallery.
- `MarkDown.md` — original French specification and requirements.
- `ensemble.md` — shared team technical agreement.
- `DEVELOPER_3_REPORT.md` — Developer 3 individual report.
- `SaidixMohamedxAmine_Report.md` — Developer 1 individual report.
- `PROJECT_REPORT.md` — this consolidated full-project report.

### Git delivery

- Main integrated branch: `main` (GitHub `origin/main`), latest report commit `42a35bb`.
- Individual catalogue branch: `ProductsCatalog` (`a9a9086` — "Add category/search pages and product details").
- Deployment branch: `gh-pages`.
- Remote: `https://github.com/taha6nadir/levtech`.

---

## 15. Conclusion

LevTech delivers a complete frontend simulation of a PC hardware e-commerce platform: a real-data multi-category catalogue with search, filters, pagination and detail pages; simulated customer accounts, favorites, cart, checkout and order history; and an administration suite covering products, categories, orders, users and store statistics. The three developers' work was merged into a single Redux/React Router application deployed on GitHub Pages with a Vercel API proxy.

The production build compiles successfully. The main remaining technical debt is test-suite realignment after integration (15 failing tests caused by outdated test stores/assumptions) and the inherent limits of a frontend-only academic demo with a read-only external catalogue API. Overall, the project satisfies the academic requirements for authentication, home page, multiple CRUDs, routing, state management, UI/UX, and organized architecture.
