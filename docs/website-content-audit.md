# COLOR VISION — COMPLETE WEBSITE CONTENT AUDIT REPORT

**Date:** November 2026  
**Auditor:** Color Vision Engineering Team  
**Scope:** Full Next.js Frontend (App Router, TypeScript, Tailwind CSS v4) & WordPress Headless CMS (Self-hosted, LocalWP, ACF Free, WPGraphQL, REST API)  
**Governing Standard:** `docs/zero-cost-policy.md` (100% Free & Open-Source, $0 budget)

---

## 1. Executive Summary

This audit reviews every page, section, component, layout, and API endpoint across the Color Vision digital platform to identify hard-coded text, mock data dependencies, and CMS synchronization gaps. 

### Critical Issues Identified:
1. **Section 03 (Services Showcase) & Section 04 (Selected Work Portfolio) Discarding CMS Records:**
   - In `src/components/Services.tsx` (line 72), `services.length >= 6 ? propServices : fallbackServices` was enforced. Any count under 6 caused a total fallback to hardcoded mock services.
   - In `src/components/Work.tsx` (line 152), `propProjects.length >= 6` was enforced. Fewer than 6 projects in WordPress triggered a fallback to 6 hardcoded demo projects. Furthermore, `Work.tsx` mapped over `defaultProjects.map`, cementing the hardcoded items.
   - Section titles, eyebrows, and descriptions for both Sections 03 and 04 were hardcoded in JSX and ignored Gutenberg block attributes.
2. **Project Deletion & Unpublishing Gaps (Phase 3 User Concern):**
   - Deleting or unpublishing a project in WordPress did not remove it from `/work/[slug]` because `getCaseStudyBySlug(slug)` fell back to `demoCaseStudies[slug]`.
   - `getAllCaseStudySlugs()` included all demo case study keys, generating static routes for deleted items.
   - `inc/webhooks.php` only purged `/work/{slug}` and tag `'project'`, leaving the homepage portfolio cache (`'projects'`, `'homepage'`) stale after a deletion.
3. **About Us Page GraphQL Query Failure:**
   - `getAboutPage()` in `src/lib/wordpress/api.ts` queried `storyParagraphs` and `founderImage`, neither of which existed on the ACF `Page_Aboutfields` schema (the image was named `founderPortrait`). This caused WPGraphQL to return a schema error, forcing Next.js to fall back to static `defaultAboutData`.
4. **Legal Pages Hardcoded:**
   - Privacy Policy and Terms & Conditions directly imported static data objects and never queried WordPress.
5. **Global Settings Gaps:**
   - Logo path, navigation items, WhatsApp URL, and office hours were hardcoded or partially disconnected.

---

## 2. Detailed Audit Matrix

### Category Key:
- **A**: Static interface labels (appropriate to remain in code).
- **B**: Brand or website content (must be editable in WordPress).
- **C**: Technical configuration (must remain in code).
- **D**: Development fallback content (permitted only when explicitly configured for offline dev).

---

### A. Homepage Sections

