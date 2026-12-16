# Color Vision — Hostinger Production Migration & Cloudflare Guide

Architecture:
- **Next.js Frontend (`https://colorvision.lk`):** Hostinger Node.js Web App (`22.x`, server mode)
- **Headless WordPress (`https://cms.colorvision.lk`):** Hostinger WordPress / PHP hosting
- **DNS & Proxy (`Cloudflare`):** Authoritative DNS + HTTPS edge routing

---

## 1. Hostinger Next.js Deployment Configuration

Hostinger's Node.js Web App deployer runs full Next.js SSR, App Router API routes (`/api/*`), ISR revalidation, dynamic routes (`/work/[slug]`, `/services/[slug]`), and `next/image` optimization directly from `.next`.

Use these exact settings in Hostinger hPanel:

| Setting | Value |
|---|---|
| **Framework** | Next.js (`server` mode — do **not** set `output: 'export'`) |
| **Node.js Version** | `22.x` (`package.json` enforces `"engines": { "node": ">=22.0.0" }`) |
| **Root Directory** | `./` |
| **Package Manager** | `npm` |
| **Build Command** | `npm run build` |
| **Start Command** | `npm start` (`next start`) |
| **Output Directory** | `.next` |

---

## 2. Hostinger Environment Variables (`colorvision.lk`)

Configure these inside Hostinger hPanel's Node.js Web App Environment Variables panel (**never commit real values to Git**):

### Public Variables (`NEXT_PUBLIC_*`)
| Variable | Production Value |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://colorvision.lk` |
| `NEXT_PUBLIC_WORDPRESS_URL` | `https://cms.colorvision.lk` |
| `NEXT_PUBLIC_WORDPRESS_MOCK_MODE` | `false` |

### Server-Side Variables (Never prefixed with `NEXT_PUBLIC_`)
| Variable | Production Value / Source |
|---|---|
| `WORDPRESS_GRAPHQL_URL` | `https://cms.colorvision.lk/graphql` |
| `WORDPRESS_API_URL` | `https://cms.colorvision.lk/graphql` |
| `WORDPRESS_REST_URL` | `https://cms.colorvision.lk/wp-json` |
| `WORDPRESS_PREVIEW_SECRET` | Random 32+ char secret matching WordPress `wp-config.php` |
| `REVALIDATION_SECRET` | Random 32+ char secret matching WordPress `wp-config.php` |
| `WORDPRESS_AUTH_REFRESH_TOKEN` | WordPress Application Password / JWT Bearer token (for Draft Mode previews) |
| `RESEND_API_KEY` | Resend API key for contact form delivery (leave blank only if using `CONTACT_WEBHOOK_URL`) |
| `RESEND_FROM_EMAIL` | Verified sender address, e.g. `Color Vision Inquiries <inquiries@colorvision.lk>` |
| `CONTACT_NOTIFICATION_EMAIL` | `info@colorvision.lk` |
| `CONTACT_WEBHOOK_URL` | Optional webhook URL for inquiry forwarding |

---

## 3. WordPress Headless CMS Configuration (`cms.colorvision.lk`)

1. Upload `wordpress/theme/color-vision-cms` into `wp-content/themes/color-vision-cms` and activate it.
2. Install & activate the free required plugins: **Advanced Custom Fields (Free)**, **WPGraphQL**, and **WPGraphQL for ACF**.
3. Set Permalinks to **Post name** (`/%postname%/`).
4. Add these production constants to `wp-config.php`:

```php
define('WP_ENVIRONMENT_TYPE', 'production');
define('COLOR_VISION_FRONTEND_URL', 'https://colorvision.lk');
define('COLOR_VISION_PREVIEW_SECRET', 'MATCH_WORDPRESS_PREVIEW_SECRET_FROM_HOSTINGER');
define('COLOR_VISION_REVALIDATION_SECRET', 'MATCH_REVALIDATION_SECRET_FROM_HOSTINGER');
```

---

## 4. Cloudflare DNS & SSL Configuration (Manual Cutover Checklist)

Do **not** change nameservers until both Hostinger apps are built and verified. Once Hostinger displays your target IP addresses / hostnames in hPanel:

| Record Type | Name | Target | Proxy Status | Notes |
|---|---|---|---|---|
| `A` (or Hostinger `CNAME` flattening) | `@` (`colorvision.lk`) | `<Hostinger Next.js IP / target>` | Proxied (Orange Cloud) | Serves Next.js frontend |
| `CNAME` (or `A`) | `www` | `colorvision.lk` (or `<Hostinger target>`) | Proxied (Orange Cloud) | Canonical redirect or alias |
| `A` | `cms` | `<Hostinger WordPress IP>` | DNS Only (Grey) during SSL issue, then Proxied optional | Keeps `/wp-admin`, `/graphql`, and webhooks responsive |

### SSL / TLS Mode (Prevents Redirect Loops)
- Set Cloudflare **SSL/TLS encryption mode** to **`Full (strict)`** once Hostinger has active SSL certificates installed on `colorvision.lk`, `www.colorvision.lk`, and `cms.colorvision.lk`.
- Never use `Flexible` SSL mode when Hostinger enforces HTTPS (causes `ERR_TOO_MANY_REDIRECTS`).
- In Cloudflare cache rules, **bypass cache** for `cms.colorvision.lk/*` (`wp-admin`, `graphql`, `wp-json`) and Next.js `/api/*` endpoints.
