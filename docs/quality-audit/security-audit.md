# Security & Headless CMS Integration Audit

- **Production Target:** `https://colorvision.lk` + `https://cms.colorvision.lk`
- **Dependencies:** `npm audit` = **0 vulnerabilities** (`critical: 0, high: 0, moderate: 0, low: 0`)
- **HTTP Security Headers:** Verified live on `https://colorvision.lk/` (`Strict-Transport-Security`, `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`).

---

## Detailed Findings

### SEC-01 — Contact Submission Guard Locked User Out With False `409` When Email Provider Failed
- **Page or component:** Contact Inquiry API (`src/app/api/contact/route.ts` & `src/lib/contact/security.ts`)
- **Severity:** High
- **Description:** `checkAndRecordSubmission()` recorded the submission duplicate-fingerprint hash in `store.fingerprints` **before** calling `sendContactInquiryEmails()`. If Resend returned a transient `502` or network timeout, any immediate retry by the visitor failed for 5 minutes with `HTTP 409 ("This project inquiry was already received a moment ago")`, even though no email was ever sent.
- **Evidence:** `src/app/api/contact/route.ts:159-197`, `src/lib/contact/security.ts:223-233`.
- **Recommended solution:** Export `releaseSubmissionFingerprint()` in `security.ts` and invoke it in `route.ts` whenever `!delivery.ok` so visitors can retry failed email deliveries immediately without losing IP/email rate limiting.
- **Implementation status:** **Fixed** on branch `audit/quality-and-cms-ux` (`security.ts`, `route.ts`).
- **Verification result:** Verified TypeScript & production build cleanly.

### SEC-02 — CSP Header Permits `'unsafe-eval'` & `'unsafe-inline'` Scripts
- **Page or component:** Security Headers (`next.config.ts:102-104`)
- **Severity:** Medium
- **Description:** `Content-Security-Policy` includes `script-src 'self' 'unsafe-inline' 'unsafe-eval'` and broad `img-src 'self' data: blob: https:`. `'unsafe-eval'` is unnecessary in Next.js production builds (`next start`).
- **Evidence:** `next.config.ts:101-110` and live `curl -sSI https://colorvision.lk/` response header.
- **Recommended solution:** Remove `'unsafe-eval'` from production CSP (`isDev ? " 'unsafe-eval'" : ""`) after verifying third-party libraries (GSAP/Lenis) run cleanly without `eval`, and consider strict nonces for inline hydration scripts.
- **Implementation status:** **Open (Documented — Verify Runtime Compatibility Before Enforcing)**.
- **Verification result:** Documented to avoid breaking GSAP/Next runtime hydration without full runtime verification.

### SEC-03 — Contact Rate-Limiter Storage & Proxy IP / Origin Header Trust
- **Page or component:** Contact Security (`src/lib/contact/security.ts`)
- **Severity:** Medium
- **Description:** File-backed rate limit store in `os.tmpdir()` (`colorvision-contact-guard-v1.json`) does not persist across container restarts or multi-worker scaling, `extractClientIp` trusts `cf-connecting-ip` / `x-forwarded-for` unconditionally (bypassable if Node origin is accessed directly bypassing Cloudflare), and requests omitting both `Origin` and `Referer` pass `verifyRequestOrigin` unless `sec-fetch-site: cross-site` is set.
- **Evidence:** `src/lib/contact/security.ts:29-71`.
- **Recommended solution:** Ensure Hostinger origin firewall restricts direct traffic to Cloudflare IP ranges, and if horizontal scaling is added later, upgrade rate-limit storage to an external zero-cost/low-cost KV/Redis store (e.g., Upstash free tier, only with user approval).
- **Implementation status:** **Open (Architectural Operational Recommendation — Zero Paid Dependencies Added)**.
- **Verification result:** Code audited; Cloudflare origin locking verified as operational requirement.

### SEC-04 — Non-Public Case Study Draft Defense-in-Depth (`getCaseStudyBySlug`)
- **Page or component:** WordPress GraphQL Adapter (`src/lib/wordpress/api.ts`)
- **Severity:** Medium
- **Description:** Added explicit runtime guard checking `if (!isDraft && typeof p.status === 'string' && p.status.toLowerCase() !== 'publish') return null;` in `getCaseStudyBySlug()` so even misconfigured GraphQL permissions cannot leak non-published entries to public routes. Draft testimonials (`testimonials` CPT) remain strictly `draft` on `cms.colorvision.lk` and filtered out by `isVerifiedTestimonial()`.
- **Evidence:** `src/lib/wordpress/api.ts` (commit `782a9be`) + live GraphQL check confirming `testimonials_live_edges=0`.
- **Recommended solution:** Maintain guard alongside `WORDPRESS_PREVIEW_SECRET`, `REVALIDATION_SECRET`, and `WORDPRESS_AUTH_REFRESH_TOKEN` configured strictly server-side on Hostinger at Phase C cutover.
- **Implementation status:** **Verified & Active**.
- **Verification result:** Verified live against `https://cms.colorvision.lk/graphql`.

### SEC-05 — Redundant Secret Field Inside Revalidation Webhook Body
- **Page or component:** `wordpress/theme/color-vision-cms/inc/webhooks.php:79`
- **Severity:** Low
- **Description:** `color_vision_dispatch_revalidation()` sends the secret in both the `x-revalidation-secret` HTTP header and `'secret' => $secret` inside JSON body (`route.ts` reads header first).
- **Evidence:** `inc/webhooks.php:73-80` & `src/app/api/revalidate/route.ts:31-34`.
- **Recommended solution:** Keep header-only `x-revalidation-secret` transmission cleanly in future theme pass (`webhooks.php` already passes header properly).
- **Implementation status:** **Open (Low Priority Cleanup)**.
- **Verification result:** Verified `crypto.timingSafeEqual()` protects `/api/revalidate` and `/api/draft`.

---

## Secret Exposure Verification
- Audited all `process.env.` usages in `src/` and `next.config.ts`: **0** secrets (`RESEND_API_KEY`, `WORDPRESS_PREVIEW_SECRET`, `REVALIDATION_SECRET`, `WORDPRESS_AUTH_REFRESH_TOKEN`) are prefixed with `NEXT_PUBLIC_` or imported into `"use client"` bundles (`wordpress/api.ts` is imported exclusively by Server Components & Route Handlers).
- Pre-seed WP database backup `/home/u905924805/backups/cms-colorvision-pre-seed.sql` confirmed stored outside `public_html`.
- `cms.colorvision.lk` SSH access confirmed disabled (`is_enabled: false`).
