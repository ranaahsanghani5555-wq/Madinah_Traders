# Madina Munawara Traders — Business Management System (MERN)

Procurement → inventory → distribution/retail sales → payments → expenses → staff/attendance → reporting, with a strict **approval workflow**: an employee's submissions are saved as `pending` and have **zero effect on stock or finances until an Admin approves them**.

## Stack
- **Backend:** Node 20+/Express, MongoDB (Mongoose), JWT auth, zod validation, Cloudinary uploads, helmet/cors/rate-limit, winston/morgan.
- **Frontend:** React (Vite), React Router v6, TanStack Query, Axios, React Hook Form + zod, Bootstrap 5 / react-bootstrap, Recharts, react-toastify.

## Roles
- **Admin/Manager** — full CRUD, approvals, reports, settings.
- **User/Employee** — operational data entry; all submissions land as `pending`.

## Prerequisites
- Node.js 20+ (tested on 24)
- MongoDB **replica set** (required for transactions). Use **MongoDB Atlas** (replica set by default) or a local single-node replica set.

> No MongoDB installed? The backend can spin up an **in-memory replica set** for local dev — no install required. Set `MONGO_URI=memory` in `backend/.env` (the default in `.env.example` flow) or run the `:mem` scripts.

## Setup

```bash
# 1. Install everything
npm run install:all          # or: cd backend && npm i  ;  cd ../frontend && npm i

# 2. Configure backend env
cp backend/.env.example backend/.env
#   - For real persistence, set MONGO_URI to your Atlas/replica-set URI.
#   - For zero-install local dev, set MONGO_URI=memory (or use the :mem scripts).

# 3. Run (two terminals)
npm run dev:backend          # http://localhost:5000  (in-memory Mongo)
npm run dev:frontend         # http://localhost:5173
```

Health check: `GET http://localhost:5000/api/health`.

## Environment variables
See `backend/.env.example`. Key ones: `MONGO_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `CLIENT_URL`, and optional `CLOUDINARY_*`.

## Project layout
```
backend/   Express API (models, services, controllers, routes, middlewares, validators)
frontend/  React (Vite) SPA (api, context, routes, layouts, components, features, pages)
```

## Demo accounts (after seeding / in-memory boot)
| Role | Email | Password |
|------|-------|----------|
| Admin/Manager | `admin@madinatraders.com` | `Admin@123` |
| Employee | `employee@madinatraders.com` | `User@123` |

Seed (`npm run seed` / auto on in-memory boot) creates: 3 categories, 10 products (varied
stock, some below threshold), 3 suppliers, 5 customers, 1 employee, settings, opening stock
via the ledger, and **2 pending employee-submitted sales** to demo the approval queue.

## Features
- **Auth & RBAC** — JWT (access + refresh), bcrypt, server-side role enforcement on every route.
- **Approval workflow** — employee submissions are `pending` with ZERO side effects; an admin
  approval runs all stock/ledger effects inside a single MongoDB transaction (atomic).
- **Master data** — categories, products (+ image gallery), suppliers, customers, employees.
- **Stock ledger** — `StockMovement` is the source of truth; `Product.currentStock` reconciles
  with the sum of movements; oversell protection (configurable).
- **Transactions** — purchases, sales, distributions, orders (→ convert to sale), payments,
  expenses; auto-generated document numbers (INV/PO/ORD/…); server-computed totals.
- **Attendance** — employee check-in/out (worked hours), admin grid + report.
- **Services, Contacts, Notifications** — service jobs, inquiries, in-app notifications,
  low-stock alerts.
- **Reports & Dashboards** — sales/purchases/inventory/profit/receivables/payables/expenses/
  attendance with date filters, charts, and CSV export; role-specific dashboards.
- **Hardening** — audit log of all actions, editable settings, helmet/cors/rate-limit, zod
  validation on every write, soft-deleted transactional records.

## API overview (base `/api`)
`auth` · `categories` · `products` · `suppliers` · `customers` · `employees` · `stock`
· `purchases` · `sales` · `distributions` · `orders` · `payments` · `expenses` · `approvals`
· `attendance` · `services` · `contacts` · `notifications` · `reports` · `settings` · `audit-logs`.
All lists support `?page=&limit=&search=&sort=&status=&from=&to=`. Envelope:
`{ success, data, meta }` / `{ success, error: { message, code } }`.

## Scripts
- Backend: `npm run dev` (real Mongo) · `npm run dev:mem` (in-memory) · `npm start` · `npm run seed` · `npm run lint`
- Frontend: `npm run dev` · `npm run build` · `npm run lint`
- Root: `npm run install:all` · `npm run dev:backend` · `npm run dev:frontend` · `npm run seed`

## Build progress
See [PROGRESS.md](./PROGRESS.md). Built phase by phase (0 → 8), each verified and committed.
