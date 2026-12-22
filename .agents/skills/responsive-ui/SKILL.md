---
name: responsive-ui
description: Ensure zero horizontal overflow, clean responsive grids, legible fluid typography, and accessible touch targets across 375px, 768px, 1024px, and 1440px viewports.
---

# Responsive UI Skill — ZACKY Portfolio

## When to Use
Use this skill whenever laying out sections, navigation bars, cards, modals, galleries, forms, or tables in the ZACKY portfolio.

## Breakpoints to Verify
- **375px (Small Mobile):** Single-column flow, mobile hamburger drawer, full-width CTAs, stacked portrait frame, compact paddings.
- **768px (Tablet):** Balanced 2-column grids where content fits comfortably, readable card widths.
- **1024px (Laptop):** Full floating pill navigation bar, side-by-side hero & about compositions, split project showcase.
- **1440px (Desktop):** Centered max-width container (`1180px`) with generous breathing room and controlled watermark scale.

## Checklist
1. Root `html, body` use `overflow-x: clip` (without hiding sticky elements).
2. All images use `max-width: 100%; height: auto;` and explicit `aspect-ratio` / `object-fit` to prevent layout shift.
3. All fluid headings use `clamp(...)` so words never overflow at `375px`.
4. Touch targets (buttons, nav links, pills, close icons) are at least `44px × 44px` on touch screens.
5. Modals and lightboxes scroll internally (`max-height: 90vh; overflow-y: auto`) on short screens.
6. Admin tables scroll horizontally inside an `overflow-x: auto` wrapper so the page itself never overflows.
