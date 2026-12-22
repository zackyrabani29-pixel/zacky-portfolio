# ZACKY — Interactive Full-Stack Personal Portfolio

Personal portfolio website for **Ahmad Zacky Rabani (`ZACKY`)** — Information Systems student at **Universitas Pamulang, Kampus Serang**.

> *"Curious Mind. Creative Builder. Future Data Scientist."*

## Features
- **Bilingual (`ID` / `EN`)**: Seamless Indonesian and English switching with `localStorage` persistence.
- **Playful-Editorial + Modern-Futuristic UI**: Warm Cream (`#FFF9EF`), Dark Ink (`#242323`), Soft Pink (`#F5A6BD`), Butter Yellow (`#F8D75B`), Sky Blue (`#91C9E8`), and Mint Green (`#A9D8BB`) with rounded outlined cards, offset shadows, hollow watermark headings, and a contrasting dark projects showcase band.
- **Intro Reveal**: Fast, skippable animated splash respecting `prefers-reduced-motion`.
- **Complete Portfolio Sections**: Hero (real portrait), About Me, Skills & Technologies, Achievements & Certifications (with certificate lightboxes; NIK redacted on served UPTD Latker image), Education (with official UNPAM logo), Featured Project (**FINORA** with 4 real screenshots & detail modal), Experience, and Contact.
- **Real Contact Pipeline**: Validated & sanitized form with honeypot spam check, IP rate limiting, Supabase PostgreSQL persistence, and Resend email notifications, plus direct WhatsApp, Email, LinkedIn, and GitHub integrations.
- **Protected Admin Dashboard (`/admin`)**: Supabase Auth login, message statistics, inbox management (read/replied/archived/delete), project CRUD, and bilingual content editor.
- **Graceful Local Fallback**: Public portfolio renders approved static data even before Supabase/Resend credentials are connected.

## Technology Stack
- **Frontend:** React 19, Vite 8, JavaScript (ES modules), CSS custom design system, `lucide-react`
- **Backend:** Vercel Serverless Functions (`api/*.js`)
- **Database & Auth:** Supabase PostgreSQL (RLS) + Supabase Auth
- **Email:** Resend
- **Testing:** Node.js test runner (`node --test`), `oxlint`, Playwright responsive/UI verification
- **Hosting & VCS:** Vercel + GitHub

## Project Structure
```text
zacky-portfolio/
├── .agents/skills/          # Project Agent Skills
├── api/                     # Vercel Serverless REST API
├── public/assets/           # Portrait, UNPAM logo, FINORA screenshots, redacted certs
├── src/
│   ├── admin/               # Protected Admin Dashboard
│   ├── components/          # Intro, Navbar, Modals, Decorative elements, Footer
│   ├── data/                # Approved bilingual portfolio data (ID / EN)
│   ├── lib/                 # i18n context, Supabase client, API helpers, hooks
│   ├── sections/            # All portfolio sections
│   └── styles/              # Tokens, base styles, animations, sections, admin CSS
├── supabase/
│   ├── migrations/          # SQL schema, constraints, indexes, RLS policies
│   └── seed.sql             # Approved seed data (FINORA + content blocks)
├── tests/                   # Automated API & validation tests
├── AGENTS.md
├── PRD.md
├── DESIGN.md
├── ARCHITECTURE.md
├── DATABASE.md
├── .env.example
└── vercel.json
```

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your credentials when connecting external services:
```bash
cp .env.example .env
```
See `.env.example` for the full explanation of client (`VITE_*`) and server-only variables.

### 3. Run Development Server
```bash
npm run dev
```
> Note: `npm run dev` runs the Vite frontend. To test Vercel Serverless Functions (`/api/*`) locally with your `.env`, install the Vercel CLI and run `vercel dev`.

### 4. Available Commands
```bash
npm run dev        # Start Vite dev server
npm run build      # Build production bundle into dist/
npm run preview    # Preview built dist/ locally
npm run lint       # Run oxlint checks
npm test           # Run Node.js API & validation unit tests
```

## Supabase & Resend Setup
1. Create a new Supabase project.
2. Run `supabase/migrations/0001_initial_schema.sql` in the **SQL Editor**.
3. Run `supabase/seed.sql` to seed FINORA and default bilingual content.
4. Create your admin user in **Authentication → Users**.
5. Register that user's UUID in `public.admin_users`:
   ```sql
   INSERT INTO public.admin_users (user_id, email, display_name, is_active)
   VALUES ('<AUTH_USER_UUID>', '<YOUR_ADMIN_EMAIL>', 'Ahmad Zacky Rabani', true);
   ```
6. Create a Resend account, generate an API key, verify your sender domain (or use Resend's onboarding sender for testing), and configure `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `CONTACT_TO_EMAIL`.

## Deployment (Vercel)
1. Push this repository to GitHub.
2. Import the repository in Vercel.
3. Add all environment variables from `.env.example` in **Vercel → Settings → Environment Variables**.
4. Deploy — Vercel automatically builds `dist/` and registers `api/*.js` as Serverless Functions.

## Privacy Note
The served UPTD Latihan Kerja certificate image (`public/assets/cert-uptd-latker-redacted.jpg`) has the personal NIK and birth date masked before inclusion in the repository. Never commit unredacted identity documents or `.env` files.

## Design Reference
Visual direction inspired by `enjuen.vercel.app` (studied via the supplied recording storyboard) with an original warm pastel neo-editorial identity crafted specifically for **ZACKY**.
