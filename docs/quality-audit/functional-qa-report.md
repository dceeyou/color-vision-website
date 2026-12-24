# Functional QA Report

- **Live Audited Target:** `https://colorvision.lk` (`commit c79d201`) + Live CMS `https://cms.colorvision.lk/graphql` (`commit 782a9be` queries verified)
- **Local Post-Fix Target:** `http://localhost:3000` (`audit/quality-and-cms-ux` production build)

---

## Detailed Functional Matrix

| Area / Flow | Routes / Controls Tested | Result | Details & Evidence |
|---|---|---|---|
| **HTTP Route Availability** | `/`, `/about`, `/contact`, `/services`, `/services/ui-ux-product-design`, `/services/brand-identity-visual-communication`, `/privacy-policy`, `/terms-and-conditions`, `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/.well-known/mcp/server-card.json`, `/launch` | **Pass** | Every route returns `HTTP 200` on both `https://colorvision.lk` and local production build `http://localhost:3000`; `0` console errors; `0` failed network responses. |
| **Custom 404 Handling** | `/nonexistent-audit-test-404`, `/nonexistent-404` | **Pass** | Returns true `HTTP 404`, branded `"Looks like this idea went off the brief."` UI, valid `/` (`Back to Home`) and `/#work` (`Explore Our Work`) links. |
| **Desktop & Mobile Navigation** | Header links (`Work`, `Services`, `About`, `Process`, `Contact`), mobile hamburger (`44×44px`), drawer Escape + Tab focus trap, body scroll lock | **Pass** | Mobile menu drawer (`z-40`/`z-50`) opens cleanly, traps Tab inside drawer links + Close button, closes on Escape, restores focus, and cleans up `body.style.overflow` on unmount (`Navigation.tsx`). Floating actions sit at `z-30` behind drawer. |
| **Homepage Sections** | Hero CTAs + scroll indicator (`<button>`), Marquee, Services links, Process stage selector (desktop hover/click/keyboard + mobile accordion), Statement CTA (`min-h-[44px]`), Testimonials (hidden when 0 verified live items), FAQ accordion | **Pass** | Process desktop buttons toggle `aria-pressed`; mobile accordion panels link cleanly via `aria-controls` / `role="region"`; FAQ accordions expand/collapse via mouse click, `Enter`, and `Space`. |
| **Services Hub & Pillar Pages** | `/services` (`#pillars` anchor, FAQ toggles), `/services/ui-ux-product-design`, `/services/brand-identity-visual-communication` | **Pass (After Fix)** | Fixed dead `#selected-work` anchor fallback (`services/[slug]/page.tsx`) and `320×800` CTA vs WhatsApp FAB overlap (`ServicesHubOverview.tsx`). |
| **Contact Form Validation & Security Guard** | Required field checks (`name`, `email`, `service`, `details`), email regex, honeypot `_hp`, origin verification, duplicate-fingerprint rollback on Resend failure | **Pass** | Client inline errors focus first invalid field without submitting; server validation, honeypot detection, cross-site origin rejection, and `releaseSubmissionFingerprint()` rollback verified via `jiti` unit runner (`CONTACT_SECURITY_UNIT_CHECKS_PASSED=true`). Live real-email delivery via Resend was **not** triggered during QA to avoid sending unsolicited customer/studio test emails (`RESEND_API_KEY` remains untouched). |
| **Footer & Legal Links** | Privacy Policy, Terms & Conditions, Email (`mailto:`), Phone (`tel:`), WhatsApp (`wa.me/`), Social links (`Instagram`, `LinkedIn`, `Behance`, `Dribbble`), Back-to-top | **Pass** | All links verified non-broken; Footer wordmark `®` verified 0px clipped from `320px` to `1920px`; Legal pages pass `h1 -> h2 -> h3` hierarchy cleanly. |
| **WordPress Headless GraphQL & REST** | All 11 GraphQL queries + `/wp-json/colorvision/v1/settings` + `/wp-json/colorvision/v1/home-sections` + expanded `SiteSettingsQuery` | **Pass** | Verified `0` GraphQL errors against `https://cms.colorvision.lk/graphql`, draft testimonials hidden (`0` public), `COMING_SOON` locks & sitemap exclusions working (`782a9be`), and `Navigation.tsx` / `LegalContactCard` synced to settings. |

---

## Functional Bug Fixed During This Audit

### FUNC-01 — Contact API Returned False `409 Duplicate Submission` After Transient Provider Error
- **Page or component:** `src/app/api/contact/route.ts` & `src/lib/contact/security.ts`
- **Severity:** High
- **Description:** Recording the 5-minute duplicate fingerprint *before* calling `sendContactInquiryEmails()` prevented users from retrying when Resend failed (`502`).
- **Evidence:** `route.ts:159-197`, `security.ts:223-233`.
- **Recommended solution:** Call `releaseSubmissionFingerprint()` whenever `!delivery.ok`.
- **Implementation status:** **Fixed** and verified via unit assertion (`CONTACT_SECURITY_UNIT_CHECKS_PASSED=true`).
- **Verification result:** Pass (`retry succeeded immediately after release`).
