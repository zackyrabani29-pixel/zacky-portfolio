# AGENTS.md — ZACKY Portfolio Project Rules & Standards

This file defines mandatory engineering, content integrity, security, accessibility, and quality standards for the **ZACKY** interactive full-stack personal portfolio (`Ahmad Zacky Rabani`).

## 1. Content Integrity & Zero-Fabrication Rule (STRICT)
- **Never invent personal data.** Only use approved facts for Ahmad Zacky Rabani (`ZACKY`), verified data visibly printed on user-supplied assets, or configurable environment placeholders.
- **No fabricated projects, achievements, dates, grades, employment responsibilities, or tech stack items.**
  - Approved project: **FINORA** only.
  - Approved skills & exact proficiency levels: Python (Intermediate), SQL (Intermediate), C++ (Beginner), Java (Beginner), Microsoft Office (Advanced).
  - High school name is not provided — never invent one.
  - Employment dates/responsibilities for PT. Lapi Laboratories and Fidusia Online are not provided — never invent them.
  - Educational dates and graduation years are not provided — never invent them.
- **Privacy Protection:** Never commit or publish sensitive personal identification numbers (such as NIK / KTP numbers) or private personal data in source code, documentation, or public assets. Redact sensitive fields from certificate images placed in `public/assets/`.

## 2. Technology Stack & Architecture
- **Frontend:** React 19, Vite 8, JavaScript (ES modules), vanilla CSS design system (no unnecessary UI library bloat).
- **Icons & Motion:** `lucide-react` for crisp icons, CSS animations + IntersectionObserver + `framer-motion` (only where genuinely beneficial, always respecting `prefers-reduced-motion`).
- **Backend:** Vercel Serverless Functions (`api/*.js`) exposing RESTful JSON endpoints.
- **Database & Auth:** Supabase PostgreSQL with Row Level Security (RLS) and Supabase Auth.
- **Email:** Resend API via backend serverless function only (never in client code).
- **Hosting / Version Control:** Vercel + GitHub.

## 3. File Organization
```text
zacky-portfolio/
├── .agents/skills/          # Reusable Agent Skills (valid YAML frontmatter)
├── api/                     # Vercel Serverless Functions (REST API)
│   ├── _lib/                # Shared server helpers (auth, validation, rateLimit, cors, supabase, email)
│   ├── contact.js           # POST /api/contact (public, validated, rate-limited)
│   ├── projects.js          # GET /api/projects (public) & POST (admin)
│   ├── projects/[id].js     # GET (public), PUT/PATCH/DELETE (admin)
│   ├── content.js           # GET /api/content (public) & PUT (admin)
│   ├── messages.js          # GET /api/messages (admin)
│   ├── messages/[id].js     # PATCH/DELETE /api/messages/:id (admin)
│   └── health.js            # GET /api/health (service configuration status)
├── public/assets/           # Static optimized images (profile, UNPAM logo, FINORA screenshots, redacted certs)
├── src/
│   ├── components/          # Shared UI components (Navbar, Intro, Footer, Modals, Cards, Icons)
│   ├── sections/            # Portfolio sections (Hero, About, Skills, Achievements, Education, Projects, Experience, Contact)
│   ├── admin/               # Protected Admin Dashboard & Login views
│   ├── data/                # Approved bilingual content store (id / en) & defaults
│   ├── lib/                 # Client helpers (supabase client, api client, i18n context, scroll reveal)
│   ├── styles/              # Design tokens, base reset, animations, section & admin CSS
│   ├── App.jsx
│   └── main.jsx
├── supabase/
│   ├── migrations/          # SQL schema, constraints, indexes, RLS policies
│   └── seed.sql             # Approved seed data (FINORA + portfolio_content)
├── tests/                   # Automated API, validation & security unit tests
├── AGENTS.md
├── PRD.md
├── DESIGN.md
├── ARCHITECTURE.md
├── DATABASE.md
├── README.md
└── .env.example
```

## 4. Coding Standards
- Use clean, modular ES modules (`.js` / `.jsx`).
- Keep components focused and single-responsibility.
- Never duplicate components per language; use the centralized bilingual context (`useLanguage()`) and structured dictionary (`src/data/content.js`).
- Prefer semantic HTML (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`, `<dialog>`/`role="dialog"`).
- Keep CSS tokens in `src/styles/tokens.css`. Avoid hardcoded hex colors outside token definitions unless strictly needed for brand emblems.
- Run `npm run lint` and `npm run build` after meaningful edits.

## 5. Security Standards
- Never commit `.env` or hardcode secrets, tokens, passwords, or service-role keys.
- `SUPABASE_SERVICE_ROLE_KEY` and `RESEND_API_KEY` are **server-only** and must never start with `VITE_`.
- Always validate, sanitize, and bound the length of all API request inputs.
- Escape HTML entities when constructing Resend email HTML templates.
- Enforce Supabase Auth JWT verification and admin allowlist/role checks on every admin API endpoint.
- Apply basic abuse protection (honeypot field + server-side IP rate limiter) on `POST /api/contact`.
- Return safe, non-leaking error messages to clients.

## 6. Accessibility Standards
- Minimum WCAG AA color contrast for body text and interactive labels.
- Full keyboard navigation across navigation links, language switcher, project modal, certificate lightbox, contact form, and admin dashboard.
- Visible `:focus-visible` outlines using `#242323` and high-contrast accent ring.
- All informative images must include descriptive bilingual `alt` text.
- Respect `@media (prefers-reduced-motion: reduce)` across all CSS and JavaScript animations.
- Ensure touch targets are at least `44px × 44px` on mobile.

## 7. Testing Standards
- Verify production build (`npm run build`), linter (`npm run lint`), automated API/validation tests (`npm test`), and interactive browser checks across viewports: `375px`, `768px`, `1024px`, and `1440px`.
- Confirm zero horizontal overflow and zero console errors on every major route/section.
- Never report an external integration (Supabase, Resend, Vercel deployment) as connected unless real credentials were supplied and live-tested.
