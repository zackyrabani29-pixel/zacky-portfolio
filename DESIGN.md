# DESIGN.md — Visual Identity & Design System

## 1. Design Direction
**Interactive Creative Portfolio + Playful Editorial + Modern Futuristic**

Inspired by the energetic craft and interactive rhythm of `enjuen.vercel.app` (studied via the user-provided 60-second recording storyboard; direct interactive crawling was not performed in this environment) while establishing a completely original warm, pastel neo-editorial identity for **ZACKY**.

**Key Personality Traits:** Creative, modern, interactive, slightly cute & playful, colorful yet harmonious, professional, premium, memorable.

## 2. Color Tokens (`src/styles/tokens.css`)
| Token | Hex | Role |
|---|---|---|
| `--color-cream` | `#FFF9EF` | Primary page background (warm editorial paper) |
| `--color-ink` | `#242323` | Primary text, borders, offset shadows, contrasting band |
| `--color-white` | `#FFFFFF` | Card surfaces, clean contrast panels |
| `--color-pink` | `#F5A6BD` | Accent (highlights, badges, creative tags, stats) |
| `--color-yellow` | `#F8D75B` | Accent (active nav, stars, primary CTA, highlights) |
| `--color-sky` | `#91C9E8` | Accent (tech/data badges, hero frame, info accents) |
| `--color-mint` | `#A9D8BB` | Accent (success, active status, secondary CTAs) |
| `--color-ink-soft` | `#4A4845` | Secondary body copy (high contrast on cream/white) |
| `--color-cream-dark` | `#F3E8D5` | Subtle alternate cream surface |

**Contrast Rules:**
- Always pair `#242323` text with `#FFF9EF`, `#FFFFFF`, `#F8D75B`, `#F5A6BD`, `#91C9E8`, and `#A9D8BB` (all achieve >= 7:1 contrast against `#242323`).
- On the contrasting dark band (`#242323`, used for Featured Projects like the reference storyboard's dramatic light-to-dark shift), use `#FFF9EF` / `#FFFFFF` primary text and pastel accents.

## 3. Typography
Loaded via Google Fonts with safe system fallbacks:
- **Display / Headings:** `'Space Grotesk'` (weights 500, 600, 700) — geometric, editorial, modern-futuristic.
- **Playful Accent / Brand Script/Mono:** `'Fraunces'` (italic/display accents for cute editorial personality) + `'JetBrains Mono'` (badges, indexes, skill levels, code accents).
- **Body:** `'Plus Jakarta Sans'` (weights 400, 500, 600, 700) — crisp, warm, highly legible for Indonesian and English prose.

**Type Scale (fluid `clamp()`):**
- Hero Ghost / Display Name: `clamp(3.2rem, 8.5vw, 6.8rem)`
- Section Watermark (outlined faint text): `clamp(3.5rem, 10vw, 8.2rem)`
- Section Heading (`h2`): `clamp(2rem, 4.2vw, 3.25rem)`
- Card Title (`h3`): `clamp(1.2rem, 2vw, 1.55rem)`
- Body Copy: `clamp(0.95rem, 1.1vw, 1.05rem)`, line-height `1.68`
- Mono Label / Pill: `0.75rem–0.82rem`

## 4. Signature Visual Elements
- **Outlined Editorial Cards:** `2.5px solid #242323`, border-radius `20px–28px`, crisp offset shadow `5px 5px 0 #242323` (never blurry generic box shadows).
- **Tactile Press Feedback:** Hover translates card `-2px, -2px` and expands shadow to `7px 7px 0 #242323`; active press snaps to `2px, 2px` with `2px 2px 0 #242323`.
- **Floating Pill Navigation:** Centered rounded pill (`border-radius: 999px`) with frosted cream backdrop, `2.5px solid #242323`, offset shadow, animated active pill indicator, and integrated `ID | EN` toggle.
- **Background Textures:** Subtle dot-matrix grid on cream bands, faint blueprint grid on the dark Projects showcase band, delicate floating 4-point sparkles, dotted connectors, and tilted geometric stickers.
- **Distinctive Portrait Frame:** Rounded arch/squircle portrait frame with layered offset pastel backing, floating orbiting status pill, and crisp UNPAM badge.
- **Section Headers:** Large hollow-stroked watermark text tucked slightly behind each bold section heading (inspired by the storyboard's editorial rhythm).

## 5. Layout & Spacing System
- Container max-width: `1180px`, horizontal padding `clamp(1.1rem, 4vw, 2.5rem)`.
- Section vertical padding: `clamp(4.2rem, 8vw, 6.8rem)`.
- Base spacing scale: `4px` increments (`0.25rem`, `0.5rem`, `0.75rem`, `1rem`, `1.5rem`, `2rem`, `3rem`, `4rem`).
- Rhythm of sections:
  1. Cream Hero (dot grid + subtle sky/pink/yellow shapes)
  2. Warm Cream / White Editorial About + Vibrant 3-Card Truthful Stats Row
  3. Soft Cream-Alt Interactive Skills Pyramid/Cluster
  4. White/Cream Achievements & Certifications (with certificate preview frames)
  5. Dotted Map-Inspired Education & Academic Journey
  6. **Dark Ink (`#242323`) Featured Projects Band** (FINORA spotlight + interactive mock window frame)
  7. Warm Cream Experience Timeline / Cards
  8. Pastel-Accented Contact & Footer Band

## 6. Motion & Interaction Rules
- **Intro:** Short animated curtain wipe (1.1s–1.4s), always skippable via button or `Esc`.
- **Scroll Reveals:** Subtle `translateY(22px)` + opacity fade via `IntersectionObserver` (`0.55s cubic-bezier(0.22, 1, 0.36, 1)`).
- **Ambient Decorations:** Very gentle CSS float keyframes (`6s–9s ease-in-out infinite`) on small geometric stars/stickers only.
- **Interactive Hover States:** Cards, skill tiles, buttons, and gallery thumbnails respond crisply with tactile offset shifts.
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` disables intro delay, smooth-scroll animation, floating keyframes, and reveal transforms immediately.

## 7. Responsive Breakpoints
- **Small Mobile:** `375px` — single-column stack, compact mobile nav drawer, portrait & CTAs stacked cleanly.
- **Large Mobile / Phablet:** `640px` — 2-column skill cards & stat cards where appropriate.
- **Tablet:** `768px` — 2-column hero/about/contact layouts, comfortable card padding.
- **Laptop:** `1024px` — full floating desktop pill navbar, pyramid/cluster skills layout, split project card.
- **Desktop:** `1440px` — spacious editorial margins, balanced watermark scale, max-width containment.

## 8. Accessibility
- Visible skip-to-content link.
- `:focus-visible` high-contrast ring (`3px solid #242323` with `#F8D75B` outer halo).
- Keyboard-trapped/Escape-closable modals (FINORA detail modal, certificate lightbox, CV modal).
- Semantic headings (`h1` once in Hero, sequential `h2` / `h3`).
- Clear form `<label>` associations and `aria-live` feedback regions.
