<div align="center">

![LevTech — Engineer your next level](src/assets/banners/levtech-panorama-banner-4k.png)

# LevTech

**PC hardware e-commerce · React & Redux Toolkit**

Explore PC components, build a shopping cart and manage a demo hardware store.

[Features](#features) · [Installation](#getting-started) · [Screenshots](#screenshots)

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2-764ABC?style=flat-square&logo=redux)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-Frontend-222222?style=flat-square&logo=github)

</div>

## Live Demo

[![Open LevTech](https://img.shields.io/badge/OPEN_LEVTECH-LIVE_DEMO-E87524?style=for-the-badge&logo=github&logoColor=white)](https://taha6nadir.github.io/levtech/#/)

**Website:** [https://taha6nadir.github.io/levtech/#/](https://taha6nadir.github.io/levtech/#/)

## About

LevTech is an academic team project that simulates a PC hardware e-commerce platform. It combines a product catalogue powered by VantaSpec with a React storefront, customer workflows and an administration interface, using a consistent orange and graphite visual identity.

The project demonstrates component-based development, asynchronous API integration, centralized state management, client-side routing and browser persistence.

## Features

| Storefront | Customer area | Administration |
| --- | --- | --- |
| Product catalogue and categories | Registration and login | Dashboard and store statistics |
| Search, filters and pagination | Profile management | Product management |
| Product specifications and offers | Favorites and shopping cart | Category management |
| Responsive navigation | Checkout and order history | User and order management |
| About and 404 pages | Order details | Add/edit product forms |

The application includes customer and admin route guards, shared navigation, feedback notifications, and browser-local cart and favorite persistence.

## Technologies

| Technology | Purpose |
| --- | --- |
| React | Component-based user interface |
| Redux Toolkit / React Redux | Centralized state and business logic |
| React Router | Hash-based navigation and role-based routes |
| Axios | HTTP requests to the catalogue API |
| CSS | Responsive layouts and custom visual design |
| LocalStorage | Browser-local demo data and preferences |
| Create React App | Development and production builds |
| Jest / Testing Library | Application and Redux tests |
| Git / GitHub | Version control and collaboration |
| GitHub Pages | Static frontend hosting |

## Getting started

### Prerequisites

- Node.js (a supported LTS release) and npm
- Git
- Internet access for the external product catalogue

### Installation

```bash
git clone https://github.com/taha6nadir/levtech.git
cd levtech
npm ci
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available commands

| Command | Description |
| --- | --- |
| `npm start` | Start the development server |
| `npm test` | Run the test runner |
| `npm run build` | Generate the production build |
| `npm run deploy` | Build and publish to GitHub Pages via the gh-pages package |

## Architecture

```text
levtech/
├── api/                  # Server-side catalogue proxy
├── public/               # Static public assets
├── screenshots/          # Desktop interface captures
├── src/
│   ├── app/              # Redux store and persistence
│   ├── assets/           # Branding and visual assets
│   ├── components/       # Shared layouts and UI
│   ├── features/
│   │   ├── admin/         # Local catalogue management
│   │   ├── auth/          # Authentication and route guards
│   │   ├── cart/          # Cart and checkout
│   │   ├── categories/    # Home and category management
│   │   ├── favorites/     # Saved products
│   │   ├── orders/        # Customer and admin orders
│   │   ├── products/      # Catalogue, search and details
│   │   └── users/         # Profiles and user management
│   ├── services/         # API client
│   ├── styles/           # Application styles
│   ├── App.jsx           # Application routes
│   ├── index.js          # React entry point
│   └── setupProxy.js     # Local development API proxy
├── package.json
└── README.md
```

### Data and deployment

The catalogue uses the external VantaSpec API. During local development, requests are forwarded through the development proxy. The GitHub Pages build currently routes catalogue requests through the configured Vercel proxy; the frontend itself is hosted on GitHub Pages.

Catalogue access depends on availability of the external service and proxy. If API authentication is required, configure `VANTASPEC_API_KEY` in the server-side environment, never in browser code or a committed secret file.

### Academic scope

LevTech is a frontend simulation, not a production commerce platform. Authentication and role checks are client-side demonstrations; local catalogue changes do not modify the upstream API. There is no production database, secure authentication server or real payment processing. Use demo data only; never enter real passwords or payment information.

## Screenshots

The gallery contains 24 desktop captures covering public pages, customer workflows and administration. Some screenshots use illustrative demo data. Select any image to open its full-size version.

### Storefront

| Home | All products |
| :---: | :---: |
| [![Home](screenshots/home-desktop.png)](screenshots/home-desktop.png) | [![All products](screenshots/products-desktop.png)](screenshots/products-desktop.png) |

| GPU category | Product details |
| :---: | :---: |
| [![GPU category](screenshots/category-desktop.png)](screenshots/category-desktop.png) | [![Product details](screenshots/product-details-desktop.png)](screenshots/product-details-desktop.png) |

| Search results | About |
| :---: | :---: |
| [![Search results](screenshots/search-results-desktop.png)](screenshots/search-results-desktop.png) | [![About](screenshots/about-desktop.png)](screenshots/about-desktop.png) |

### Authentication and customer experience

| Login | Registration |
| :---: | :---: |
| [![Login](screenshots/login-desktop.png)](screenshots/login-desktop.png) | [![Registration](screenshots/register-desktop.png)](screenshots/register-desktop.png) |

| Forgot password | Profile |
| :---: | :---: |
| [![Forgot password](screenshots/forgot-password-desktop.png)](screenshots/forgot-password-desktop.png) | [![Profile](screenshots/profile-desktop.png)](screenshots/profile-desktop.png) |

| Favorites | Shopping cart |
| :---: | :---: |
| [![Favorites](screenshots/favorites-desktop.png)](screenshots/favorites-desktop.png) | [![Shopping cart](screenshots/cart-desktop.png)](screenshots/cart-desktop.png) |

| Checkout | My orders |
| :---: | :---: |
| [![Checkout](screenshots/checkout-desktop.png)](screenshots/checkout-desktop.png) | [![My orders](screenshots/my-orders-desktop.png)](screenshots/my-orders-desktop.png) |

| Order details | 404 page |
| :---: | :---: |
| [![Order details](screenshots/order-details-desktop.png)](screenshots/order-details-desktop.png) | [![404 page](screenshots/404-desktop.png)](screenshots/404-desktop.png) |

### Administration

| Dashboard | Product management |
| :---: | :---: |
| [![Dashboard](screenshots/admin-dashboard-desktop.png)](screenshots/admin-dashboard-desktop.png) | [![Product management](screenshots/admin-products-desktop.png)](screenshots/admin-products-desktop.png) |

| Category management | User management |
| :---: | :---: |
| [![Category management](screenshots/admin-categories-desktop.png)](screenshots/admin-categories-desktop.png) | [![User management](screenshots/admin-users-desktop.png)](screenshots/admin-users-desktop.png) |

| Order management | Admin order details |
| :---: | :---: |
| [![Order management](screenshots/admin-orders-desktop.png)](screenshots/admin-orders-desktop.png) | [![Admin order details](screenshots/admin-order-details-desktop.png)](screenshots/admin-order-details-desktop.png) |

| Add product | Edit product |
| :---: | :---: |
| [![Add product](screenshots/admin-add-product-modal-desktop.png)](screenshots/admin-add-product-modal-desktop.png) | [![Edit product](screenshots/admin-edit-product-modal-desktop.png)](screenshots/admin-edit-product-modal-desktop.png) |


## Acknowledgments

- [VantaSpec](https://vantaspec.com/) — external hardware catalogue data.
- React and Redux Toolkit open-source communities.

---

<div align="center">

**LevTech — Engineer your next level.**

Academic team project · Digital Development

</div>
