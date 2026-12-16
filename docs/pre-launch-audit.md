# COLOR VISION — PRE-LAUNCH AUDIT & STABILIZATION PLAN

**Date:** November 2026  
**Auditor:** Color Vision Engineering Team  
**Scope:** Full Platform (Next.js 16 + React 19 + Tailwind CSS v4, WordPress Headless CMS, ACF Free, Gutenberg Blocks, WPGraphQL)  
**Standard:** `docs/zero-cost-policy.md` (Zero Cost, 100% Free & Open-Source)  
**Launch Status:** Pre-Launch Stabilization Phase  

---

## 1. Executive Summary

A comprehensive technical, responsive, functional, and CMS audit of the Color Vision website was conducted across all pages, components, data flows, and WordPress integrations. While the aesthetic, typography, and motion design are approved and visually striking, several critical architectural defects, CMS disconnection points, and responsive layout flaws were discovered that must be remediated prior to public release.

### Critical & High Priority Issues Overview:
1. **[CRITICAL] Sections 03 (Services) & 04 (Portfolio) Bypassing WordPress:**
   - Arbitrary `>= 6` array length checks in `Services.tsx` and `Work.tsx` cause the frontend to silently discard CMS data and display hard-coded mock arrays whenever fewer than 6 items are returned.
   - Section headers, descriptions, and category filters are hardcoded in React JSX.
2. **[CRITICAL] Project Deletion & Unpublishing Broken:**
   - Trashing or deleting a project in WordPress does not remove its detail page because `getCaseStudyBySlug(slug)` falls back to `demoCaseStudies[slug]`.
   - `getAllCaseStudySlugs()` leaks demo slugs into Next.js static generation.
   - Cache invalidation webhooks do not purge homepage tags on project deletion.
3. **[HIGH] WordPress Page Duplicates & Misconfigured Pages:**
   - Duplicate pages exist in WordPress (`about-2`, `contact-2`).
   - Default `sample-page` is published.
   - `terms-and-conditions` page does not exist in WordPress.
4. **[HIGH] About Us Page GraphQL Schema Mismatch:**
   - `getAboutPage()` queries `storyParagraphs` (unregistered in ACF) and `founderImage` (named `founderPortrait` in ACF), causing GraphQL query failure and forcing static mock data fallback.
5. **[HIGH] Process Section (How We Work) Responsive Squeeze:**
   - On tablet viewports (768px–1023px), forcing all 5 steps into horizontal flex columns leaves less than 180px for the active step description, causing severe text wrapping, clipping, and layout shifts.
   - On small mobile viewports (320px–375px), horizontal layout between oversized number and text cramps readability.
6. **[MEDIUM] Legal Pages Hardcoded:**
   - Privacy Policy and Terms & Conditions directly import static JSON and do not query WordPress.
7. **[MEDIUM] Contact Us Page Service & Budget Options Hardcoded:**
   - Service dropdowns and budget tiers in `ContactForm.tsx` are hardcoded rather than derived from published services.
8. **[MEDIUM] Missing Sitemap & Robots.txt:**
   - Standard search engine crawlers lack dynamic sitemap.xml and robots.txt.

---

## 2. Comprehensive Issue Matrix

