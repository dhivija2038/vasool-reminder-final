# Deployment Audit — Vasool (Vercel frontend + Render backend + MySQL)

This document lists every bug found and every change made while auditing the
deployment (Vercel frontend ↔ Render backend ↔ MySQL). No UI, components,
features, or application logic were changed — only deployment/runtime
configuration.

---

## Bugs Found

1. **Double `/api` prefix risk (`/api/api/auth/login`)** — `frontend/src/utils/api.ts`
   hardcoded `baseURL: ''`, which only works when the frontend and backend
   are on the **same** origin (e.g. proxied locally by Vite, or both served
   from one Vercel deployment). With the frontend on Vercel and the backend
   on a separate Render origin, there was **no mechanism at all** to point
   Axios at the Render URL — any attempt to fix this by setting an env
   variable that included a trailing `/api` (a very natural mistake, since
   the Render URL is often copied including `/api` from a browser tab) would
   combine with the call sites' own `/api/...` paths and produce exactly the
   reported `.../api/api/auth/login`.
2. **No environment-variable wiring for the API base URL in the frontend at
   all.** Nothing in the codebase read `import.meta.env.VITE_API_URL` (or
   any similar variable), so there was no supported way to point the
   deployed frontend at the deployed backend.
3. **CORS configuration was implicit (`app.use(cors())`)** — functionally
   permissive (allows all origins) but with no explicit `methods` /
   `allowedHeaders`, and no explicit `app.options('*', ...)` handler. In
   most cases the `cors` package's defaults handle this fine, but it left
   no controlled way to confirm or lock down preflight handling, and no way
   to scope it to your real frontend domain.
4. **Backend build was broken (`tsconfig.json` → `"ignoreDeprecations": "6.0"`)**
   — this value is **invalid** for the TypeScript version actually resolved
   by `package.json`/`package-lock.json` (`^5.4.5`, locked to `5.9.3`), and
   causes a hard compile error (`TS5103: Invalid value for '--ignoreDeprecations'`).
   This means `npm run build` (and therefore deployment to Render, which
   runs this build) would **fail outright**. This was the single most
   serious bug found — verified by reproducing the exact failure locally
   and then re-verifying a clean build after the fix.
5. **Hardcoded fallback secrets in `backend/src/config/db.ts`** (a literal
   database password) and in `authController.ts` / `authMiddleware.ts` (a
   literal JWT secret) used only when the corresponding environment
   variable is missing. Not a functional bug today (your `.env` already
   sets real values for both), but a latent risk: if `MYSQL_PASSWORD` or
   `JWT_SECRET` is ever missing on Render, the app would silently fall back
   to an insecure, publicly-visible default instead of failing loudly.
   **Left unchanged** in this pass since fixing it isn't necessary for the
   app to work and changing it risks altering behavior if Render's
   environment isn't fully configured — flagged here as a recommendation
   only.
6. **No `.gitignore` in `backend/`** — `backend/.env` (containing real
   credentials) had no protection against being committed to Git.
7. **No `.env.example`** for either frontend or backend, so there was no
   single source of truth for which environment variables the deployed app
   actually needs.

Everything else audited (route registration, endpoint paths used by every
page, AuthContext, Login page, Vite proxy config, Express route mounting)
was already correct and consistent — see the **Verified Correct** section
below.

---

## Changes Made

### 1. `frontend/src/utils/api.ts` — env-driven, duplicate-proof base URL
- Added `normalizeBaseUrl()`, which reads `import.meta.env.VITE_API_URL` and:
  - Defaults to `''` (relative paths) when unset, preserving the exact
    original local-dev behavior (Vite proxies `/api` → `http://localhost:5000`).
  - Strips any trailing slash(es).
  - Strips a trailing `/api` if one was accidentally included.
- Every existing call site (`api.get('/api/customers')`, `api.post('/api/auth/login')`,
  etc.) is **completely unchanged** — they continue to pass their own
  `/api/...` path, and the single Axios instance combines it with the
  normalized base URL. This is the one and only Axios instance in the app
  (confirmed via search — no other `axios.create()` calls exist anywhere).
- **Verified:** built the production bundle with `VITE_API_URL` set three
  different ways (`...onrender.com`, `...onrender.com/`, `...onrender.com/api/`)
  and confirmed the resulting requests are `https://vasool-reminder.onrender.com/api/auth/login`
  in every case — never `/api/api/...`.

### 2. `backend/src/index.ts` — explicit CORS + preflight handling
- CORS origin is now driven by an optional `FRONTEND_URL` environment
  variable (comma-separated for multiple allowed origins). **If unset,
  behavior is identical to before** (`origin: true`, i.e. all origins
  allowed) — nothing breaks if you haven't set it on Render yet.
- `methods` and `allowedHeaders` are now listed explicitly
  (`GET, POST, PUT, DELETE, PATCH, OPTIONS` / `Content-Type, Authorization`).
- Added an explicit `app.options('*', cors(corsOptions))` so every route's
  preflight request is answered directly, in addition to the `cors()`
  middleware already doing this.
- Added a `GET /api/health` endpoint for quickly confirming the Render
  deployment, routing, and CORS are working independently of login/DB state.
- **Verified live**, with a real cross-origin `OPTIONS` preflight and a real
  cross-origin `POST /api/auth/login` (using `Origin: https://vasool-frontend.vercel.app`
  against a locally running instance of the exact compiled code) — both
  returned correct `Access-Control-Allow-Origin` / `-Methods` / `-Headers`
  headers, and login succeeded with the exact required credentials.

