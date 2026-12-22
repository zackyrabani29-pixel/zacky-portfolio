# ARCHITECTURE.md — Full-Stack System Architecture

## 1. High-Level Architecture
```text
Browser (React 19 + Vite SPA)
 ├── Public Portfolio (/, bilingual ID/EN)
 │    ├── Loads approved static defaults immediately (src/data/content.js)
 │    ├── Hydrates live projects/content from GET /api/projects & GET /api/content (when configured)
 │    └── Submits contact form to POST /api/contact
 ├── Protected Admin Dashboard (/admin)
 │    ├── Authenticates via Supabase Auth (JWT access token)
 │    └── Calls protected endpoints (/api/messages, /api/projects, /api/content) with Bearer token
 │
 ▼
Vercel Serverless Functions (/api/*)
 ├── Input validation, sanitization & length limits
 ├── IP-based in-memory rate limiting + honeypot protection
 ├── JWT verification + admin allowlist/table check via Supabase
 ├── Persistence via Supabase PostgreSQL (RLS enforced)
 └── Notification emails via Resend HTTP API
 │
 ▼
External Managed Services
 ├── Supabase PostgreSQL (database + Row Level Security)
 ├── Supabase Auth (admin user authentication)
 └── Resend (transactional contact notification email)
```

## 2. Frontend Architecture
- **Entry & Routing:** Lightweight client router in `src/App.jsx` supporting `/` (public portfolio) and `/admin` (protected admin dashboard) using `window.location.pathname` + History API, backed by Vercel SPA rewrites in `vercel.json`.
- **State & Context:**
  - `LanguageContext` (`src/lib/i18n.jsx`): manages `id` / `en` selection, persisted in `localStorage` (`zacky-lang`), updates `<html lang="...">`.
  - `usePortfolioData` (`src/lib/usePortfolioData.js`): initializes with approved static data from `src/data/content.js`, optionally hydrates from `/api/projects` and `/api/content` when API is live.
- **Styling:** Modular CSS loaded in order (`tokens.css` → `base.css` → `animations.css` → `sections.css` → `admin.css`). Zero runtime CSS-in-JS overhead.
- **Asset Strategy:** All user-supplied images stored in `public/assets/` with clean filenames; UPTD Latker certificate image has sensitive NIK redacted prior to storage.

## 3. Backend API Structure (Vercel Serverless Functions)
| Endpoint | Method | Auth | Purpose |
|---|---|---|---|
| `/api/health` | `GET` | Public | Reports service configuration readiness (no secret values exposed) |
| `/api/contact` | `POST` | Public | Validates, sanitizes, rate-limits, stores message in Supabase, sends email via Resend |
| `/api/projects` | `GET` | Public | Lists published projects ordered by `sort_order` |
| `/api/projects` | `POST` | Admin | Creates a new project record |
| `/api/projects/:id` | `GET` | Public | Fetches a single published project |
| `/api/projects/:id` | `PATCH` / `PUT` | Admin | Updates an existing project record |
| `/api/projects/:id` | `DELETE` | Admin | Deletes a project record |
| `/api/content` | `GET` | Public | Lists public bilingual `portfolio_content` entries |
| `/api/content` | `PUT` | Admin | Upserts a bilingual `portfolio_content` key |
| `/api/messages` | `GET` | Admin | Lists contact messages with summary counts |
| `/api/messages/:id` | `PATCH` | Admin | Updates message status (`unread`, `read`, `replied`, `archived`) |
| `/api/messages/:id` | `DELETE` | Admin | Deletes a contact message |

## 4. Shared Server Libraries (`api/_lib/`)
- `http.js`: JSON response helper, safe CORS headers, body parser, method guard.
- `validation.js`: Strict validation & sanitization for contact form, projects, content updates, and message status transitions.
- `rateLimit.js`: Lightweight sliding-window IP rate limiter (note: per serverless instance; for strict distributed limits at scale, pair with Upstash Redis or Vercel WAF).
- `supabase.js`: Lazily initialized Supabase anon & service-role clients (server-only).
- `auth.js`: Verifies Supabase Bearer JWT, checks `admin_users` table (and optional `ADMIN_EMAILS` env allowlist).
- `email.js`: Sends escaped HTML + plain-text contact notification emails via Resend API using `RESEND_API_KEY`.

## 5. Authentication & Authorization Flow
1. Admin visits `/admin` and signs in via Supabase Auth (`signInWithPassword`).
2. Supabase returns a short-lived JWT access token stored in the browser session.
3. Every admin API call includes `Authorization: Bearer <access_token>`.
4. Serverless API validates the JWT using `supabase.auth.getUser(token)`.
5. Serverless API verifies the authenticated user exists in `public.admin_users` (with `is_active = true`) or matches the server-side `ADMIN_EMAILS` allowlist.
6. Database Row Level Security (RLS) independently enforces that only authorized admins can read/update/delete `contact_messages`, write `projects`, or write `portfolio_content`.

## 6. Deployment Architecture
- **Platform:** Vercel (auto-deploys from GitHub `main` branch).
- **Routing (`vercel.json`):**
  - `/api/(.*)` → routed to Vercel Serverless Functions.
  - All other non-asset routes (`/admin`, etc.) → rewritten to `/index.html`.
- **Security Headers (`vercel.json`):** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`.
- **Build Command:** `npm run build` → outputs `dist/`.