| ID | Issue Description | Affected Page / Component | Severity | Root Cause | Recommended Fix | Verification Method |
|---|---|---|---|---|---|---|
| **ISS-01** | Services Section (03) ignores WordPress when < 6 items | `src/components/Services.tsx` | **CRITICAL** | `propServices && propServices.length >= 6 ? propServices : fallbackServices` in `Services.tsx`. | Remove `>= 6` guard. Render any published services array (>0). | Browser inspection with 1–5 services in CMS. |
| **ISS-02** | Services Section header and description hardcoded | `src/components/Services.tsx`, `page.tsx` | **CRITICAL** | `Services.tsx` has hardcoded JSX text and does not accept `eyebrow`, `heading`, `description`. `page.tsx` omits `sec.data`. | Extend `ServicesProps` with CMS fields; pass `sec.data` from Gutenberg block in `page.tsx`. | Edit Section 03 in Gutenberg Home editor; verify on frontend. |
| **ISS-03** | Selected Work Section (04) ignores WordPress when < 6 items | `src/components/Work.tsx` | **CRITICAL** | `propProjects && propProjects.length >= 6` guard + mapping over `defaultProjects.map`. | Remove guard; directly map `allProjects` from CMS. | Add/edit project in CMS; verify immediate reflection on `/`. |
| **ISS-04** | Portfolio category filter tabs hardcoded | `src/components/Work.tsx` | **HIGH** | Static `filterOptions` array with fixed category names and counts. | Dynamically compute category tabs from published project categories. | Filter projects by dynamic category on homepage. |
| **ISS-05** | Portfolio Section header, description & CTA hardcoded | `src/components/Work.tsx`, `page.tsx` | **HIGH** | Hardcoded JSX for eyebrow, heading, description, and project count badge. | Accept CMS props and pass `sec.data` from Gutenberg block. | Edit Section 04 in Gutenberg Home editor; verify on frontend. |
| **ISS-06** | Deleted/trashed project detail page remains accessible | `src/app/(main)/work/[slug]/page.tsx`, `src/lib/wordpress/api.ts` | **CRITICAL** | `getCaseStudyBySlug()` falls back to `demoCaseStudies[slug]`; `getAllCaseStudySlugs()` leaks mock slugs. | In production mode (`MOCK_MODE !== 'true'`), return `null` if WP returns no project; trigger `notFound()`. | Delete project in WP; verify `/work/[slug]` returns HTTP 404. |
| **ISS-07** | Cache invalidation fails on project deletion/trash | `wordpress/theme/color-vision-cms/inc/webhooks.php` | **HIGH** | Webhook only listens to `save_post`, does not purge `/` or tag `projects` on deletion. | Hook `wp_trash_post`, `deleted_post`, `before_delete_post`; purge `/` and tags `projects`, `homepage`, `project`. | Trash project in WP; verify `/` revalidates automatically. |
| **ISS-08** | Duplicate About & Contact pages in WordPress | WordPress Admin Pages | **HIGH** | Prior migrations created `about-2` (ID 40) and `contact-2` (ID 41). | Move duplicate pages and `sample-page` to Trash. Retain canonical ID 5 (`about`) and ID 6 (`contact`). | Inspect `/wp-json/wp/v2/pages`; verify clean page list. |
| **ISS-09** | Missing Terms & Conditions page in WordPress | WordPress Admin Pages | **MEDIUM** | `terms-and-conditions` page was never initialized in WordPress. | Create and publish standard `terms-and-conditions` page in WordPress. | Verify page exists in WP Admin and REST API. |
| **ISS-10** | About Page GraphQL query fails with schema errors | `src/lib/wordpress/api.ts` | **HIGH** | `query AboutPage` asks for `storyParagraphs` (non-existent) and `founderImage` (named `founderPortrait` in ACF). | Fix query to use `founderPortrait` and register/map `story_paragraphs`. | Run Next.js build; verify zero GraphQL schema warnings. |
| **ISS-11** | Process Section (05) squeezed on tablet & mobile | `src/components/Process.tsx` | **HIGH** | Horizontal flex layout enforced from `md` (768px), cramming active step into <180px width. | Adjust breakpoint to `lg` (1024px+) for horizontal layout; provide clean stacked card accordion for `< lg`. | Test at 375px, 768px, 1024px, 1440px viewports. |
| **ISS-12** | Process Section header & description hardcoded | `src/components/Process.tsx`, `page.tsx` | **MEDIUM** | `Process.tsx` does not receive `eyebrow`, `heading`, `description` from `sec.data`. | Pass `sec.data` from Gutenberg block in `page.tsx`. | Edit Process section in Gutenberg; verify frontend update. |
| **ISS-13** | Statement/About Section on homepage hardcoded | `src/components/Statement.tsx`, `page.tsx` | **HIGH** | `studioParagraphs` (4 static strings) and heading hardcoded in JSX. | Pass `sec.data` description/paragraphs and heading dynamically. | Edit About section in Gutenberg; verify frontend update. |
| **ISS-14** | Testimonials Section header & count hardcoded | `src/components/Testimonials.tsx`, `page.tsx` | **MEDIUM** | Hardcoded `"(06 REVIEWS)"` and JSX heading; `>= 3` item guard. | Pass `sec.data` props; compute count dynamically; remove `>= 3` guard. | Test with 1–2 testimonials in WordPress. |
| **ISS-15** | Legal Pages bypass WordPress | `privacy-policy/page.tsx`, `terms-and-conditions/page.tsx`, `api.ts` | **MEDIUM** | `getLegalPage()` returns static data objects without querying WordPress. | Query WordPress Page content; fall back to static data only if empty. | Edit Privacy Policy in WP; verify frontend reflects edits. |
| **ISS-16** | Contact Form service options hardcoded | `src/components/contact/ContactForm.tsx` | **MEDIUM** | Services array hardcoded inside component. | Pass dynamic services list from `getServices()`. | Verify service selection matches WordPress services CPT. |
| **ISS-17** | Global Site Settings lacks logo and WhatsApp URL | `wordpress/theme/color-vision-cms/inc/settings.php` | **MEDIUM** | `cv_logo_url` and `cv_whatsapp_url` not registered in Settings API. | Add settings to `settings.php` and expose in REST endpoint. | Edit settings in WP Admin; verify header/footer sync. |
| **ISS-18** | Missing dynamic sitemap and robots.txt | `src/app/` | **MEDIUM** | No `sitemap.ts` or `robots.ts` in Next.js App Router. | Implement `src/app/sitemap.ts` and `src/app/robots.ts`. | Fetch `http://localhost:3000/sitemap.xml` and `/robots.txt`. |
| **ISS-19** | Contact API route lacks validation and sanitization | `src/app/api/contact/route.ts` | **MEDIUM** | Basic check on fields without sanitization or rate limiting. | Add robust input validation, email format checking, and sanitization. | Test with malformed and valid payloads. |

---

## 3. Remediation Order & Dependencies

1. **Step 2: WordPress Page Cleanup:** Trash duplicates (`about-2`, `contact-2`, `sample-page`), create/publish `terms-and-conditions`, confirm `home` front page.
2. **Step 3: Fix Homepage Sections 03 & 04:** Remove `>= 6` guards in `Services.tsx` and `Work.tsx`, wire Gutenberg block attributes in `page.tsx`, dynamic category filters in `Work.tsx`.
3. **Step 4: Fix Project Deletion & Portfolio Synchronization:** 404 on deleted/draft slugs in `getCaseStudyBySlug`, clean `getAllCaseStudySlugs`, webhook deletion purge.
4. **Step 5: Fix Process Section Responsive Layout:** Responsive breakpoint adjustment (`lg` for horizontal accordion, stacked clean card layout for `< lg`), typography and spacing refinement.
5. **Step 6: Complete CMS for About, Contact, Legal & Settings:** Fix GraphQL queries, wire `AboutPage`, `ContactPage`, `getLegalPage`, and Site Settings.
6. **Step 7: Security, SEO, Accessibility & Performance:** Add `sitemap.ts`, `robots.ts`, secure API routes, semantic ARIA.
7. **Step 8: Cross-Device Validation & Builds:** Test all 8 viewports, TypeScript build, Next.js build.
8. **Step 9: Final Report:** Produce `docs/pre-launch-stabilization-report.md`.
