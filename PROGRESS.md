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

## Phase 1 — Auth & RBAC ✅
- [x] User model (bcrypt), AuditLog model
- [x] login/refresh/logout/me/register/change-password, JWT access+refresh, token rotation
- [x] `auth` + `role` middleware, zod `validate` middleware, rate-limit on auth routes
- [x] AuthContext, Axios interceptors (attach token; 401→refresh once→logout), ProtectedRoute
- [x] Login page (RHF+zod), Admin/User layouts + role-based nav (responsive sidebar)
- [x] Admin/User dashboards (Phase-1 placeholders), Placeholder pages for future modules
- [x] Seed admin + employee user (auto-seed on in-memory boot)
- [x] ESLint flat config (v9) both packages — clean
- **Acceptance:** ✅ admin→admin nav, user→user nav; user blocked from admin routes in UI
  (ProtectedRoute redirect) AND API (verified 403 on /auth/register, 401 no-token/bad-creds).
- **Verified:** login (admin+user), /me, refresh, register(admin-only 403 for user),
  no-token 401, bad-password 401, frontend serves + proxies + login via browser path.

## Phase 2 — Master data ✅
- [x] Models: Category, Product (virtual isLowStock), Supplier, Customer, Employee, Settings, Counter
- [x] StockMovement ledger + stockService (applyMovement/reverse/recompute, oversell guard)
- [x] Counter + numberService (atomic INV-0001 style numbers, txn-aware)
- [x] Generic crudFactory (paginate/search/sort/filter/soft-delete + audit)
- [x] Cloudinary config + multer upload middleware (local /uploads fallback)
- [x] Routes: categories, products(+upload), suppliers, customers, employees, stock
- [x] Seed: 3 categories, 10 products (varied stock via ledger), 3 suppliers, 5 customers, employee
- [x] Frontend: reusable DataTable/CrudPage/CrudFormModal/ConfirmDialog/StatusBadge/States
- [x] Admin pages: Categories, Suppliers, Customers, Employees, Products(+gallery), Stock(+movements+adjust)
- [x] User pages: Products catalog (read-only), Stock (read-only, adjust hidden)
- **Acceptance:** ✅ admin CRUDs all master data; product images upload (local fallback verified);
  stock ledger-backed and reconciles (currentStock == Σ movements).
- **Verified (API):** categories/products/suppliers/customers list; opening balance init;
  low-stock filter (4 items); movements; adjust; oversell blocked (409); reconciliation match;
  CRUD cycle; image upload (multipart→/uploads); employees admin-only (user 403);
  user can view products, blocked from create (403). Frontend build + lint clean.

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
