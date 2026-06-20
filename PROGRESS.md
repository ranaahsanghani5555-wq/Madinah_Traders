# PROGRESS — Madina Munawara Traders

Living checklist. Update after every phase.

## Phase 0 — Setup ✅
- [x] Monorepo structure (`backend/`, `frontend/`)
- [x] Git init + `.gitignore`
- [x] Express skeleton + Mongo connection + `GET /api/health` (returns ok, transactions:true)
- [x] Vite React app boots + builds
- [x] ESLint/Prettier both packages
- [x] `.env.example`
- [x] Login placeholder renders (full layouts in Phase 1)
- [x] Dev in-memory replica-set Mongo (no install needed)
- **Acceptance:** ✅ both apps boot, `/api/health` ok (transactions enabled), login placeholder renders.

## Phase 1 — Auth & RBAC
- [ ] User model, login/refresh/logout/me, bcrypt, JWT
- [ ] `auth` + `role` middleware
- [ ] AuthContext, ProtectedRoute, login page
- [ ] Admin/User layouts + role-based nav
- [ ] Seed admin
- **Acceptance:** role-based nav; user blocked from admin routes in UI + API (403).

## Phase 2 — Master data
- [ ] Categories, Products(+gallery), Suppliers, Customers, Employees CRUD
- [ ] StockMovement model + stockService + cached currentStock
- [ ] Counter + numberService
- **Acceptance:** admin CRUD all master data; images upload; stock shows 0.

## Phase 3 — Transactions
- [ ] Purchases, Sales, Distributions, Orders, Payments, Expenses
- [ ] Side effects via services (stock + balances on commit)
- [ ] Admin create = auto-approved
- **Acceptance:** approve purchase ↑stock+supplier bal; sale ↓stock+receivable; numbers auto-gen.

## Phase 4 — Approval workflow
- [ ] pending status for user submissions
- [ ] Approvals queue, transactional approve/reject
- [ ] Notifications, My Submissions + resubmit
- **Acceptance:** user sale pending = no stock change; approve commits in txn; reject untouched.

## Phase 5 — Attendance
- [ ] Check-in/out, records, admin grid + report
- **Acceptance:** worked hours computed; admin daily grid.

## Phase 6 — Services, Contacts, Notifications
- [ ] Service jobs, contacts, notification bell + mark-read, low-stock alerts
- **Acceptance:** notifications in real flows; low-stock fires.

## Phase 7 — Reports & Dashboards
- [ ] Reports (sales/purchase/inventory/profit/receivables/payables/expense/attendance) + CSV + charts
- [ ] Admin + user dashboards
- **Acceptance:** correct numbers vs seed; CSV downloads; charts render.

## Phase 8 — Hardening
- [ ] Audit log view, Settings screen
- [ ] helmet/cors/rate-limit, validation pass, pagination polish
- [ ] Seed script, README
- **Acceptance:** audit logs record; settings editable; security active; `npm run seed` works.
