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

## Build progress
See [PROGRESS.md](./PROGRESS.md). Built phase by phase (0 → 8).