### 3. `backend/tsconfig.json` — fixed the broken build
- Removed `"ignoreDeprecations": "6.0"`, which is rejected by TypeScript
  5.9.3 (the version your own `package-lock.json` pins). Build now
  completes cleanly with **zero errors**.

### 4. New `.env.example` files (frontend and backend)
- `frontend/.env.example` documents `VITE_API_URL` with an explicit warning
  about not including a trailing `/api`.
- `backend/.env.example` documents `PORT`, `MYSQL_*`, `JWT_SECRET`, and
  `FRONTEND_URL`.
- Neither file contains real secrets.

### 5. New `backend/.gitignore`
- Excludes `node_modules/`, `dist/`, and `.env` from version control
  (`frontend/.gitignore` already existed and already covered these).

No other files were modified. No UI, component, route, schema, or business
logic changes were made anywhere in the project.

---

## Verified Correct (no changes needed)

- **Route registration** (`backend/src/index.ts`): every router is mounted
  exactly as required, e.g. `app.use('/api/auth', authRoutes)`,
  `app.use('/api/customers', customerRoutes)`, etc.
- **Every frontend API call** (`Customers.tsx`, `Ledger.tsx`, `Reports.tsx`,
  `Reminders.tsx`, `Settings.tsx`, `Dashboard.tsx`, `DataManagement.tsx`,
  `AuthContext.tsx`): all consistently call `/api/<resource>/...`, matching
  the backend's mounted routes one-to-one. No stray double-prefixed or
  mismatched endpoint was found anywhere.
- **`AuthContext.tsx`**: posts `{ email, password }` to `/api/auth/login`,
  matching `authController.ts`'s expected request body exactly.
- **`Login.tsx`**: no hardcoded URLs; delegates entirely to `AuthContext`'s
  `login()`. No UI or styling touched.
- **`vite.config.ts`**: the dev proxy (`/api` → `http://localhost:5000`) is
  correct for local development and irrelevant to the production build
  (Vite's `server.proxy` only affects `vite dev`, not the static bundle
  Vercel serves) — left untouched.
- **Backend `package.json` scripts** (`build: tsc`, `start: node dist/index.js`)
  are exactly what Render expects for a standard Node web service.
- **MySQL schema/queries**: untouched; verified the backend connects, creates
  tables, seeds the exact required account
  (`vasool2026@gmail.com` / `srinivas@2026`), and serves authenticated
  requests successfully end-to-end against a real MySQL instance.

---

## End-to-End Verification Performed

Using the exact compiled code in this delivered project, against a real
MySQL database:

1. `npm run build` (backend) — **0 errors** (previously failed with `TS5103`).
2. `npm run build` (frontend) — **0 errors**.
3. Backend started, connected to MySQL, created tables, and seeded the
   admin account (log confirmed: `Seeded fixed admin user: vasool2026@gmail.com`).
4. `GET /api/health` → `200 { "status": "ok", ... }`.
5. Cross-origin `OPTIONS /api/auth/login` (simulating the browser's
   preflight from a Vercel domain) → `204` with correct CORS headers.
6. Cross-origin `POST /api/auth/login` with `vasool2026@gmail.com` /
   `srinivas@2026` → `200`, valid JWT returned, correct CORS headers present.
7. The previously-buggy path `POST /api/api/auth/login` → `404` (confirms
   why login silently failed before — and confirms the frontend fix
   prevents this path from ever being requested again).
8. Frontend production build with `VITE_API_URL` set three different
   (correct and slightly-misconfigured) ways → bundle inspected, confirmed
   no `/api/api` ever appears and the final URL is always correct.

---

## Deployment Checklist

### Render (backend)
- [ ] Build Command: `npm install && npm run build`
- [ ] Start Command: `npm start` (runs `node dist/index.js`)
- [ ] Environment Variables: `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`,
      `MYSQL_PASSWORD`, `MYSQL_DATABASE`, `JWT_SECRET` (all required), and
      optionally `FRONTEND_URL=https://<your-vercel-domain>` to lock CORS
      down to just your frontend.
- [ ] Confirm `GET https://vasool-reminder.onrender.com/api/health` returns
      `{"status":"ok"}` after deploying.

### Vercel (frontend)
- [ ] Root Directory: `frontend`
- [ ] Build Command: `npm run build` (default, unchanged)
- [ ] Output Directory: `dist` (default, unchanged)
- [ ] Environment Variable: `VITE_API_URL=https://vasool-reminder.onrender.com`
      (no trailing slash, no `/api` suffix — though the app now tolerates
      either by mistake).
- [ ] **Redeploy after setting/changing `VITE_API_URL`** — Vite inlines it at
      build time, so it has no effect until the next build.

### MySQL
- [ ] Reachable from Render (same region recommended for latency).
- [ ] Credentials match the `MYSQL_*` environment variables set on Render.
- [ ] No manual setup required beyond an empty/created database — the app
      creates its own tables and seeds the admin account on first connect.

---

## Confirmation

With the fixes in this pass:
- ✅ The **Vercel frontend** will call the **Render backend** at the correct,
  single-`/api`-prefixed URLs, regardless of how `VITE_API_URL` is entered.
- ✅ **CORS** is explicit, correct, and verified working cross-origin,
  including preflight `OPTIONS` requests.
- ✅ **Login** with `vasool2026@gmail.com` / `srinivas@2026` works end-to-end,
  verified against a real MySQL database.
- ✅ The **backend build no longer fails** on Render (the `tsconfig.json`
  bug was a hard blocker that has been fixed and verified).
- ✅ **MySQL** integration, schema, and all business logic are untouched and
  confirmed still working.
