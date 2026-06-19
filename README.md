# JMC HRIS — Frontend (Nuxt 4 + Tabler)

Admin dashboard for the JMC HRIS (Sistem Informasi Mini Kepegawaian). Built with
**Nuxt 4** and the **Tabler** admin UI (`@tabler/core` v1.0.0-beta24), with
ApexCharts for dashboard widgets. It talks to the Express + MariaDB backend over
a cross-origin REST API (JWT auth, OTP login, double-submit CSRF).

> Backend repo: `be-hris-jmc`. The frontend expects it running at
> `http://localhost:4000/api` (configurable via `NUXT_PUBLIC_API_BASE`).

## Prerequisites

- Node.js LTS (tested on v20)
- The HRIS backend running and reachable (default `http://localhost:4000`)

## Setup

```bash
cp .env.example .env          # set API base + app/client name
npm install
npm run dev                   # http://localhost:3000
```

Open `http://localhost:3000` — you'll be redirected to the login page.

### NPM scripts

| Script             | Description                          |
| ------------------ | ------------------------------------ |
| `npm run dev`      | Start the dev server (port 3000)     |
| `npm run build`    | Build for production                 |
| `npm run preview`  | Preview the production build         |
| `npm run generate` | Static generation                    |

## Environment variables

See `.env.example`:

| Var                    | Meaning                                                  |
| ---------------------- | -------------------------------------------------------- |
| `APP_NAME`             | App name shown in the UI (default `JMC HRIS`)            |
| `APP_CLIENT`           | Client name shown in the UI                              |
| `NUXT_PUBLIC_API_BASE` | Backend API base URL (default `http://localhost:4000/api`) |

## Login

Seeded accounts (password `Admin#123`):

| Username     | Role        | Access |
| ------------ | ----------- | ------ |
| `superadmin` | Superadmin  | Kelola Role (R), Kelola User (CRUD), Log (R), Dashboard, Profile |
| `manajerhrd` | Manager HRD | Dashboard widgets, Pegawai (R), Presensi (R), Tunjangan (RO), Profile |
| `adminhrd`   | Admin HRD   | Pegawai (CRUD), Presensi (CRUD), Setting Tunjangan (CRUD), Tunjangan (RO), Profile |

Login is captcha → credentials → a 4-digit OTP. When the backend has no SMTP
configured, the OTP is printed in the **backend console** (`[DEV MAIL]` block) —
enter that code on the OTP screen. Sessions auto-log-out after 3 minutes of
inactivity unless "remember me" is checked.

## Structure

```
app/
  pages/         routes — (auth), index (dashboard), pegawai, presensi,
                 tunjangan, user, log, profile
  components/    shared + layout (Header, Sidebar) components
  layouts/       app shells
  features/      feature-scoped logic/components
  composables/   reusable logic (e.g. useTheme)
  middleware/    route guards (auth/RBAC)
  data/          static config such as menu.js (sidebar)
  plugins/       client plugins (jquery, tabler, apexcharts)
  utils/         helpers
  assets/        css
```

## Pages / features

- **Dashboard** — role-aware widgets and charts (Manager HRD sees recap/charts).
- **Pegawai** — RESTful CRUD with photo upload, address autocomplete, dynamic
  education rows, search/filter/sort/paging, and PDF/Excel export.
- **Presensi** — monthly recap + detail, Excel template download, and Excel
  import (the backend recalculates present days in the background).
- **Tunjangan** — transport-allowance settings and the compute ("Hitung
  Tunjangan") flow.
- **Manajemen User / Role** — user CRUD with employee autosuggest + password
  generation, and read-only role/hak-akses view (Superadmin).
- **Log Aktifitas** — activity log (Superadmin).
- **Profile** — change password.

## Sidebar menu

Edit `app/data/menu.js` to add/change/remove menu items (uses Tabler Icons —
https://tabler.io/icons).

## Dark mode

Persisted in `localStorage`; toggle is in the top-right of the navbar. Implemented
via the `useTheme()` composable.

## Notes

- The frontend calls the backend cross-origin; CORS + a double-submit CSRF token
  are configured for `http://localhost:3000` ↔ `http://localhost:4000`.
- Roles/permissions mirror the access matrix in the brief and are changed via the
  database only (no UI).
</content>
</invoke>
