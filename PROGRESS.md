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

## Phase 3 — Transactions ✅
- [x] Models: Purchase, Sale, Distribution, Order, Payment, Expense (+approval mixin, line items)
- [x] approvalService (side-effect engine), ledgerService, withTransaction helper
- [x] Side effects via services (stock IN/OUT + supplier/customer balances + settlement payments)
- [x] Admin create = auto-approved (immediate side effects in one txn)
- [x] Server-side totals (utils/totals.js — never trust client)
- [x] Auto doc numbers PO/INV/ORD/DIST/PAY/EXP (atomic Counter, txn-aware)
- [x] Order→Sale conversion; payment posting updates against Sale/Purchase
- [x] Frontend: LineItemsEditor, TransactionFormModal (create+edit), TransactionDetailModal,
      TransactionListPage; pages Purchases/Sales/Distributions/Orders/Payments/Expenses
- **Acceptance:** ✅ approve purchase ↑stock+supplier payable (+settlement payment);
  sale ↓stock+receivable+paymentStatus; numbers auto-generate (PO-0001, INV-0001, ORD-0001).
- **Verified:** purchase 8→58 + payable +3500; sale 120→110 + receivable +9500 partial;
  order convert →stock -4 + fulfilled; standalone payment −customer balance.

## Phase 4 — Approval workflow ✅
- [x] pending status for user submissions (no side effects on submit)
- [x] Unified Approvals queue (all types, ?type filter), transactional approve/reject
- [x] Reject = no side effects + reason; resubmit (edit) returns to pending + re-notifies admins
- [x] Notifications (approval-request to admins, approval-result to submitter)
- [x] My Submissions view (statuses, rejection reasons, edit & resubmit)
- [x] User customer create → pending (admin create → approved)
- **Acceptance:** ✅ user sale pending = stock UNCHANGED; admin approve commits stock+ledger
  in ONE transaction; reject leaves everything untouched; submitter notified.
- **Verified:** user sale pending (stock unchanged); admin approve (stock 110→90, receivable +29000);
  reject (no change); resubmit→pending; user cannot approve (403);
  **atomic rollback** — partial-failure approval (line 2 oversells) rolls back ALL stock and
  keeps doc pending. Frontend build + lint clean; all modules transform.

## Phase 5 — Attendance ✅
- [x] Attendance model (unique {employee,date}), check-in/out, worked-hours computed
- [x] Routes: check-in, check-out, /me, admin list (filters), admin upsert (mark/edit)
- [x] Frontend: user Attendance (check in/out + records), admin Attendance grid + mark/edit
- **Acceptance:** ✅ worked hours computed on check-out; admin daily grid with filters.
- **Verified:** check-in (present), double check-in 409, check-out (hours+checkout),
  /me records, admin grid, admin upsert, user→grid 403.

## Phase 6 — Services, Contacts, Notifications ✅
- [x] Service model (approval `status` + separate `jobStatus` lifecycle), registered in approval engine
- [x] Contact model + CRUD (create any auth; admin resolves)
- [x] Notification controller (scoped list, unread count, mark read / read-all)
- [x] Low-stock notifications auto-fire when an outbound movement crosses the threshold
- [x] Frontend: NotificationBell (topbar, unread badge, poll), Notifications page,
      Services page (create + job-status), Contacts page (create + status)
- **Acceptance:** ✅ notifications fire in real flows (approval-request/result); low-stock fires.
- **Verified:** low-stock notif on threshold-crossing sale (Tea, Oil); service pending→approve;
  approval-request to admin + approval-result to user; contacts create/list; read-all → 0 unread.

## Phase 7 — Reports & Dashboards ✅
- [x] Reports: sales, purchases, inventory, profit (rev−COGS−expenses), receivables, payables,
      expenses (by category), attendance — all with date filters + CSV export
- [x] Admin dashboard KPIs (sales today/month, pending, low-stock, receivables/payables,
      recent sales, 7-day revenue area chart) + clickable cards
