# Backend, Database & Email Setup Guide

This guide covers configuring **Supabase (PostgreSQL, Auth & Storage)**, transactional email notifications, and the protected `/admin` CMS so contact submissions persist reliably and trigger alerts to `soniyuvi0987@gmail.com` after deployment (e.g., on Vercel).

## 1. Supabase PostgreSQL, Migrations & Seed
1. Create a Supabase project and copy your project URL, publishable/anon key, and `service_role` secret from **Project Settings → API** into `.env`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL="https://your-project-ref.supabase.co"
   NEXT_PUBLIC_SUPABASE_ANON_KEY="your-supabase-anon-key"
   SUPABASE_SERVICE_ROLE_KEY="your-supabase-service-role-key"
   ```
2. Apply migrations in order (`supabase/migrations/0001_initial_schema.sql` through `0006_grant_data_api_privileges.sql`) via Supabase CLI (`supabase db push`) or the Supabase SQL Editor, then run `supabase/seed.sql`.
3. *(Optional Prisma fallback)* Set `DATABASE_URL` and run:
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```

## 2. Admin Authentication (`/admin/login` & `/admin`)
1. In Supabase **Authentication → Users**, create your admin user (`soniyuvi0987@gmail.com`) and ensure **Auto Confirm User** is checked.
2. Disable public sign-ups under **Authentication → Sign In / Providers** so visitors cannot register admin accounts.
3. Configure `ADMIN_EMAILS="soniyuvi0987@gmail.com"` (and optional `ADMIN_API_KEY`) in `.env` and Vercel.

## 3. Receive Contact Form Emails (Choose Option A or Option B)

### Option A: Resend (Recommended for Vercel)
1. Create a free account at [Resend](https://resend.com) and generate an API key.
2. Add these environment variables:
   ```env
   RESEND_API_KEY="re_your_real_api_key"
   CONTACT_RECEIVER_EMAIL="soniyuvi0987@gmail.com"
   EMAIL_FROM="Yuvraj Portfolio <onboarding@resend.dev>"
   ```
   *(If you verify a custom domain in Resend, update `EMAIL_FROM` to `Yuvraj Portfolio <contact@yourdomain.com>`.)*

### Option B: Gmail SMTP via Nodemailer
1. Enable 2-Step Verification on your Google Account (`soniyuvi0987@gmail.com`).
2. Create a 16-character **App Password** under Google Account → Security → App Passwords.
3. Add these environment variables:
   ```env
   CONTACT_RECEIVER_EMAIL="soniyuvi0987@gmail.com"
   EMAIL_HOST="smtp.gmail.com"
   EMAIL_PORT=465
   EMAIL_USER="soniyuvi0987@gmail.com"
   EMAIL_PASS="your-16-char-app-password"
   ```

## 4. Production SEO & Health Diagnostics
1. Set your live production URL for canonical tags, Open Graph metadata, and `sitemap.xml`:
   ```env
   NEXT_PUBLIC_SITE_URL="https://your-live-domain.vercel.app"
   ```
2. Visit `/api/health` to verify Supabase, PostgreSQL, Auth, and Email readiness, or sign in at `/admin/login` to manage portfolio sections, media storage buckets, and inbox messages.