| # | Section / Element | Component | Current Source | Editable in WP? | Frontend Reads WP? | Fallback Overrides CMS? | Classification | Required Changes |
|---|---|---|---|---|---|---|---|---|
| A.1.1 | Hero Eyebrow | `Hero.tsx` | WordPress | Yes (Pages → Home → Hero) | Yes | No | B | Keep current dynamic binding. |
| A.1.2 | Hero Headline (Lines 1 & 2) | `Hero.tsx` | WordPress | Yes (Pages → Home → Hero) | Yes | No | B | Keep dynamic kinetic split and render. |
| A.1.3 | Hero Highlight Word | `Hero.tsx` | WordPress | Yes (Pages → Home → Hero) | Yes | No | B | Keep dynamic typewriter binding. |
| A.1.4 | Hero Supporting Description | `Hero.tsx` | WordPress | Yes (Pages → Home → Hero) | Yes | No | B | Keep dynamic binding. |
| A.1.5 | Hero Primary & Secondary CTAs | `Hero.tsx` | WordPress | Yes (Pages → Home → Hero) | Yes | No | B | Keep dynamic labels and URLs. |
| A.2.1 | Marquee Ticker Text | `Marquee.tsx` | WordPress | Yes (Pages → Home → Marquee) | Yes | No | B | Keep dynamic separator splitting. |
| A.3.1 | Services Eyebrow | `Services.tsx` | Hardcoded (`"WHAT WE DO"`) | Yes (Gutenberg attribute) | **NO** | **YES** | B | Pass `sec.data.eyebrow` from `page.tsx` and accept in `Services.tsx`. |
| A.3.2 | Services Main Heading | `Services.tsx` | Hardcoded (`"Design for real-world impact."`) | Yes (Gutenberg attribute) | **NO** | **YES** | B | Pass `sec.data.heading` from `page.tsx` and render dynamically. |
| A.3.3 | Services Description | `Services.tsx` | Hardcoded (`"We bring strategy, creativity..."`) | Yes (Gutenberg attribute) | **NO** | **YES** | B | Pass `sec.data.description` from `page.tsx` and render dynamically. |
| A.3.4 | Services CTA Label & URL | `Services.tsx` | Not rendered | Yes (Gutenberg attributes) | **NO** | N/A | B | Add optional CTA support if configured. |
| A.3.5 | Services Collection (01-06) | `Services.tsx` | WordPress CPT (`services`) | Yes (WordPress → Services) | Partial (Blocked by `>= 6` check) | **YES** | B | Remove `>= 6` check; dynamically map all published services. |
| A.4.1 | Selected Work Eyebrow | `Work.tsx` | Hardcoded (`"SELECTED WORK"`) | Yes (Gutenberg attribute) | **NO** | **YES** | B | Pass `sec.data.eyebrow` and render dynamically. |
| A.4.2 | Selected Work Heading | `Work.tsx` | Hardcoded (`"Work with a purpose."`) | Yes (Gutenberg attribute) | **NO** | **YES** | B | Pass `sec.data.heading` and render dynamically. |
| A.4.3 | Selected Work Description | `Work.tsx` | Hardcoded (`"Every project starts..."`) | Yes (Gutenberg attribute) | **NO** | **YES** | B | Pass `sec.data.description` and render dynamically. |
| A.4.4 | Work Project Count Badge | `Work.tsx` | Hardcoded (`"(06 PROJECTS)"`) | Dynamic | **NO** | **YES** | B | Compute count dynamically from `projects.length`. |
| A.4.5 | Work Closing Banner Copy | `Work.tsx` | Hardcoded | No | **NO** | **YES** | B | Expose in Gutenberg Home block or Site Settings. |
| A.4.6 | Portfolio Category Filters | `Work.tsx` | Hardcoded array | No | **NO** | **YES** | B | Derive filter tabs dynamically from published project categories. |
| A.4.7 | Projects Collection List | `Work.tsx` | WordPress CPT (`projects`) | Yes (WordPress → Projects) | Partial (Blocked by `>= 6` & mapping over `defaultProjects`) | **YES** | B | Render live projects array directly; preserve custom SVG visuals for known slugs and render thumbnail images for CMS projects. |
| A.5.1 | Process Section Eyebrow | `Process.tsx` | Hardcoded (`"OUR APPROACH..."`) | Yes (Gutenberg attribute) | **NO** | **YES** | B | Accept `eyebrow` prop and pass from `page.tsx`. |
| A.5.2 | Process Section Heading | `Process.tsx` | Hardcoded (`"A thoughtful process..."`) | Yes (Gutenberg attribute) | **NO** | **YES** | B | Accept `heading` prop and pass from `page.tsx`. |
| A.5.3 | Process Description | `Process.tsx` | Hardcoded (`"From understanding the challenge..."`) | Yes (Gutenberg attribute) | **NO** | **YES** | B | Accept `description` prop and pass from `page.tsx`. |
| A.5.4 | Process Steps Collection | `Process.tsx` | WordPress CPT (`process_steps`) | Yes (WordPress → Process Steps) | Partial (Blocked by `>= 5` check) | **YES** | B | Remove `>= 5` guard; render all published steps dynamically. |
| A.6.1 | Statement Section Eyebrow | `Statement.tsx` | WordPress (`about?.eyebrow`) | Yes (Gutenberg attribute) | Yes | No | B | Keep dynamic. |
| A.6.2 | Statement Section Heading | `Statement.tsx` | Hardcoded (`"We turn ideas..."`) | Yes (Gutenberg attribute) | **NO** | **YES** | B | Accept `about?.heading` and render dynamically. |
| A.6.3 | Statement Studio Paragraphs | `Statement.tsx` | Hardcoded (4 static strings) | Yes (Gutenberg attribute) | **NO** | **YES** | B | Use `about?.description` and `about?.secondaryDescription` or paragraphs array. |
| A.6.4 | Statement Metadata Badges | `Statement.tsx` | Hardcoded pills | No | **NO** | **YES** | B | Make location and studio badges dynamic from Site Settings. |
| A.6.5 | Statement CTA Label & URL | `Statement.tsx` | Label: WP; URL: Hardcoded | Yes | Partial | Partial | B | Bind `href={about?.ctaUrl || "/contact"}`. |
| A.7.1 | Testimonials Eyebrow | `Testimonials.tsx` | Hardcoded (`"FROM THE PEOPLE..."`) | Yes (Gutenberg attribute) | **NO** | **YES** | B | Pass `sec.data.eyebrow` from `page.tsx`. |
| A.7.2 | Testimonials Heading | `Testimonials.tsx` | Hardcoded (`"Good work speaks..."`) | Yes (Gutenberg attribute) | **NO** | **YES** | B | Pass `sec.data.heading` from `page.tsx`. |
| A.7.3 | Testimonials Description | `Testimonials.tsx` | Hardcoded (`"Good work starts..."`) | Yes (Gutenberg attribute) | **NO** | **YES** | B | Pass `sec.data.description` from `page.tsx`. |
| A.7.4 | Testimonials Count Badge | `Testimonials.tsx` | Hardcoded (`"(06 REVIEWS)"`) | Dynamic | **NO** | **YES** | B | Compute count from `testimonials.length`. |
| A.7.5 | Testimonials Collection | `Testimonials.tsx` | WordPress CPT (`testimonials`) | Yes (WordPress → Testimonials) | Partial (Blocked by `>= 3` check) | **YES** | B | Render live testimonials dynamically without arbitrary item minimums. |
| A.8.1 | FAQ Eyebrow, Heading, Desc | `FAQSection.tsx` | WordPress (`faq.eyebrow`, etc.) | Yes (Gutenberg attribute) | Yes | No | B | Allow `sec.data` from Gutenberg to override CPT default if set. |
| A.8.2 | FAQ Items (Q&A) | `FAQSection.tsx` | WordPress CPT (`faqs`) | Yes (WordPress → FAQs) | Yes | No | B | Keep dynamic. |
| A.9.1 | Footer Statement & Desc | `Footer.tsx` | WordPress (Site Settings API) | Yes (WP Admin → Site Settings) | Yes | No | B | Keep dynamic. |
| A.9.2 | Footer Navigation & Copyright | `Footer.tsx` | Navigation: Hardcoded; Copyright: WP | Yes (Settings) | Partial | No | B | Ensure copyright and links sync with Settings. |

