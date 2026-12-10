# Backend & Database Architecture Report — Yuvraj Soni Portfolio

## 1. Existing Project Analysis & Architecture Report

### Current Stack & Frontend Inventory
- **Framework**: Next.js `16.2.10` (App Router, Turbopack), React `19.2.4`, TypeScript (`strict: true`), Tailwind CSS v4.
- **Static vs. Dynamic Audit**:
  - Public sections (`Hero`, `About`, `Education`, `Skills`, `Projects`, `Achievements`, `Experience`, `Certificates`, `Blog`, `Contact`) previously relied solely on static TypeScript modules (`data/index.ts`, `constants/index.ts`, `data/articles.ts`).
  - Dynamic backend capabilities implemented in this architecture:
    - **Supabase PostgreSQL + SQL Migrations** (`supabase/migrations/`) as the primary relational store, with **Prisma** (`prisma/schema.prisma`) kept aligned and **verified static fallbacks** when database credentials are not yet configured locally.
    - **Supabase Auth + Whitelist Authorization** (`ADMIN_EMAILS`) protecting `/admin` and all `/api/admin/*` routes, with optional `ADMIN_API_KEY` header support.
    - **Supabase Storage** managing `project-images`, `certificates`, `profile-assets`, and `resume` buckets with strict MIME/size/filename validation.
    - **Resend + SMTP Email Delivery** decoupling PostgreSQL message persistence from email dispatch so messages are never lost if an email provider fails.

---

## 2. Normalized PostgreSQL Schema (Mermaid ER Diagram)

Defined in version-controlled SQL migrations:
- [0001_initial_schema.sql](supabase/migrations/0001_initial_schema.sql) — tables, foreign keys, `CHECK` constraints, `updated_at` triggers, and B-tree indexes.
- [0002_rls_and_storage.sql](supabase/migrations/0002_rls_and_storage.sql) — Row Level Security (RLS), `is_admin()` helper, and Storage bucket policies.
- [0003_security_and_performance_hardening.sql](supabase/migrations/0003_security_and_performance_hardening.sql) — locked `search_path` functions, `private.is_admin()`, and consolidated RLS policies.
- [0004_contact_public_insert.sql](supabase/migrations/0004_contact_public_insert.sql) & [0005_contact_insert_policy_dedup.sql](supabase/migrations/0005_contact_insert_policy_dedup.sql) — validated public contact form `INSERT` policy.
- [0006_grant_data_api_privileges.sql](supabase/migrations/0006_grant_data_api_privileges.sql) — Data API `GRANT` privileges for `anon`, `authenticated`, and `service_role`.
- [seed.sql](supabase/seed.sql) — idempotent verified portfolio seed data.

```mermaid
erDiagram
  PROFILES {
    uuid id PK
    boolean is_primary UK
    text full_name
    text professional_title
    text email
    text resume_url
    text availability_status
  }

  PROJECTS {
    uuid id PK
    text title
    text slug UK
    text category
    text thumbnail_url
    boolean featured
    boolean published
    int display_order
  }

  TECHNOLOGIES {
    uuid id PK
    text name UK
    text category
  }

  PROJECT_TECHNOLOGIES {
    uuid project_id FK
    uuid technology_id FK
  }

  PROJECT_IMAGES {
    uuid id PK
    uuid project_id FK
    text image_url
    int display_order
  }

  SKILLS {
    uuid id PK
    text name UK
    text category
    boolean is_visible
    int display_order
  }

  EDUCATION {
    uuid id PK
    text institution
    text degree
    int start_year
    int end_year
  }

  EXPERIENCE {
    uuid id PK
    text organization
    text role
    date start_date
    date end_date
    boolean currently_working
  }

  ACHIEVEMENTS {
    uuid id PK
    text title
    text organization
    text tenure
    boolean is_featured
    boolean published
  }

  CERTIFICATES {
    uuid id PK
    text title
    text issuing_organization
    text issue_date
  }

  CONTACT_MESSAGES {
    uuid id PK
    text sender_name
    text sender_email
    text subject
    text message
    text status
    boolean email_sent
    timestamptz created_at
  }

  SITE_SETTINGS {
    uuid id PK
    text setting_key UK
    jsonb setting_value
  }

  PROJECTS ||--o{ PROJECT_TECHNOLOGIES : has
  TECHNOLOGIES ||--o{ PROJECT_TECHNOLOGIES : used_in
  PROJECTS ||--o{ PROJECT_IMAGES : displays
```

---

## 3. API Reference

