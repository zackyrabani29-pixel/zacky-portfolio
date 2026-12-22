# PRD.md — Product Requirements Document

## 1. Product Overview
**Product Name:** ZACKY — Interactive Full-Stack Personal Portfolio  
**Owner:** Ahmad Zacky Rabani (`ZACKY`)  
**Location:** Jayanti, Kabupaten Tangerang, Banten, Indonesia  
**Branding Statement:** *"Curious Mind. Creative Builder. Future Data Scientist."*

A custom-designed, bilingual (Indonesian & English), interactive full-stack personal portfolio showcasing ZACKY's background as an Information Systems student at Universitas Pamulang (Kampus Serang), verified skills, certifications, education, experience, and featured project (**FINORA**), backed by a real contact pipeline and protected admin dashboard.

## 2. Project Goals
1. Present a distinctive, memorable, playful-editorial + modern-futuristic personal brand (never a generic portfolio template).
2. Showcase 100% accurate, verified personal information with zero fabricated details.
3. Provide seamless Indonesian and English switching across all portfolio content.
4. Enable recruiters, collaborators, and visitors to contact ZACKY via a validated contact form (Supabase + Resend), WhatsApp, Email, LinkedIn, or GitHub.
5. Give ZACKY a secure Admin Dashboard to review messages, view basic statistics, manage projects, and edit dynamic portfolio content.

## 3. Target Audience
- Tech recruiters & hiring managers seeking junior/internship talent in Data Science, Data Analytics, AI, or Software Development.
- Academic peers, mentors, and competition collaborators.
- Freelance clients looking for reliable data processing or web application work.

## 4. Website Sections
| # | Section | Key Content |
|---|---|---|
| A | Intro | Animated ZACKY reveal, fast & skippable, reduced-motion safe |
| B | Hero | ZACKY display name, Ahmad Zacky Rabani, tagline, real portrait, status badge, interests, Contact & Download CV CTAs |
| C | About Me | Approved EN/ID bio, key highlights, playful geometric interactive card, truthful summary stat tiles |
| D | Skills & Technologies | Interactive cards for Python (Intermediate), SQL (Intermediate), C++ (Beginner), Java (Beginner), Microsoft Office (Advanced) |
| E | Achievements & Certifications | OSN Mathematics (district/regency text card), BNSP Data Management Technician (certificate image + lightbox), UPTD Latker Kab. Tangerang Practical Office Advance (redacted certificate image + lightbox) |
| F | Education | Universitas Pamulang Kampus Serang (Sistem Informasi, official UNPAM logo), High School note (name not provided) |
| G | Projects | Featured project **FINORA** with overview, problem/purpose, features, tech stack, 4 real screenshots, GitHub link, configurable Live Demo URL, interactive detail modal |
| H | Experience | PT. Lapi Laboratories (Production Operator), Fidusia Online (Data Entry / Inputer — Freelance), UPTD Latker Kab. Tangerang (Training) |
| I | Contact | Contact form (Name, Email, Subject, Message) + distinctive cards for WhatsApp, Email, LinkedIn, GitHub |
| J | Admin Dashboard (`/admin`) | Protected login, message inbox & status management, basic message statistics, project CRUD, portfolio content editor |

## 5. Functional Requirements
- **FR-01 Bilingual System:** Toggle between `ID` and `EN` with `localStorage` persistence; all navigation, sections, modals, validation errors, and footer copy translate cleanly.
- **FR-02 Intro Animation:** Short animated splash (~1.1–1.4s) with click/Esc skip button; skipped automatically when `prefers-reduced-motion: reduce` is enabled.
- **FR-03 Floating Navigation:** Sticky/floating pill navigation with active section indicator, language switcher, mobile drawer, and subtle Admin link in footer/menu.
- **FR-04 Interactive Project Detail Modal:** Clicking FINORA opens a full accessible modal with tabs/gallery for the 4 real screenshots, overview, problem & purpose, feature list, stack badges, GitHub link, and configurable Live Demo link.
- **FR-05 Certificate Lightbox:** Clicking the BNSP or UPTD Latker certificate card opens a zoomable accessible modal preview. Sensitive personal identifiers (NIK) are permanently redacted on the served UPTD Latker image.
- **FR-06 Contact Form:** Client + server validation, honeypot spam field, rate limiting, persistence to Supabase `contact_messages`, email notification via Resend, and honest fallback messaging when backend services are not yet configured.
- **FR-07 Direct Integrations:** WhatsApp prefilled greeting link, `mailto:` link, LinkedIn profile link, GitHub profile & FINORA repo links.
- **FR-08 Download CV:** Uses `VITE_CV_URL` if configured; otherwise displays a helpful modal explaining the CV file is being prepared with direct WhatsApp/Email request links (never serves a fake CV).
- **FR-09 Admin Dashboard:** Accessible at `/admin` (SPA route with hash/path support). Uses Supabase Auth email/password login. Displays message stats (total, unread, read, replied), message inbox (mark read/replied, delete), project management (add/edit/delete), and bilingual portfolio content editor.
- **FR-10 Graceful Local Fallback:** When Supabase environment variables are absent during local preview, the public portfolio seamlessly renders approved static defaults from `src/data/content.js`, and `/admin` clearly reports configuration status rather than crashing.

## 6. Non-Functional Requirements
- **Performance:** Fast Vite bundle, lazy-loaded modals/admin route, optimized image rendering with `loading="lazy"` below the fold.
- **Responsiveness:** Seamless layouts across `375px`, `768px`, `1024px`, and `1440px` with zero horizontal overflow.
- **Security:** Strict RLS policies, verified JWT auth on admin endpoints, server-only secrets, HTML-escaped email templates, rate limiting.
- **Accessibility:** Keyboard operable, proper focus rings, ARIA labels, semantic HTML, WCAG AA contrast, `prefers-reduced-motion` support.
- **Reliability:** Clear error states, honest service health endpoint (`/api/health`), automated tests.

## 7. Acceptance Criteria
1. All sections A–I render accurately in both Indonesian and English with zero fabricated personal info.
2. UPTD Latker certificate image shown in `public/assets/` has NIK redacted.
3. FINORA modal displays all 4 real screenshots, accurate features, tech stack, GitHub link, and configurable live demo link.
4. Production build (`npm run build`), lint (`npm run lint`), and test suite (`npm test`) pass cleanly.
5. No horizontal overflow or console errors at `375px`, `768px`, `1024px`, and `1440px`.
6. API endpoints enforce validation, sanitization, rate limiting, and admin auth verification.
7. SQL migration creates `projects`, `contact_messages`, `portfolio_content`, and `admin_users` with constraints, indexes, and RLS.
8. README and `.env.example` clearly document setup, environment variables, and deployment steps.
