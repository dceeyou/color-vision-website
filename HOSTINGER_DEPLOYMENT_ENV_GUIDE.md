# Hostinger Web Apps Deployment — Environment Variable Guide

**Project:** Color Vision Website (`https://github.com/dceeyou/color-vision-website`)  
**Stack:** Next.js `16.5.0` (App Router) · React `19.2.8` · Node.js `>=22.0.0` · Headless WordPress (`WPGraphQL` + REST API)

This guide documents the complete source-code audit of every environment variable used across the Color Vision repository, how [.env.production](file:///Users/developer/.gemini/antigravity/scratch/color-vision-next/.env.production) is configured for Hostinger's temporary preview deployment, and what must be updated as you move to live WordPress (`https://cms.colorvision.lk`) and the final domain (`https://colorvision.lk`).

---

## 1. All Detected Environment Variables

Every variable below was verified directly in `src/` and `next.config.ts`:

| Variable Name | Visibility | Where Referenced | Purpose & Fallback in Code | Used Now? |
|---|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | **Public** (build-time) | `src/app/layout.tsx`, `src/app/robots.ts`, `src/app/sitemap.ts`, `src/lib/seo/schema.ts` | Canonical site base URL for `metadataBase`, `robots.txt` sitemap URL, `sitemap.xml` URLs, root OG images, and JSON-LD `@id` URLs. Defaults to `https://colorvision.lk`. | **Yes** |
| `NEXT_PUBLIC_WORDPRESS_URL` | **Public** (build-time) | `src/lib/wordpress/api.ts`, `next.config.ts` | Base WordPress CMS URL. Used to derive default GraphQL/REST endpoints and CSP `connect-src`. Defaults to `https://cms.colorvision.lk`. | **Yes** |
| `NEXT_PUBLIC_WORDPRESS_MOCK_MODE` | **Public** (build-time) | `src/lib/wordpress/api.ts`, `src/app/(main)/services/[slug]/page.tsx` | `"true"` short-circuits WordPress API requests (`fetchWP` / `fetchWPRest` return `null`) and enables built-in demo showcase projects & case studies. When `"false"` (or unset in `NODE_ENV=production`), `allowDemoFallback()` is `false`. | **Yes** |
| `WORDPRESS_GRAPHQL_URL` | **Private** (server-only) | `src/lib/wordpress/api.ts` | Full WPGraphQL endpoint URL. Checked **before** `WORDPRESS_API_URL`, otherwise defaults to `${NEXT_PUBLIC_WORDPRESS_URL}/graphql`. | **Yes** |
| `WORDPRESS_API_URL` | **Private** (server-only) | `src/lib/wordpress/api.ts` | **Duplicate / legacy alias** for `WORDPRESS_GRAPHQL_URL`. Only used as a fallback if `WORDPRESS_GRAPHQL_URL` is unset. You do **not** need both. | Legacy alias (omit) |
| `WORDPRESS_REST_URL` | **Private** (server-only) | `src/lib/wordpress/api.ts` | Base WordPress REST API URL (`colorvision/v1/settings`, `colorvision/v1/home-sections`). Defaults to `${NEXT_PUBLIC_WORDPRESS_URL}/wp-json`. | **Yes** |
| `WORDPRESS_AUTH_REFRESH_TOKEN` | **Private** (server-only) | `src/lib/wordpress/api.ts` | Optional `Authorization: Bearer <token>` header sent only when Draft Mode preview (`isDraft === true`) is active. | Optional (post-CMS) |
| `WORDPRESS_PREVIEW_SECRET` | **Private** (server-only) | `src/app/api/draft/route.ts` | Constant-time token checked via `crypto.timingSafeEqual` by `/api/draft`. Must match `COLOR_VISION_PREVIEW_SECRET` in WordPress `wp-config.php`. Returns `401` if unset. | Optional (post-CMS) |
| `REVALIDATION_SECRET` | **Private** (server-only) | `src/app/api/revalidate/route.ts` | Constant-time token checked via `crypto.timingSafeEqual` by `POST /api/revalidate`. Must match `COLOR_VISION_REVALIDATION_SECRET` in WordPress `wp-config.php`. Returns `401` if unset. | Optional (post-CMS) |
| `RESEND_API_KEY` | **Private** (server-only) | `src/app/api/contact/route.ts` | Bearer token for `https://api.resend.com/emails` in `POST /api/contact`. Checked before `CONTACT_WEBHOOK_URL`. | Optional (email) |
| `RESEND_FROM_EMAIL` | **Private** (server-only) | `src/app/api/contact/route.ts` | Sender address passed to Resend (`from`). Defaults to `"Color Vision Inquiries <onboarding@resend.dev>"`, though Resend requires a verified domain sender for production recipients. | Optional (email) |
| `CONTACT_NOTIFICATION_EMAIL` | **Private** (server-only) | `src/app/api/contact/route.ts` | Destination inbox (`to`) for Resend inquiry emails. Defaults to `info@colorvision.lk`. | Optional (email) |
| `CONTACT_WEBHOOK_URL` | **Private** (server-only) | `src/app/api/contact/route.ts` | JSON webhook endpoint used if `RESEND_API_KEY` is unset. If both `RESEND_API_KEY` and `CONTACT_WEBHOOK_URL` are unset, `/api/contact` returns HTTP `503` without faking success. | Optional (webhook) |
| `NEXT_PUBLIC_LAUNCH_DATE` | **Public** (client component) | `src/components/launch/LaunchCountdown.tsx` | Optional ISO-8601 date string for `/launch` countdown. Defaults to `2026-12-01T00:00:00+05:30`. | Optional (`/launch` only) |

### Variables Seen Elsewhere (Do Not Add to Hostinger Next.js Env)
- `COLOR_VISION_FRONTEND_URL` (present in `.env.local` and `wordpress/theme/color-vision-cms/functions.php`): Read **only by the WordPress PHP theme**, never by Next.js. Configure `define('COLOR_VISION_FRONTEND_URL', 'https://colorvision.lk');` in WordPress `wp-config.php` when setting up `cms.colorvision.lk`.
- `NODE_ENV`: Managed automatically by `next build` / `next start` (`"production"`). Do not hardcode it manually inside `.env.production`.

---

## 2. Required vs Optional Variables

### A. Initial Hostinger Temporary Frontend Preview (No Live WordPress Yet)
Only these variables are active in `.env.production`:
- **Required for temporary URL accuracy:** `NEXT_PUBLIC_SITE_URL` (`https://proven-lawngreen-eland-05.hostingersite.com`)
- **Required while WordPress is offline:** `NEXT_PUBLIC_WORDPRESS_MOCK_MODE` (`true`) — avoids 10-second fetch timeouts against an unconfigured `cms.colorvision.lk` and renders built-in showcase portfolio items & case studies cleanly.
- **Recommended / Explicitly pinned:** `NEXT_PUBLIC_WORDPRESS_URL`, `WORDPRESS_GRAPHQL_URL`, `WORDPRESS_REST_URL`, `CONTACT_NOTIFICATION_EMAIL`.

### B. Full Production (After WordPress CMS + Domain Cutover)
- **Required:** `NEXT_PUBLIC_SITE_URL=https://colorvision.lk`, `NEXT_PUBLIC_WORDPRESS_URL=https://cms.colorvision.lk`, `NEXT_PUBLIC_WORDPRESS_MOCK_MODE=false`.
- **Strongly Recommended for CMS workflow:** `WORDPRESS_PREVIEW_SECRET`, `REVALIDATION_SECRET`, and (if previewing unpublished drafts via authenticated GraphQL/REST) `WORDPRESS_AUTH_REFRESH_TOKEN`.
- **Required for functional contact form submission:** Either `RESEND_API_KEY` (+ verified `RESEND_FROM_EMAIL`) **or** `CONTACT_WEBHOOK_URL`.

---

## 3. Safe Example Values

See `.env.example` in the repository root for safe, secret-free template values. Never commit `.env.production` or `.env.local` (both are ignored by `.gitignore`).

---

## 4. Variables Requiring Real Credentials

Do **not** set dummy strings for these variables—keep them unset/blank until real values are created:

| Variable | How to Obtain Real Value |
|---|---|
| `WORDPRESS_PREVIEW_SECRET` | Run `openssl rand -hex 32` and use the exact same secret in WordPress `wp-config.php` (`COLOR_VISION_PREVIEW_SECRET`). |
| `REVALIDATION_SECRET` | Run `openssl rand -hex 32` (distinct from preview secret) and match `COLOR_VISION_REVALIDATION_SECRET` in WordPress `wp-config.php`. |
| `WORDPRESS_AUTH_REFRESH_TOKEN` | Generate a WordPress Application Password or WPGraphQL JWT token for draft preview authentication (optional if only previewing public/REST). |
| `RESEND_API_KEY` | Create an API key (`re_...`) in Resend (free tier: 3,000 emails/month, 100/day). |
| `RESEND_FROM_EMAIL` | Verify `colorvision.lk` DNS records in Resend, then set e.g. `"Color Vision Inquiries <inquiries@colorvision.lk>"`. |
| `CONTACT_WEBHOOK_URL` | Free Cloudflare Worker, Google Apps Script, or automation webhook URL if using webhook delivery instead of Resend. |

---

## 5. How to Import `.env.production` into Hostinger Web Apps

Hostinger's Node.js / Next.js Web App deployment provides an Environment Variables section during setup and under **Manage → Settings / Environment Variables**:

1. Open your Node.js Web App in **Hostinger hPanel**.
2. Confirm build settings match:
   - **Framework:** `Next.js`
   - **Node.js Version:** `22.x`
   - **Build Command:** `npm run build`
   - **Output Directory:** `.next`
3. Open **Environment Variables** in the Hostinger deployment panel.
4. Import `.env.production` (or copy only the uncommented `KEY=VALUE` lines from `.env.production`):
   - `NEXT_PUBLIC_SITE_URL=https://proven-lawngreen-eland-05.hostingersite.com`
   - `NEXT_PUBLIC_WORDPRESS_URL=https://cms.colorvision.lk`
   - `NEXT_PUBLIC_WORDPRESS_MOCK_MODE=true`
   - `WORDPRESS_GRAPHQL_URL=https://cms.colorvision.lk/graphql`
   - `WORDPRESS_REST_URL=https://cms.colorvision.lk/wp-json`
   - `CONTACT_NOTIFICATION_EMAIL=info@colorvision.lk`
5. Do **not** add empty lines for commented `# WORDPRESS_PREVIEW_SECRET=` / `# RESEND_API_KEY=` until you have real secrets to paste.
6. Save and deploy (`npm run build` followed by `npm start`).

> **CRITICAL NEXT.JS RULE:** Variables prefixed with `NEXT_PUBLIC_` (`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_WORDPRESS_URL`, `NEXT_PUBLIC_WORDPRESS_MOCK_MODE`) are **inlined into the JavaScript bundle during `npm run build`**. Changing them in Hostinger hPanel alone will not take effect until you run a **new build / redeploy**.
>
> **Local Build Note:** If you test `npm run build` on your local machine while `.env.local` exists, Next.js gives `.env.local` higher priority than `.env.production`. Hostinger does not have `.env.local` (it is excluded by `.gitignore`), so Hostinger builds strictly from `.env.production` and your Hostinger Environment Variables panel.

---

## 6. Changes Required When Moving to `colorvision.lk`

When DNS is ready and you cut over from `https://proven-lawngreen-eland-05.hostingersite.com` to `https://colorvision.lk`:

1. Update in Hostinger Environment Variables:
   ```env
   NEXT_PUBLIC_SITE_URL=https://colorvision.lk
   ```
2. Trigger a **full redeploy (`npm run build`)** so `metadataBase`, `robots.txt`, `sitemap.xml`, root Open Graph URLs, and Schema.org JSON-LD update to `https://colorvision.lk`.
3. **Search Engine Indexing Note:** While hosted on `proven-lawngreen-eland-05.hostingersite.com`, do not submit that temporary domain to Google Search Console. Also note that some per-page `openGraph.url` metadata objects in `src/app/(main)/**/page.tsx` explicitly reference `https://colorvision.lk/...`, while `<link rel="canonical">` and `sitemap.xml` follow `NEXT_PUBLIC_SITE_URL`.

---

## 7. Changes Required After WordPress CMS (`cms.colorvision.lk`) Installation

Once WordPress is installed, the custom `color-vision-cms` theme is activated, WPGraphQL is active, and real portfolio/CMS content is published:

1. Update Next.js Environment Variables in Hostinger:
   ```env
   NEXT_PUBLIC_WORDPRESS_URL=https://cms.colorvision.lk
   NEXT_PUBLIC_WORDPRESS_MOCK_MODE=false
   WORDPRESS_GRAPHQL_URL=https://cms.colorvision.lk/graphql
   WORDPRESS_REST_URL=https://cms.colorvision.lk/wp-json
   WORDPRESS_PREVIEW_SECRET=<32+ random hex chars>
   REVALIDATION_SECRET=<32+ random hex chars>
   # Optional for authenticated Draft Mode previews:
   WORDPRESS_AUTH_REFRESH_TOKEN=<your-wp-token>
   ```
2. Configure matching constants in WordPress `wp-config.php`:
   ```php
   define('COLOR_VISION_FRONTEND_URL', 'https://colorvision.lk');
   define('COLOR_VISION_PREVIEW_SECRET', '<exact match to WORDPRESS_PREVIEW_SECRET>');
   define('COLOR_VISION_REVALIDATION_SECRET', '<exact match to REVALIDATION_SECRET>');
   ```
3. **Trigger a fresh build & redeploy on Hostinger** (`npm run build`). Because `NEXT_PUBLIC_WORDPRESS_MOCK_MODE=false` disables `allowDemoFallback()`, the production site will strictly pull published portfolio/case-study projects from WordPress rather than reverting to demo projects if the CMS is temporarily empty or unreachable.

---

## 8. Contact Form Email Configuration Requirements

From inspection of `src/app/api/contact/route.ts` and `src/components/contact/ContactForm.tsx`:

- **Priority Order:**
  1. If `RESEND_API_KEY` is set → calls `https://api.resend.com/emails` directly via `fetch` (no paid SDK package needed).
  2. Else if `CONTACT_WEBHOOK_URL` is set → POSTs the inquiry JSON payload to the configured webhook.
  3. Else (both unset) → returns HTTP `503` (`configured: false`) and the frontend displays an honest fallback notice instructing the user to email `info@colorvision.lk` directly. **Success is never faked.**
- **Existing Protections:** Server-side field validation, newline stripping on email subject/header fields, hidden `_hp` honeypot field, and an in-memory per-IP rate limiter (`10` requests per `10` minutes, bounded at `2,000` IP entries).
- **What Remains to Configure Email:**
  - Verify `colorvision.lk` in Resend (add SPF/DKIM TXT/MX records in Cloudflare) and set `RESEND_API_KEY`, `RESEND_FROM_EMAIL="Color Vision Inquiries <inquiries@colorvision.lk>"`, and `CONTACT_NOTIFICATION_EMAIL=info@colorvision.lk` — **or** configure a free `CONTACT_WEBHOOK_URL` (e.g., Google Apps Script or Cloudflare Worker).

---

## 9. Security Recommendations

1. **Never expose server secrets with `NEXT_PUBLIC_`:** Keep `RESEND_API_KEY`, `WORDPRESS_PREVIEW_SECRET`, `REVALIDATION_SECRET`, `WORDPRESS_AUTH_REFRESH_TOKEN`, and `CONTACT_WEBHOOK_URL` strictly server-side without the `NEXT_PUBLIC_` prefix. Client component scanning confirmed zero private env vars exist in any `"use client"` file.
2. **Never commit `.env.production` or `.env.local`:** Confirmed both are excluded by `.gitignore` (`.env*` with exception `!.env.example`).
3. **Preview & Revalidation Safety:** Keep `WORDPRESS_PREVIEW_SECRET` and `REVALIDATION_SECRET` unset in `.env.production` until WordPress is deployed with matching cryptographic secrets (`>=32` chars). When unset, `/api/draft` and `/api/revalidate` reject all requests with `401`.
4. **Always disable mock mode post-CMS launch:** Never leave `NEXT_PUBLIC_WORDPRESS_MOCK_MODE=true` in live customer-facing production after WordPress is active—only use `true` during this temporary pre-CMS Hostinger preview.
5. **CSP & WordPress Origin:** `next.config.ts` resolves `connect-src` from `NEXT_PUBLIC_WORDPRESS_URL` (`https://cms.colorvision.lk`), excludes `http://colorvision.local` in production (`NODE_ENV=production`), and allows images from `cms.colorvision.lk`, `colorvision.lk`, and `*.colorvision.lk`.