- [x] User dashboard (my sales month, my pending, attendance today)
- [x] Frontend Reports page (tabbed, date filters, summary cards, charts, CSV download)
- **Acceptance:** ✅ correct numbers vs seed; CSV downloads; charts render.
- **Verified:** dashboard KPIs; profit math (14500 rev − 12000 COGS − 20000 exp = −17500 net);
  inventory value; receivables/payables; CSV (text/csv with header row); my-dashboard;
  user→reports 403.

## Phase 8 — Hardening ✅
- [x] Audit logs view (admin, filters), Settings screen (admin, get/update)
- [x] helmet + cors whitelist + rate-limit (global + stricter auth limiter)
- [x] zod validation on every write; pagination/filter across lists
- [x] Seed expanded with 2 pending employee sales + notifications
- [x] README (setup, demo accounts, features, API overview, scripts)
- **Acceptance:** ✅ audit logs record (login/update/create/approve…); settings editable
  (incl. oversell toggle, verified); security active; `npm run seed` populates demo data.
- **Verified:** 2 seeded pending sales in queue; settings get/update; oversell toggle works;
  audit records login/update/create; user→settings/audit 403.

## Phase 9 — UI redesign & optimization 🚧 (uncommitted)
- [x] Light "Minimal / Linear" theme (paper-white, hairline borders, single emerald accent),
      fully CSS-variable driven; replaced generic dark SaaS template
- [x] Lucide icon system (replaced all emoji nav/search icons); Inter type
- [x] Rebuilt DashboardLayout: collapsible nav, breadcrumbs, sidebar footer user card,
      avatar topbar menu, ⌘K command palette
- [x] Dashboard: connected stat strip (Stripe-style), structured card headers, intentional
      empty states, live "Needs attention" panels (pending approvals + low stock)
- [x] **Bug fix:** stock Status column reused payment badges ("UNPAID" for 0 stock) →
      now semantic In stock / Low / Out of stock
- [x] Skeleton loaders (shimmer, header-preserving) replace spinners on all lists
- [x] **Perf:** route-based code-splitting + vendor chunks (charts/react/ui/forms);
      952kB monolith → ~150kB entry + lazy chunks; React Query staleTime/gcTime caching
- [x] Sortable table columns (CrudPage, TransactionListPage, client-side on Stock)
- [x] URL-synced search/filter/page/sort (shareable, survives refresh)
- [x] Count-up animated dashboard figures; persisted light/dark theme toggle (re-added dark palette)
- [x] Theme-aware charts (Recharts reads CSS vars); icon consistency pass; record-count chips
- **Verified:** all 27 API GETs 200; RBAC 403s; CRUD cycle; sort param; lint + build clean.

## Phase 10 — UI consistency sweep & polish ✅
- [x] Audited every page (3 parallel passes) against the Phase-9 design system
- [x] **Payments/Expenses/Services** wrapped in `TablePanel` (search + status filter +
      record-count chip) to match every other list; Payments "Type" no longer abuses the
      status badge (showed "APPROVED"/"PARTIAL") → semantic Received/Paid pills; dropped
      redundant Direction column
- [x] **Contacts** Type column fixed — was mislabelling every non-complaint as "READ";
      now a proper complaint/feedback/inquiry pill
- [x] **Reports:** removed ⚠️ emoji (Lucide), chart uses theme `chartColors()` tokens (was
      hardcoded hex), CSV export now async with error toast + disabled state, summary tiles
      use the connected `mt-stat-strip`, P&L uses `mt-text-*` tones
- [x] **NotificationBell** dropdown migrated to the `mt-notif-chip`/`mt-tint-*` system so it
      matches the full Notifications page (tinted type icons)
- [x] **UserDashboard** rebuilt on `mt-stat-strip` + quick-actions panel (was plain `mt-kpi`)
- [x] **Products:** ⚠/× glyphs → Lucide `AlertTriangle`/`X`; **Stock** movement drawer rows
      themed (`mt-recent-row` + `EmptyState`) and toolbar in `TablePanel`