---

### B. About Us Page (`/about`)

| # | Element | Component | Current Source | Editable in WP? | Frontend Reads WP? | Fallback Overrides CMS? | Classification | Required Changes |
|---|---|---|---|---|---|---|---|---|
| B.1 | Hero Eyebrow, Headings, Description | `AboutHero.tsx` | Static fallback | Yes (ACF on About Page) | **NO** (GraphQL query fails) | **YES** | B | Fix GraphQL query fields (`aboutFields`). |
| B.2 | Studio Story Heading & Highlight | `StudioStory.tsx` | Static fallback | Yes (ACF on About Page) | **NO** (GraphQL query fails) | **YES** | B | Fix GraphQL query; ensure ACF fields are retrieved. |
| B.3 | Studio Story Paragraphs | `StudioStory.tsx` | Static fallback (`aboutData.ts`) | **NO** | **NO** | **YES** | B | Add `story_paragraphs` textarea in ACF; split by newline in adapter. |
| B.4 | Studio Philosophy (3 Cards) | `StudioPhilosophy.tsx` | Static fallback (`aboutData.ts`) | **NO** | **NO** | **YES** | B | Expose philosophy fields in ACF or page meta. |
| B.5 | Founder Name & Role | `FounderProfile.tsx` | Static fallback | Yes (ACF `founder_name`, `founder_role`) | **NO** (GraphQL error) | **YES** | B | Fix GraphQL field names. |
| B.6 | Founder Location & Experience | `FounderProfile.tsx` | Static fallback | Yes (ACF) | **NO** (GraphQL error) | **YES** | B | Fix GraphQL field names. |
| B.7 | Founder Bio | `FounderProfile.tsx` | Static fallback | Yes (ACF `founder_bio`) | **NO** (GraphQL error) | **YES** | B | Fix GraphQL field names. |
| B.8 | Founder Portrait Image | `FounderProfile.tsx` | Static fallback (`/dilshan-udawatta.png`) | Yes (ACF `founder_portrait`) | **NO** (Query looked for `founderImage`) | **YES** | B | Correct GraphQL field to `founderPortrait { node { sourceUrl altText } }`. |
| B.9 | Founder Quote & Highlight | `FounderQuote.tsx` | Static fallback | Yes (ACF `founder_quote_*`) | **NO** (Not in GraphQL query) | **YES** | B | Add quote fields to GraphQL query and adapter. |
| B.10 | Expertise Grid (Capabilities) | `ExpertiseGrid.tsx` | Static fallback (`aboutData.ts`) | **NO** | **NO** | **YES** | B | Read from Services collection or ACF. |
| B.11 | About Page Process Section | `Process.tsx` | Hardcoded fallback | Yes (CPT `process_steps`) | **NO** (Called without props) | **YES** | B | Fetch and pass `processSteps` from `getProcessSteps()`. |
| B.12 | About Page CTA Section | `AboutCTA.tsx` | Static fallback | **NO** | **NO** | **YES** | B | Connect to Site Settings or About Page ACF CTA fields. |

