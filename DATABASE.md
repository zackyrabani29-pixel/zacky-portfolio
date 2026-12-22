# DATABASE.md — PostgreSQL & Supabase Schema Design

## 1. Overview
The database runs on **Supabase PostgreSQL** with **Row Level Security (RLS)** enabled on every table.
Migrations live in `supabase/migrations/0001_initial_schema.sql` and initial approved seed data lives in `supabase/seed.sql`.

## 2. Entity Relationship Summary
```text
auth.users (Supabase Auth)
   │
   └── 1:1 ── public.admin_users (user_id FK -> auth.users.id)

public.projects            (public read for published; admin write)
public.portfolio_content   (public read; admin write)
public.contact_messages    (public insert via backend API; admin read/update/delete)
```

## 3. Tables

### `public.admin_users`
Maps authorized Supabase Auth users to admin privileges (no passwords stored here).
- `user_id` `uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE`
- `email` `text NOT NULL UNIQUE`
- `display_name` `text NOT NULL DEFAULT 'Admin'`
- `is_active` `boolean NOT NULL DEFAULT true`
- `created_at` `timestamptz NOT NULL DEFAULT now()`

### `public.projects`
Stores portfolio projects (seeded strictly with **FINORA**).
- `id` `uuid PRIMARY KEY DEFAULT gen_random_uuid()`
- `slug` `text NOT NULL UNIQUE` (lowercase alphanumeric + hyphens constraint)
- `title` `text NOT NULL`
- `subtitle_en` `text`
- `subtitle_id` `text`
- `description_en` `text NOT NULL`
- `description_id` `text NOT NULL`
- `problem_en` `text`
- `problem_id` `text`
- `features_en` `jsonb NOT NULL DEFAULT '[]'::jsonb`
- `features_id` `jsonb NOT NULL DEFAULT '[]'::jsonb`
- `tech_stack` `jsonb NOT NULL DEFAULT '[]'::jsonb`
- `screenshots` `jsonb NOT NULL DEFAULT '[]'::jsonb`
- `github_url` `text` (validated `http/https` prefix check)
- `live_demo_url` `text` (nullable configurable placeholder)
- `is_featured` `boolean NOT NULL DEFAULT false`
- `is_published` `boolean NOT NULL DEFAULT true`
- `sort_order` `integer NOT NULL DEFAULT 0`
- `created_at` `timestamptz NOT NULL DEFAULT now()`
- `updated_at` `timestamptz NOT NULL DEFAULT now()`

### `public.contact_messages`
Stores inquiries submitted via the public Contact form.
- `id` `uuid PRIMARY KEY DEFAULT gen_random_uuid()`
- `name` `text NOT NULL` (`char_length` 2..120)
- `email` `text NOT NULL` (`char_length` 5..180, basic email check)
- `subject` `text NOT NULL` (`char_length` 2..160)
- `message` `text NOT NULL` (`char_length` 10..4000)
- `status` `text NOT NULL DEFAULT 'unread'` (`CHECK status IN ('unread', 'read', 'replied', 'archived')`)
- `language` `text NOT NULL DEFAULT 'en'` (`CHECK language IN ('en', 'id')`)
- `email_sent` `boolean NOT NULL DEFAULT false`
- `ip_hash` `text` (SHA-256 salted hash only, never raw IP storage for privacy)
- `created_at` `timestamptz NOT NULL DEFAULT now()`
- `updated_at` `timestamptz NOT NULL DEFAULT now()`

### `public.portfolio_content`
Stores editable bilingual key-value content blocks (tagline, hero intro, about text, live demo placeholders).
- `key` `text PRIMARY KEY` (lowercase snake/dot format check)
- `section` `text NOT NULL`
- `value_en` `text NOT NULL`
- `value_id` `text NOT NULL`
- `updated_by` `uuid REFERENCES auth.users(id) ON DELETE SET NULL`
- `updated_at` `timestamptz NOT NULL DEFAULT now()`

## 4. Helper Function & Triggers
- `public.is_admin()`: `SECURITY DEFINER` SQL helper checking `EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid() AND is_active = true)`.
- `public.set_updated_at()`: Trigger function automatically updating `updated_at` on `UPDATE` for `projects`, `contact_messages`, and `portfolio_content`.

## 5. Indexes
- `idx_projects_published_sort`: `(is_published, sort_order ASC, created_at DESC)`
- `idx_messages_status_created`: `(status, created_at DESC)`
- `idx_messages_created`: `(created_at DESC)`
- `idx_portfolio_content_section`: `(section)`

## 6. Row Level Security (RLS) Policies
| Table | Operation | Policy |
|---|---|---|
| `admin_users` | `SELECT` | Authenticated user reading own row OR `public.is_admin()` |
| `admin_users` | `INSERT/UPDATE/DELETE` | Service role only (no client mutations) |
| `projects` | `SELECT` | Public if `is_published = true`, or `public.is_admin()` |
| `projects` | `INSERT/UPDATE/DELETE` | `public.is_admin()` only |
| `portfolio_content` | `SELECT` | Public read allowed |
| `portfolio_content` | `INSERT/UPDATE/DELETE` | `public.is_admin()` only |
| `contact_messages` | `INSERT` | Service role (via `/api/contact`) — direct anon inserts disabled by default to enforce rate limiting & validation |
| `contact_messages` | `SELECT/UPDATE/DELETE` | `public.is_admin()` only |

## 7. Initial Admin Provisioning
1. Run `supabase/migrations/0001_initial_schema.sql` in the Supabase SQL Editor.
2. Run `supabase/seed.sql` to populate FINORA and default bilingual content.
3. In **Supabase Dashboard → Authentication → Users**, create your admin user with a strong unique password.
4. Copy the created user's UUID and insert it into `public.admin_users`:
   ```sql
   INSERT INTO public.admin_users (user_id, email, display_name, is_active)
   VALUES ('<AUTH_USER_UUID>', '<YOUR_ADMIN_EMAIL>', 'Ahmad Zacky Rabani', true);
   ```
5. Never commit passwords, tokens, or real admin emails to source control.
