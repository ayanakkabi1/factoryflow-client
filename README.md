# FactoryFlow Client

Frontend of **FactoryFlow** — a production planning & shop-floor tracking suite. React 19 + Vite + Tailwind CSS 4, implementing the full design from the Figma file (21 screens: admin workspace, operator space, auth, error pages).

## Features

- **First-run installation** — creates the initial admin account (`GET /installation/status` → setup wizard)
- **JWT authentication** — login for `ADMIN` and `OPERATOR`/`OPERATEUR` roles, role-based routing and guards
- **Admin workspace**
  - Dashboard: stock alerts, order status distribution, recent orders
  - Materials: list, filters, detail page with stock-entry form and movement history
  - Products: catalog with BOM (composition) editor
  - Orders: filters + pagination, multi-product order creation with live aggregated material needs, order detail with status timeline
  - Team: operators directory
- **Operator space**
  - My orders: start (with stock-deduction confirmation), finish, and insufficient-stock refusal flows
  - History of completed orders, profile page
- **Resilience** — every list falls back to bundled mock data when the API is unreachable

## Stack

| Layer | Tech |
|---|---|
| UI | React 19, React Router 7, Tailwind CSS 4 |
| HTTP | Axios (`src/api/http.js`, JWT interceptor, `{success,data}` envelope unwrap) |
| Tests | Jest 30 + Testing Library |
| Lint | ESLint 10 + react-hooks |
| Containers | Docker multi-stage build → nginx |

## Project structure

```
src/
  api/            # http client, auth, installation, resource services + DTO mappers
  components/
    layout/       # AppShell (sidebar + topbar + mobile nav)
    orders/       # shared order-detail blocks (timeline, info, products, needs)
    ui.jsx        # Button, Card, Badge, Field, Input, Select, …
    icons.jsx     # inline SVG icon set
    ProtectedRoute.jsx
  context/        # AuthContext (JWT session, roles)
  data/mock.js    # mock data + runtime registries for API ids
  hooks/          # useInstallationGuard, useFactoryData (API w/ mock fallback)
  pages/
    admin/        # Dashboard, Materials(+Detail), Products(+Form), Orders(+Form+Detail), Team
    operator/     # MyOrders, OrderDetail, History, Profile
    errors/       # 403, 404
    Setup.jsx, Login.jsx
```

## Getting started

### Prerequisites

- Node.js 20+ **or** Docker + Docker Compose
- The FactoryFlow backend running (see its README — `docker compose up` there gives API on `:5000` + MongoDB replica set)

### Local dev

```bash
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:5000/api
npm run dev            # http://localhost:5173
```

Without the backend, pages render with mock data — the app is fully browsable offline.

### Docker

```bash
docker compose up --build   # serves on http://localhost:8080
```

`VITE_API_URL` is baked at **build time** — set it before building if the API isn't on `localhost:5000`.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | Production build → `dist/` |
| `npm run preview` | Preview the production build |
| `npm test` / `npx jest` | Jest test suite |
| `npm run lint` | ESLint |

## API contract

All endpoints live under `VITE_API_URL` (default `http://localhost:5000/api`) and return `{ success, data }`:

| Frontend service | Backend endpoint |
|---|---|
| `fetchInstallationStatus` | `GET /installation/status` |
| `runInstallation` | `POST /installation/initialize` |
| `login` / `fetchMe` | `POST /auth/login`, `GET /users/me` |
| materials | `GET /materials`, `GET /materials/:id` |
| products | `GET /produits`, `GET /compositions` |
| orders | `GET /ordres`, `/mes-ordres`, `/historique`, `/:id` |
| order actions | `PATCH /ordres/:id/demarrer`, `/finaliser` |
| operators | `GET /users/operators` |
| stock | `GET /stock/mouvements`, `/stock/alertes`, `POST /stock/mouvements` |

DTO mappers in `src/api/resources.js` translate the backend's French schema (`reference`, `uniteMesure`, `quantiteDisponible`, `seuilAlerte`, `statut`, composition snapshots) into the UI shapes used across pages.

## Authentication flow

1. App load → `useInstallationGuard` checks `/installation/status` → redirects to `/setup` or onward
2. `/login` → `POST /auth/login` → JWT stored in `localStorage` (`ff_token`), attached to every request
3. `ProtectedRoute` enforces roles: admin pages require `ADMIN`, operator pages require `OPERATOR`/`OPERATEUR`; wrong role → `/403`, unknown URL → `/404`

## Design system

Monochrome palette from the Figma charte graphique: charcoal `#2B2B2B` (sidebar/primary), ironclad `#565656`, urban fog `#848484`, moonlit `#B3B3B3`, cloud veil `#E0E0E0`, page background `#F2F2F2`. Lato typeface, 12px card radius, 10px control radius, `0 4px 16px rgba(43,43,43,.06)` shadow. Mobile gets a bottom tab bar (84px).

## Known gaps

- Create/edit forms (product, order, stock entry) are UI-complete but don't submit to the API yet
- Backend `main` supports single-product orders; multi-product support lives on branch `feature/FFC-8-multi-product-orders`