- [x] **Settings** cards use `mt-card-head`; **AttendanceAdmin**/**user Attendance** Lucide
      icons; **ProductsView** placeholder uses `--mt-surface-2` (theme-aware) not `bg-light`
- [x] Fixed the dashboard scroll jitter (`scrollbar-gutter: stable` + tabular-nums stat
      values) and table cell horizontal padding (content/buttons no longer hug the card edge)
- **Verified:** lint + build clean; admin 24/24 API GETs 200; RBAC — employee 403 on
  employees/audit-logs/settings/dashboard/approvals, 200 on allowed reads; no-token 401;
  CSV export (text/csv + header row); create/delete cycle; dev server clean (no HMR errors).
  Note: audit's "detail-modal `it.total` undefined" was a **false positive** —
  `lineItemSchema.total` is a required stored field.

## Phase 11 — Functional completeness (audit follow-through) ✅
- [x] **Pagination** wired everywhere it was stubbed: Contacts/Services/AttendanceAdmin
      (server-side page/limit), MySubmissions/Approvals (in-memory paging of merged
      multi-source rows) — no more silently-capped lists
- [x] **Form validation** added to every hand-rolled form via zod schemas + inline
      `isInvalid` feedback: Contacts, Services, Payments, Expenses (new schemas in
      `utils/schemas.js`); numbers coerced
- [x] **Settings** now sends only editable fields (no more echoing `_id`/timestamps) with
      numbers coerced
- [x] **Approvals** — non-line-item docs (Customer/Payment/Expense) now show their key
      details in the review modal instead of approving blind
- [x] Remaining glyphs → Lucide: Orders `→ Sale` (ArrowRightLeft), LineItemsEditor `×`/`+`
      (Trash2/Plus); **Customers** type pill is now semantic (was meaningless gray) and the
      Approval column key fixed; **Suppliers** stale `type` default removed
- [x] **TransactionDetailModal** line-item table de-bordered (`mt-detail-table`) and now
      surfaces Distribution route/billed; label sweep `small fw-semibold` → themed `form-label`
- **Verified:** lint + build clean; pagination meta correct on contacts/services/attendance;
  write paths 201 (payment/expense/contact/service create) + settings PATCH 200; created
  contact appears under paginated list.

## Phase 12 — "Fancy" polish (elevated minimal) ✅
Kept the minimal/Linear base; layered a depth + motion + accent system on top,
all theme-token driven so light and dark both get it.
- [x] **Depth system:** new layered shadow tokens (`--mt-shadow-md/hover`), richer card
      shadows, gentle hover-lift on dashboard panels; bumped radii (12px/9px)
- [x] **Motion:** staggered rise-in for stat cells & dashboard columns, animated login
      glow blobs, button hover-lift; all gated behind `prefers-reduced-motion`
- [x] **Accents:** gradient tokens (`--mt-accent-grad`, `--mt-hero-grad`, `--mt-ring`,
      `--mt-sheen`); gradient accent buttons w/ glow, gradient avatars, sidebar active
      item gets an accent bar + glow, connected stat-strip gets a top accent line, hero
      stat figure uses gradient text
- [x] **Dashboard hero:** `hero` prop on PageHeader paints a soft `--mt-hero-grad` band
      behind the admin & user dashboard headers
- [x] **Login:** multi-radial colour mesh + animated glow blobs + glass card + gradient logo
- [x] **Tables:** row-hover left accent bar; **pills:** subtle top sheen; **topbar:** frosted
      (existing blur) + soft depth shadow
- **Verified:** lint + build clean; HMR applied cleanly; reduced-motion guard in place.
  (Sticky table headers were intentionally dropped — they'd stick to the window behind the
  translucent topbar since the table container isn't height-constrained.)

## Phase 13 — UI upgrade pass (modals, forms, states, toasts, charts) ✅
- [x] **Modals:** blurred backdrop, spring entrance animation, accent header rule + tint,
      16px radius, overflow-clipped
- [x] **Forms/inputs:** ring-token focus, accent hover border, custom accent select chevron
      (light+dark), switch glow when on
- [x] **Empty states:** accent icon with soft halo + dashed ring (was flat gray)
- [x] **Skeletons:** theme-aware shimmer (white sheen was blowing out in dark mode)
- [x] **Toasts:** re-themed to the app surface with semantic left border + progress bar
      (replaced bright bootstrap "colored" theme)
- [x] **Command palette:** deeper float + blurred backdrop
- [x] **Charts:** dashboard revenue area gets a 3-stop gradient, soft glow filter, styled
      active dot, smoother draw animation
- **Verified:** lint + build clean; dark-mode overrides in place (backdrop, select chevron,
  shimmer, toasts all token-driven); reduced-motion guard on modal animation.

## Phase 14 — Remove dark mode ✅
- [x] Dropped the topbar light/dark toggle and `utils/theme.js`; removed the pre-paint
      theme script from `index.html` (now hardcoded `data-bs-theme="light"`)
- [x] Stripped the `[data-bs-theme='dark']` palette + all dark overrides (modal backdrop,
      select chevron, skeleton shimmer) and the unused `.mt-theme-btn` styles
- [x] App is now light-only; any previously-saved `mt-theme=dark` is ignored
- **Verified:** lint + build clean; no remaining dark-mode references in src.

## Phase 15 — Brand logo ✅
- [x] Explored 8 logo concepts (`/brand`), shortlisted to 2–7, combined drafts 2 + 6
- [x] Final mark: **Variant B** — pistons forming an "M" monogram with hydraulic cylinder
      eyelets, in the brand emerald badge; tagline "KABUTA · MACHINERY · SPARES"
- [x] Assets in `frontend/public/`: `brand-icon.svg` (badge), `brand-lockup.svg`
      (horizontal lockup), `favicon.svg`
- [x] Wired everywhere: login screen mark + tagline, sidebar head (desktop + mobile),
      SVG favicon, emerald theme-color; replaced the 🕌 placeholder
- **Note:** tagline word "KABUTA" used as written (well-known brand is "Kubota" — one-edit
  swap if intended). **Verified:** lint + build clean; assets copied to dist; dev serves icon.

## Phase 16–19 — Business features ✅
- [x] **Printable invoices/receipts** — off-screen `PrintableInvoice` (brand lockup, business
      header, items, totals, paid/due, signature) revealed via `@media print`; Print button on
      Sale/Purchase/Order/Distribution detail. New `GET /settings/public` for the header.
- [x] **Party statements** — `GET /reports/statement?party&model[&from&to]` per-party ledger
      (invoices/distributions debit, payments credit, running balance from opening; CSV export);
      admin Statements page.
- [x] **Global search** — command palette now searches records (products, customers, +admin
      suppliers/invoices), role-aware + debounced, results jump to filtered lists.
- [x] **Bulk approvals** — row checkboxes + select-all + bulk Approve/Reject (partial-failure aware).
- [x] **Returns/refunds** — `Return` model + admin transactional endpoint: restock (return-in/out)
      + reduce party balance; ReturnModal + admin Returns page. Verified: stock +1, balance reduced.
- [x] **CSV import** — `POST /products|customers/import` (bulk create, skip dupes, error report);
      reusable `CsvImportModal` + Import buttons on Products & Customers.

## Phase 20 — Hardening: error boundary, a11y, tests, deployment ✅
- [x] React `ErrorBoundary` (friendly recovery screen instead of a white page) wrapping the app
- [x] Accessibility pass (icon-button aria-labels incl. notification bell; existing focus rings)
- [x] **Backend integration tests** (`npm test`, Node built-in runner) — 8 tests: health, auth,
      bad-creds 401, no-token 401, RBAC 403s, settings, statement, returns admin-only. All pass.
- [x] **Docker deployment** — backend + frontend Dockerfiles, nginx (SPA + `/api` proxy),
      `docker-compose.yml` (mongo single-node replica set auto-initialised via healthcheck);
      README deployment + tests sections.
- **Verified:** lint (both) + build clean; 8/8 tests pass; end-to-end smoke of every new endpoint.

## Definition of Done ✅
- [x] All 8 phases pass acceptance criteria.
- [x] RBAC enforced server-side on every route (verified user-token 403s throughout).
- [x] Approval gates ALL stock/financial side effects, executed transactionally (atomic rollback verified).
- [x] Stock reconciles: **all 10 products** currentStock == Σ StockMovement directions.
- [x] Reports return correct figures vs seed; CSV export works.
- [x] Both apps run with documented commands; `.env.example` complete; README explains setup
      (incl. Atlas/replica-set note for transactions).
- [x] ESLint clean (both packages); no dead mocks; secrets only in `.env`.