---

### C. Contact Us Page (`/contact`)

| # | Element | Component | Current Source | Editable in WP? | Frontend Reads WP? | Fallback Overrides CMS? | Classification | Required Changes |
|---|---|---|---|---|---|---|---|---|
| C.1 | Contact Hero (Eyebrow, H1, H2, Desc) | `ContactHero.tsx` | WordPress (`getContactPage()`) | Yes (ACF on Contact Page) | Yes | No | B | Keep dynamic. |
| C.2 | Studio Contact Email, Phone, Location | `ContactInformation.tsx`| WordPress | Yes (ACF & Settings) | Yes | No | B | Ensure sync with Site Settings. |
| C.3 | WhatsApp Number & URL | `ContactInformation.tsx`| Hardcoded fallback | Yes (ACF `whatsapp_url`) | **NO** (Not mapped to `info`) | **YES** | B | Map `whatsapp_url` in `getContactPage()` adapter. |
| C.4 | Availability & Response Times | `ContactInformation.tsx`| Hardcoded fallback | No | **NO** | **YES** | B | Add fields to Contact Page ACF or Site Settings. |
| C.5 | Form Heading & Description | `ContactForm.tsx` | WordPress | Yes (ACF `form_heading`, `form_description`)| Yes | No | B | Keep dynamic. |
| C.6 | Service Selection Options | `ContactForm.tsx` | Hardcoded array | No | **NO** | **YES** | B | Populate options dynamically from published `services` CPT. |
| C.7 | Project Budget Options | `ContactForm.tsx` | Hardcoded array | No | **NO** | **YES** | B | Expose budget tier options in Contact settings. |
| C.8 | What Happens Next (3 Steps) | `WhatHappensNext.tsx` | Hardcoded fallback | No | **NO** | **YES** | B | Expose in ACF or maintain as approved editorial workflow. |

---

### D. Other Pages (Legal & Case Studies)