### Public Endpoints (Read-Only or Rate-Limited Public Submission)
| Method | Route | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/profile` | Public portfolio profile |
| `GET` | `/api/projects` | Published projects (`?featured=true` supported) |
| `GET` | `/api/projects/[slug]` | Individual published project by slug |
| `GET` | `/api/skills` | Visible technical skills |
| `GET` | `/api/education` | Education timeline records |
| `GET` | `/api/experience` | Experience records |
| `GET` | `/api/achievements` | Published achievements & FSR leadership |
| `GET` | `/api/certificates` | Certification records |
| `GET` | `/api/blog` | Published technical articles |
| `GET` | `/api/leetcode` | Live LeetCode stats (`@xDRi7ZBOEQ`) with snapshot fallback |
| `POST` | `/api/contact` | Validated, rate-limited contact submission (DB + Resend/SMTP) |
| `POST` | `/api/analytics` | Page view counter |
| `GET` | `/api/health` | Supabase, PostgreSQL, Auth, and Email readiness check |

### Protected Admin Endpoints (Server-Side `requireAdmin()` Enforced)
All `/api/admin/*` routes verify either a valid **Supabase Auth** session matching `ADMIN_EMAILS` or a timing-safe `ADMIN_API_KEY` header:
- `GET/DELETE /api/admin/session` — Verify admin session / sign out
- `GET /api/admin/overview` — Record counts & top analytics
- `GET/PATCH /api/admin/profile` — Update primary profile
- `GET/POST /api/admin/projects` & `PATCH/DELETE /api/admin/projects/[id]` — Full project + technology junction CRUD
- `GET/POST /api/admin/skills` & `PATCH/DELETE /api/admin/skills/[id]` — Skills CRUD
- `GET/POST /api/admin/education` & `PATCH/DELETE /api/admin/education/[id]` — Education CRUD
- `GET/POST /api/admin/experience` & `PATCH/DELETE /api/admin/experience/[id]` — Experience CRUD
- `GET/POST /api/admin/achievements` & `PATCH/DELETE /api/admin/achievements/[id]` — Achievements CRUD
- `GET/POST /api/admin/certificates` & `PATCH/DELETE /api/admin/certificates/[id]` — Certificates CRUD
- `GET /api/admin/messages` & `PATCH/DELETE /api/admin/messages/[id]` — Contact inbox status & cleanup
- `GET/PUT /api/admin/settings` — Editable `site_settings` JSONB configuration
- `GET/POST/DELETE /api/admin/storage` — Supabase Storage upload/replace/delete (`project-images`, `certificates`, `profile-assets`, `resume`)

---

## 4. Security Implementation
- **Row Level Security (RLS)**: Enabled on every table in `0002_rls_and_storage.sql`. Anonymous visitors can only `SELECT` published/visible public records. `contact_messages` and `page_analytics` have zero public read/update/delete policies.
- **No Client Service-Role Exposure**: `SUPABASE_SERVICE_ROLE_KEY` is guarded in `lib/supabase/server.ts` with a runtime `typeof window !== "undefined"` check and never bundled into client components.
- **Server-Side Admin Authorization**: Every `/api/admin/*` handler checks `requireAdmin()` before executing any database or storage mutation. Public registration is disabled; `/admin/login` authenticates existing Supabase users against `ADMIN_EMAILS`.
- **Contact Form Hardening**: Zod schema validation, hidden honeypot trap (`website`), sliding-window IP rate limiter (5 requests / 10 min), HTML entity escaping in email templates, and independent DB vs. email execution.
- **Security Headers**: `proxy.ts` refreshes Supabase session cookies and attaches `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.

---

## 5. Database Management, Backup & Recovery
1. **Versioned Migrations**: Apply `supabase/migrations/0001_initial_schema.sql` through `0006_grant_data_api_privileges.sql` via Supabase CLI (`supabase db push`) or Supabase Dashboard SQL Editor.
2. **Seeding**: Run `supabase/seed.sql` (idempotent `ON CONFLICT` upserts) to populate all verified portfolio data.
3. **Backups & Recovery**:
   - Enable Supabase **Automated Daily Backups** (and Point-in-Time Recovery on Pro plans).
   - Take manual logical dumps before major migrations: `pg_dump "$DATABASE_URL" --schema=public --no-owner -Fc -f backup.dump`.
   - Restore with: `pg_restore --clean --if-exists --no-owner -d "$DATABASE_URL" backup.dump`.

---

## 6. Deployment Checklist (Vercel + Supabase)
1. Create a Supabase project and run migrations `0001`–`0006` plus `supabase/seed.sql`.
2. In Supabase **Authentication → Users**, create your admin user (`soniyuvi0987@gmail.com`) and disable public Sign-Ups in **Authentication → Providers → Email**.
3. Configure **Resend** (`RESEND_API_KEY`) or Gmail SMTP (`EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`) for `CONTACT_RECEIVER_EMAIL="soniyuvi0987@gmail.com"`.
4. Add all variables from `.env.example` to Vercel Project Settings → Environment Variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_EMAILS`, `ADMIN_API_KEY`, `RESEND_API_KEY`, `CONTACT_RECEIVER_EMAIL`, `NEXT_PUBLIC_SITE_URL`).
5. Deploy to Vercel and verify `/api/health`, `/admin/login`, `/admin`, and a test submission on `/#contact`.
