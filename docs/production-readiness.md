# COLOR VISION — PRODUCTION READINESS & DEPLOYMENT RUNBOOK

This runbook outlines the steps for deploying both the Next.js frontend and the Headless WordPress CMS into production with **$0 software expenditure**.

---

## 1. ARCHITECTURAL OVERVIEW

* **Frontend:** Next.js (App Router, React 19, TypeScript, Tailwind CSS, GSAP).
* **Backend CMS:** Headless WordPress (WordPress Core 6.x + Native PHP Theme).
* **Data Transport:** WPGraphQL (primary) + WordPress REST API (fallback & site settings).
* **Dynamic Content Engine:** 12 Native Gutenberg Blocks (`parse_blocks()` normalized to `CaseStudyBlock[]`) replacing paid ACF Pro Flexible Content.
* **Global Options:** WordPress Core Settings API replacing paid ACF Pro Options Pages.
* **Cache Strategy:** Incremental Static Regeneration (ISR with 60-second revalidation tags) + on-demand cache purges dispatched from native `save_post` hooks to `/api/revalidate`.
* **Draft Previews:** Headless Draft Mode via Next.js `/api/draft` and `/api/disable-draft`.

---

## 2. PRODUCTION WORDPRESS DEPLOYMENT CHECKLIST

When moving WordPress from LocalWP to your live production hosting (e.g., Hostinger, Hetzner, DigitalOcean, or standard shared hosting):

### 2.1 Subdomain & SSL Setup
* Recommended CMS domain: `cms.colorvision.lk`
* Enable free Let's Encrypt SSL certificate.
* Configure standard WordPress permalinks to **"Post name"** (`/%postname%/`).

### 2.2 Upload Theme & Activate Free Plugins
1. Upload `wordpress/theme/color-vision-cms` to `wp-content/themes/`.
2. Activate the theme under **Appearance → Themes**.
3. Install and activate the 3 free, open-source plugins:
   * **Advanced Custom Fields (Free)** (v6.x)
   * **WPGraphQL** (v1.x / v2.x)
   * **WPGraphQL for ACF** (v0.6+)
4. All 7 ACF field groups will automatically register and synchronize via the version-controlled `acf-json/` directory.

### 2.3 Import Production Content
* Use **Tools → Import → WordPress** and upload `wordpress/seeds/color-vision-content.xml`.
* Or run `wp eval-file wordpress/seeds/seed.php` via SSH / WP-CLI.

### 2.4 Configure Production Constants in `wp-config.php`
Add the following to your production WordPress `wp-config.php`:

```php
// Color Vision Headless Production Constants
define('COLOR_VISION_FRONTEND_URL', 'https://colorvision.lk');
define('COLOR_VISION_REVALIDATION_SECRET', 'YOUR_LONG_SECURE_REVALIDATION_SECRET');
define('COLOR_VISION_PREVIEW_SECRET', 'YOUR_LONG_SECURE_PREVIEW_SECRET');

// CORS Allowed Origins
define('COLOR_VISION_ALLOWED_ORIGINS', 'https://colorvision.lk,http://localhost:3000');
```

---

## 3. PRODUCTION NEXT.JS DEPLOYMENT CHECKLIST

### 3.1 Environment Variables Matrix

| Environment Variable | Local Development Value | Production Value | Purpose |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_WORDPRESS_URL` | `http://colorvision.local` | `https://cms.colorvision.lk` | Base WordPress URL |
| `WORDPRESS_API_URL` | `http://colorvision.local/graphql` | `https://cms.colorvision.lk/graphql` | WPGraphQL Endpoint |
| `WORDPRESS_REST_URL` | `http://colorvision.local/wp-json` | `https://cms.colorvision.lk/wp-json` | REST API Endpoint |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | `https://colorvision.lk` | Base frontend URL for canonical metadata |
| `REVALIDATION_SECRET` | `cv_revalidate_secret...` | `YOUR_LONG_SECURE_REVALIDATION_SECRET` | Secret token for `/api/revalidate` |
| `WORDPRESS_PREVIEW_SECRET`| `cv_preview_secret...` | `YOUR_LONG_SECURE_PREVIEW_SECRET` | Secret token for `/api/draft` |
| `NEXT_PUBLIC_WORDPRESS_MOCK_MODE` | `false` (or `true` if WP offline) | `false` | Fallback bypass flag |

### 3.2 Build Verification
Before deploying to Vercel or any production host, verify that the build succeeds without warnings:
```bash
npm run build
```
Expected output:
* `22/22` static and dynamic routes pre-rendered.
* Zero TypeScript errors.
* Static case studies generated under `/work/[slug]`.

---

## 4. ZERO-COST COMPLIANCE AUDIT TABLE

| Component / Requirement | Traditional Paid Approach | Color Vision Zero-Cost Solution | Cost |
| :--- | :--- | :--- | :--- |
| Custom Post Types | CPT UI / Paid Plugins | Native PHP `register_post_type` (`inc/post-types.php`) | **$0** |
| Project Metadata | ACF Pro | ACF Free (`acf-json/group_cv_*.json`) | **$0** |
| 12 Case-Study Blocks | ACF Pro Flexible Content | Native Gutenberg Blocks (`inc/blocks.php` + `parse_blocks()`) | **$0** |
| Global Site Settings | ACF Pro Options Page | WordPress Core Settings API (`inc/settings.php`) | **$0** |
| Cache Revalidation | Paid Webhook Plugins | Native PHP `save_post` Hook (`inc/webhooks.php`) | **$0** |
| Headless Previews | Paid Gatsby / Next WP plugins | Next.js Draft Mode (`/api/draft`, `inc/preview.php`) | **$0** |
| GraphQL Endpoint | Custom or Commercial APIs | Open-Source WPGraphQL + WPGraphQL for ACF | **$0** |
| Local Development | Paid Local Pro Services | Free LocalWP Community Edition | **$0** |
| **TOTAL SOFTWARE COST** | | | **$0.00** |

---

## 5. POST-DEPLOYMENT VERIFICATION & TESTING

After deploying both instances:

1. **Verify Homepage:** Load `https://colorvision.lk/`. All sections (Hero, Marquee, Services, Portfolio, Process, About, Testimonials, FAQ, and Footer) must render with live CMS content.
2. **Verify Case Study:** Load `https://colorvision.lk/work/elegant-ai`. Verify all 12 blocks render properly.
3. **Verify Coming Soon Projects:** Load `https://colorvision.lk/work/my-little-kevi`. Ensure the blurred, locked view displays with "Case Study in Development".
4. **Test Live Edit & Revalidation:**
   * In `wp-admin`, update a project's short description and click **Update**.
   * Verify the native webhook dispatches to `/api/revalidate`.
   * Refresh `https://colorvision.lk/work/...` to confirm the update is immediately live.
5. **Test Draft Preview:**
   * Create a new project in draft state.
   * Click **Preview** in WordPress.
   * Verify that Next.js opens with the top banner: `"WordPress Preview Mode Active (Viewing Draft Content)"`.
   * Click **Exit Preview** and confirm it returns to normal browsing.