| # | Element | Component | Current Source | Editable in WP? | Frontend Reads WP? | Fallback Overrides CMS? | Classification | Required Changes |
|---|---|---|---|---|---|---|---|---|
| D.1 | Privacy Policy Content | `privacy-policy/page.tsx`| Static (`privacyPolicyData.ts`) | **NO** | **NO** | **YES** | B | Connect to WordPress Page `privacy-policy` via GraphQL/REST; fallback only if empty. |
| D.2 | Terms & Conditions Content | `terms-and-conditions/page.tsx`| Static (`termsAndConditionsData.ts`) | **NO** | **NO** | **YES** | B | Connect to WordPress Page `terms-and-conditions` via GraphQL/REST; fallback only if empty. |
| D.3 | Case Study Project Detail | `work/[slug]/page.tsx` | WP GraphQL & Mock fallback | Yes (CPT `projects`) | Yes | **YES (On 404/deletion)** | B | If project not found in WordPress, return `notFound()` (404), DO NOT silently fallback to `demoCaseStudies`. |
| D.4 | Case Study Slugs Static Generation | `getAllCaseStudySlugs()` | WP + Demo slugs | Yes | Yes | **YES (Leaks deleted slugs)** | B | Remove demo slugs from `getAllCaseStudySlugs()` in production mode. |

---

### E. Global Elements & Navigation

| # | Element | Component | Current Source | Editable in WP? | Frontend Reads WP? | Fallback Overrides CMS? | Classification | Required Changes |
|---|---|---|---|---|---|---|---|---|
| E.1 | Studio Logo Image | `Navigation.tsx`, `Footer.tsx` | Hardcoded (`/logo.png`) | No | **NO** | **YES** | B | Add `cv_logo_url` in Site Settings; fallback to `/logo.png`. |
| E.2 | Navigation Menu Links | `Navigation.tsx` | Hardcoded `links` array | No | **NO** | **YES** | A / B | Keep default structure with support for dynamic menu overrides. |
| E.3 | Global Contact Details | `Footer.tsx`, `FloatingActions.tsx`| WordPress (Site Settings API) | Yes | Yes | No | B | Keep dynamic. |
| E.4 | Floating WhatsApp Link | `FloatingActions.tsx` | Derived from `settings.phone` | Yes | Yes | No | B | Use explicit `whatsappUrl` if available in Site Settings. |
| E.5 | SEO & Open Graph Metadata | Next.js Page metadata | Hardcoded in pages | Yes (ACF SEO fields) | Partial | **YES** | B | Bind page SEO metadata from WordPress `seoTitle` / `seoDescription`. |

---

## 3. Action Plan for Remediation

1. **Fix Section 03 (Services) & Section 04 (Selected Work):**
   - Refactor `Services.tsx` and `Work.tsx` to remove all `>= 6` guards.
   - Pass section `eyebrow`, `heading`, and `description` from Gutenberg block attributes in `page.tsx`.
   - In `Work.tsx`, derive filter tabs dynamically from actual categories of the published projects.
   - Map projects directly without relying on `defaultProjects.map`.
2. **Fix Project Deletion & Synchronization (Phase 3 User Concern):**
   - In `getCaseStudyBySlug(slug)`: when WordPress is active (`MOCK_MODE !== 'true'`), return `null` if WordPress returns no project.
   - In `getAllCaseStudySlugs()`: return only published WordPress project slugs when WordPress is connected.
   - In `inc/webhooks.php`: trigger revalidation of `/` and tags `projects`, `homepage`, `project` on post deletion (`deleted_post`, `trashed_post`, `wp_trash_post`).
3. **Fix About Page ACF & GraphQL Schema:**
   - Correct GraphQL query in `getAboutPage()`: change `founderImage` to `founderPortrait`, remove invalid `storyParagraphs`.
   - Add `story_paragraphs` (textarea) in `group_cv_founder_profile.json` and map to `paragraphs`.
   - Pass `processSteps` to `<Process />` on `/about`.
4. **Connect Legal Pages:**
   - Create `privacy-policy` and `terms-and-conditions` pages in WordPress.
   - Update `getLegalPage()` in `api.ts` to query page content, falling back to static legal data only if page content is empty.
5. **Global Site Settings:**
   - Add `cv_logo_url` and `cv_whatsapp_url` to `inc/settings.php` and map in `getSiteSettings()`.
