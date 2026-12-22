---
name: frontend-design
description: Build and refine ZACKY's playful-editorial, modern-futuristic React UI with strict color tokens, neo-editorial borders, offset shadows, bilingual support, and zero fabricated content.
---

# Frontend Design Skill — ZACKY Portfolio

## When to Use
Use this skill when building, editing, or styling any portfolio section, shared component, modal, intro sequence, or admin interface in `src/`.

## Design System Rules
1. **Color Palette:** Only use tokens defined in `src/styles/tokens.css`:
   - Warm Cream `#FFF9EF` (primary canvas)
   - Soft Pink `#F5A6BD`
   - Butter Yellow `#F8D75B`
   - Sky Blue `#91C9E8`
   - Mint Green `#A9D8BB`
   - Dark Ink `#242323` (borders, offset shadows, primary ink, contrasting dark section band)
   - White `#FFFFFF`
2. **Signature Card Grammar:** Rounded corners (`18px–28px`), crisp `2.5px solid #242323` borders, and solid offset shadows (`5px 5px 0 #242323`). Never use muddy blurred generic drop shadows.
3. **Typography:** Pair `Space Grotesk` (display headings), `Fraunces` (editorial italic accents), `Plus Jakarta Sans` (body prose), and `JetBrains Mono` (tags, labels, indexes).
4. **Originality:** Draw structural energy from the reference storyboard (`enjuen.vercel.app`) — floating pill navigation, hollow watermark headings, contrasting projects band, tactile skill badges — without copying any personal identity, assets, or layout verbatim.
5. **Bilingual Parity:** Always pull UI strings from `src/data/content.js` via `useLanguage()`. Never duplicate components for `id` and `en`.
6. **Motion Restraint:** Use CSS animations and IntersectionObserver reveals thoughtfully. Always honor `@media (prefers-reduced-motion: reduce)`.
7. **Content Truthfulness:** Never invent projects, dates, achievements, skills, or proficiency levels.
