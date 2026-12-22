---
name: backend-development
description: Build secure Vercel Serverless REST API endpoints in api/ with strict input validation, sanitization, rate limiting, Supabase Auth JWT verification, and Resend email notifications.
---

# Backend Development Skill — ZACKY Portfolio

## When to Use
Use this skill when creating or updating serverless functions under `api/` or shared server helpers under `api/_lib/`.

## Rules
1. **Never leak secrets:** Read `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `CONTACT_TO_EMAIL`, `ADMIN_EMAILS`, and `IP_HASH_SALT` from `process.env` only on the server.
2. **Validate & sanitize everything:** Enforce field types, trimmed lengths, email format, URL protocol allowlists (`https://` / `http://` / relative `/`), and strict enum checks for message status and language.
3. **Abuse protection:** Check honeypot field (`website`) silently on `POST /api/contact`, apply per-IP rate limiting, and store only salted SHA-256 hashes of IPs.
4. **Auth on every admin route:** Call `requireAdmin(req, res)` before executing any admin mutation or private read (`messages`, project writes, content writes). Verify both the Supabase JWT and `public.admin_users` membership (or `ADMIN_EMAILS` allowlist).
5. **Email safety:** Escape HTML entities in all user-supplied fields before interpolating into Resend HTML email templates.
6. **Honest status responses:** When Supabase or Resend env vars are missing, return clear `503` JSON payloads with a `code` (e.g. `SUPABASE_NOT_CONFIGURED`) without throwing unhandled stack traces.
7. **Automated tests:** Cover validation, sanitization, HTML escaping, rate limiting, and HTTP guards with Node's built-in test runner (`npm test`).
