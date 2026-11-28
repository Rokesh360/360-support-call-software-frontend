# 360 Support Call Software

React (Vite + React Router) frontend for administrator authentication, call operations,
call recordings, and call diversion. Application source is under `src/`; routes are defined in `src/App.jsx`.

## Admin routes

- `/admin/login` — admin sign-in
- `/admin/dashboard` — call overview
- `/admin/calls` — incoming and outgoing call records, outbound dialer, notes, recordings, and Exotel sync
- `/admin/failed-calls` — failed-call records
- `/admin/call-diversion` — forwarding settings
- `/admin/employees` — employee account provisioning
- `/employee/login` — employee sign-in
- `/employee/dashboard` — employee profile and calls scoped to the signed-in employee

## Getting started

```bash
npm install
cp .env.example .env   # optional, defaults work for local development
npm run dev            # http://localhost:3000
npm run build          # production build in dist/
```

## API and authentication

The browser calls the Laravel API directly using the paths in `src/lib/API.js`,
relative to `VITE_API_URL` (default `/api`). In development, Vite proxies
`/api/*` to `VITE_BACKEND_ORIGIN` (default `http://127.0.0.1:8000`), so no CORS
setup is needed. In production, either serve the app behind a reverse proxy that
forwards `/api` to Laravel, or set `VITE_API_URL` to the full API URL and enable
CORS on the backend.

On sign-in, `src/lib/auth.js` stores the returned `token`/`access_token` in
`localStorage` (admin: 8 hours, employee: 12 hours) and `src/lib/apiClient.js`
attaches it as a Bearer token. Employee endpoints (`/employee/*`) use the
employee token; all others use the admin token. A 401/403 response clears the
stored token. `src/routes/RequireSession.jsx` redirects visitors without a
token to the matching login page. Laravel's `admin.token` and `employee.token`
middleware remain responsible for validating tokens and scoping data.

Because this is a single-page app, the production host must serve `index.html`
for unknown paths (SPA fallback) so deep links like `/admin/calls` work.
