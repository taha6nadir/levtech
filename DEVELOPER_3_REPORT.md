# Developer 3 — Implementation and verification report

Date: 11 December 2026

Final automated checks rerun: 12 December 2026.

## Work completed

### Cart and checkout
- Added cart state, quantity updates, removal, clearing and totals in pounds (£).
- Added the cart and checkout pages, including empty states and shipping-address validation.
- Read live product names, prices and stock from `state.products.products` when available; otherwise use cart snapshots.
- Block checkout for unavailable prices, invalid quantities, inactive products and insufficient known stock.
- Create orders with immutable product-name and price snapshots, clear the cart and navigate to confirmation.
- Handle failed order persistence with an error and retry support while keeping the cart.
- If an order saves but clearing the cart fails, show confirmation with a warning rather than invite a duplicate submission.

### Categories
- Added a locally seeded category catalogue and category create/read/update/delete.
- Added search, duplicate-name checks, image-URL validation and deletion confirmation.
- Prevent deletion when a product in the available product list still references the category.
- Preserve an intentionally empty catalogue after reload.

### Orders
- Added customer order history and owner-only order details.
- Added cancellation for orders that are neither delivered nor already cancelled.
- Added admin order search, status filtering, details, status updates and confirmed deletion.
- Supported statuses: Pending, Confirmed, Shipped, Delivered and Cancelled.

### Routing and styling
- Centralised routing in `src/App.jsx`, using the existing authentication and admin guards.
- Wired `/cart`, `/checkout`, `/my-orders`, `/my-orders/:id`, `/admin/categories`, `/admin/orders` and `/admin/orders/:id`.
- Kept page `<main>` elements directly under `#root`; no layout wrapper was added.
- Added shared, scoped commerce CSS matching the existing dark account-page styling, with responsive layout rules and admin navigation.
- Left other developers' Home, Products, About, admin dashboard and admin product pages as placeholders.
- Did not modify the existing authentication or user-management page implementations.

## Main files

| Area | Files |
| --- | --- |
| Integration | `src/App.jsx`, `src/app/store.js`, `src/index.css` |
| Cart | `src/features/cart/cartSlice.js`, `cartHelpers.js`, `pages/Cart.jsx`, `pages/Checkout.jsx`, `pages/commerce.css` |
| Categories | `src/features/categories/categoriesSlice.js`, `pages/AdminCategories.jsx`, `components/AdminNavigation.jsx` |
| Orders | `src/features/orders/ordersSlice.js`, `components/OrderTable.jsx`, `pages/MyOrders.jsx`, `pages/OrderDetails.jsx`, `pages/AdminOrders.jsx`, `pages/AdminOrderDetails.jsx` |
| Tests | `src/App.test.js`, `src/features/commerce.test.jsx`, `src/features/cart/cartSlice.test.js`, `src/features/categories/categoriesSlice.test.js` |
| Test compatibility | `package.json`, `src/setupTests.js` |

Persistence uses `cart`, `orders` and `customCategories` in LocalStorage. Auth/user persistence was not changed. The earlier incomplete React Router installation was repaired and the lockfile updated; no new runtime library was added for these pages.

## Checks performed

| Check | Result |
| --- | --- |
| `CI=true npm test -- --watchAll=false --runInBand` | PASS — 26 tests across 4 suites |
| `CI=true npm run build` | PASS — optimised production build |
| ESLint on changed JavaScript/JSX integration, feature and test files | PASS — no errors or warnings after replacing direct DOM traversal in tests with accessible row queries |
| `git diff --check` | PASS |
| Browser availability | Connected for the follow-up check |
| Public cart browser checks | PASS — empty state, seeded item, quantity/total updates, stock-limit error, removal |
| Unauthenticated checkout browser check | PASS — redirected to Login |
| Mobile cart screenshot | Inspected at 375 × 844; single-column layout and visible quantity focus ring |
| Authenticated customer/admin browser checks | BLOCKED — customer login handoff timed out |

The explicit lint command was:

```bash
./node_modules/.bin/eslint src/App.jsx src/App.test.js src/setupTests.js src/app/store.js src/features/cart src/features/categories src/features/orders src/features/commerce.test.jsx --ext .js,.jsx
```

Tests exercise category CRUD and restrictions, cart totals and stock checks, checkout validation, order snapshots and persistence, confirmation, order ownership, customer/admin route restrictions, cancellation, admin filtering/status changes/deletion, missing prices, storage failures and empty-category reloads.

The final code review identified missing prices becoming £0 orders and storage failures locking checkout. Both were corrected and covered by regression tests.

The build prints a non-blocking Node `fs.F_OK` deprecation warning from the existing toolchain.

## Limits and remaining integration

- Follow-up browser checks on 12 December 2026 verified the public cart and unauthenticated checkout redirect. A test-only cart snapshot was necessary because the product catalogue is still a placeholder; the test item was removed afterwards. A mobile cart screenshot was inspected. Full keyboard navigation, broader responsive visual checks and authenticated customer/admin click-through remain unverified: the login handoff timed out and the original test tab was subsequently closed.
- This is a frontend-only demo, not a secure backend or payment system. Route checks and LocalStorage do not provide server-side security.
- Categories currently use local seeds and edits; VantaSpec category fetching is not implemented.
- Product catalogue integration awaits Developer 1's slice. Until then, callers must provide valid cart price/name snapshots; ID-and-quantity-only entries cannot be checked out without a resolvable price.
- The cart is a single browser-local cart, not separated by account.
- Category reference checks can inspect only the product list currently available in Redux.
- Authentication/session persistence and the remaining placeholder pages belong to the other developers.
- Delivery target requested by the user: `origin/main`. No deployment is included.
- Authenticated browser checks remain incomplete as described above; automated tests, the CI production build and scoped ESLint pass.
- The current project asset selection contains `src/assets/banners/levtech-panorama-banner-4k.png`, a verified 3840 × 2400 PNG. It is displayed at the top of `README.md`; application-page images are unchanged. The earlier Forge variant is not part of this delivery.
