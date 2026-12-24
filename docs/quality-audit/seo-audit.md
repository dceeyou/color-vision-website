# Technical & On-Page SEO Audit

- **Site URL:** `https://colorvision.lk`
- **CMS Endpoint:** `https://cms.colorvision.lk/graphql`
- **Verified Endpoints:** `/robots.txt` (`HTTP 200`), `/sitemap.xml` (`HTTP 200`), `/llms.txt` (`HTTP 200`), `/.well-known/mcp/server-card.json` (`HTTP 200`), `/nonexistent-audit-test-404` (`HTTP 404`)

---

## Detailed Findings

### SEO-01 — Sitemap Excluded `COMING_SOON` Flag Check Broken on Array Responses (`api.ts`)
- **Page or component:** `src/app/sitemap.ts` → `getPublishedCaseStudySlugs()` (`src/lib/wordpress/api.ts`)
- **Severity:** Critical *(fixed in commit `782a9be` prior to audit branch)*
- **Description:** Live WPGraphQL (`wpgraphql-acf` 3.3.1) returns `projectStatus` as `["COMING_SOON"]` rather than scalar `"COMING_SOON"`. String inequality checks would have included `my-little-kevi` and `baps` in `/sitemap.xml` when `MOCK_MODE=false`.
- **Evidence:** Verified live against `https://cms.colorvision.lk/graphql` (`PublishedProjectSlugs` returned `["goodly","cr-cricket-bar","vehicle-service-platform","elegant-ai"]` once normalized).
- **Recommended solution:** Use `normalizeScalarValue()` when filtering `projectStatus`.
- **Implementation status:** **Fixed** (`src/lib/wordpress/api.ts` in `782a9be`).
- **Verification result:** Confirmed `my-little-kevi` and `baps` are excluded from `PublishedProjectSlugs` against live CMS.

### SEO-02 — Trailing-Slash Normalization Missing on `SITE_URL` in Schema, Layout & Sitemap
- **Page or component:** `src/lib/seo/schema.ts`, `src/app/layout.tsx`, `src/app/sitemap.ts`
- **Severity:** Medium
- **Description:** If `NEXT_PUBLIC_SITE_URL` were configured with a trailing slash (e.g. `https://colorvision.lk/`), URL concatenation (`${SITE_URL}/about`) would emit double slashes (`https://colorvision.lk//about`) in JSON-LD `@id`s, Open Graph URLs, and sitemap entries.
- **Evidence:** `schema.ts:1`, `layout.tsx:24`, `sitemap.ts:5` did not strip trailing slashes (unlike `robots.txt/route.ts:6` and `llms.txt/route.ts:7`).
- **Recommended solution:** Trim and `.replace(/\/+$/, "")` `NEXT_PUBLIC_SITE_URL` at module initialization in all three files.
- **Implementation status:** **Fixed** on branch `audit/quality-and-cms-ux`.
- **Verification result:** Verified in TypeScript check and Next.js build (`sitemap.xml` generated cleanly).

### SEO-03 — Incomplete `siteSettings` GraphQL Query Missing Socials & Contact Fields
- **Page or component:** `getSiteSettings()` (`src/lib/wordpress/api.ts:257`)
- **Severity:** Medium
- **Description:** When the REST `/wp-json/colorvision/v1/settings` request fell back to WPGraphQL `SiteSettingsQuery`, the query omitted `logoUrl`, `phone`, `whatsappUrl`, `instagram`, `linkedin`, `behance`, and `dribbble`.
- **Evidence:** `src/lib/wordpress/api.ts:257-261` vs `graphql.php` `SiteSettingsData`.
- **Recommended solution:** Expand `SiteSettingsQuery` to request all registered settings and social fields cleanly.
- **Implementation status:** **Fixed** on branch `audit/quality-and-cms-ux`.
- **Verification result:** Verified live WPGraphQL `SiteSettingsData` schema exposes all requested fields (`200 OK`, 0 errors).

### SEO-04 — Broken `#selected-work` Anchor Target on Service Pillar Pages
- **Page or component:** `/services/ui-ux-product-design` & `/services/brand-identity-visual-communication` (`src/app/(main)/services/[slug]/page.tsx`)
- **Severity:** High
- **Description:** Live inspection confirmed both service pillar pages rendered `href="#selected-work"` in the Hero secondary CTA while `#selected-work` was absent from the DOM whenever no portfolio projects rendered (`PillarProjects` returns `null` when empty).
- **Evidence:** Observed on `https://colorvision.lk/services/ui-ux-product-design` and `/services/brand-identity-visual-communication` (`document.querySelectorAll('#selected-work').length === 0`).
- **Recommended solution:** Dynamically set `secondaryCtaUrl` / `secondaryCtaLabel` to `#capabilities` (`"Explore Capabilities"`, which is always present on the page) whenever `selectedWorkProjects.length === 0`.
- **Implementation status:** **Fixed** on branch `audit/quality-and-cms-ux` (`src/app/(main)/services/[slug]/page.tsx`).
- **Verification result:** Verified on `http://localhost:3000` that secondary CTA target exists in the DOM.

### SEO-05 — Hardcoded `Organization` Schema & Sitemap `lastModified` Using Current Timestamp
- **Page or component:** `src/lib/seo/schema.ts`, `src/app/sitemap.ts`
- **Severity:** Low
- **Description:** `getOrganizationSchema()` in `schema.ts:17-62` reads static studio details rather than dynamic WordPress `siteSettings` (creating risk of schema drift if social handles/phone change in WP), and `sitemap.ts:6` sets `lastModified: new Date()` on every route generation instead of WordPress `modified` timestamps. Furthermore, neither FAQPage JSON-LD (`FAQSection.tsx` / `services/[slug]/page.tsx`) nor CMS sync for Legal Page contact cards (previously hardcoded; now fixed in `privacy-policy/page.tsx` and `terms-and-conditions/page.tsx`) existed.
- **Evidence:** `src/lib/seo/schema.ts:17-62`, `src/app/sitemap.ts:6,62`, `wordpress/theme/color-vision-cms/assets/service-blocks.js:151`.
- **Recommended solution:** Wire `Organization` schema to cached `getSiteSettings()`, pass real WP `modified` dates into `sitemap.ts`, and consider adding valid `FAQPage` JSON-LD matching visible FAQ items.
- **Implementation status:** **Partially Fixed** (`Privacy Policy` & `Terms & Conditions` `LegalContactCard` now read live `getSiteSettings()`; `schema.ts` & `sitemap.ts` `lastModified` & `FAQPage` JSON-LD deferred as low-risk enhancements).
- **Verification result:** Legal contact sync verified in production build (`30/30` pages).
