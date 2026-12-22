---
name: database-design
description: Design and maintain Supabase PostgreSQL migrations, constraints, indexes, triggers, seed data, and Row Level Security (RLS) policies for the ZACKY portfolio.
---

# Database Design Skill — ZACKY Portfolio

## When to Use
Use this skill when modifying `supabase/migrations/`, `supabase/seed.sql`, or updating `DATABASE.md`.

## Principles
1. **RLS Always On:** Enable Row Level Security on every table in `public`.
2. **Least Privilege:**
   - Public users may only `SELECT` published `projects` and `portfolio_content`.
   - `contact_messages` are never readable or writable by anonymous clients directly (inserts flow through validated `/api/contact` using service role; reads/updates/deletes require `public.is_admin()`).
   - `admin_users` stores only `auth.users` foreign keys and metadata — never plaintext passwords.
3. **Constraints & Hygiene:** Enforce length checks, slug format regex, status enum checks, HTTP/relative URL checks, and `updated_at` triggers.
4. **Indexes:** Index query paths used by the public site (`is_published, sort_order`) and admin dashboard (`status, created_at DESC`).
5. **Idempotent Migrations & Seeds:** Write SQL so `seed.sql` uses `ON CONFLICT ... DO UPDATE` / `DO NOTHING` cleanly and never seeds fabricated projects or personal data.
