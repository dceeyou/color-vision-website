# Accessibility Audit (WCAG 2.2 AA)

- **Standard:** WCAG 2.2 Level AA
- **Methods:** Automated static code & contrast ratio calculation across all components + Playwright/Browser keyboard, heading hierarchy, focus-ring, ARIA, and touch-target verification on `https://colorvision.lk` and `http://localhost:3000`.

---

## Detailed Findings

### A11Y-01 — No Skip-to-Content Link or `#main-content` Target
- **Page or component:** Global Main Layout (`src/app/(main)/layout.tsx`) & page `<main>` landmarks
- **Severity:** High
- **Description:** Keyboard-only and screen-reader users had to tab through the header navigation links on every route change with no skip-to-content bypass mechanism.
- **Evidence:** `src/app/(main)/layout.tsx` lacked a skip link, and `<main>` across `(main)` routes lacked `id="main-content"`.
- **Recommended solution:** Add a `sr-only focus:not-sr-only` `"Skip to main content"` link pointing to `#main-content` as the first interactive element in `MainLayout` and add `id="main-content"` to `<main>` across all `(main)` pages and `error.tsx`.
- **Implementation status:** **Fixed** (`src/app/(main)/layout.tsx`, `page.tsx`, `about/page.tsx`, `contact/page.tsx`, `services/page.tsx`, `services/[slug]/page.tsx`, `work/[slug]/page.tsx`, `privacy-policy/page.tsx`, `terms-and-conditions/page.tsx`, `error.tsx`).
- **Verification result:** Confirmed on `http://localhost:3000` build (`npm run build` exit 0) and live DOM verification.

### A11Y-02 — Testimonials Carousel Dots Failed 24×24px / 44×44px Touch Target Minimum & Screen Readers Read Cloned Cards 3×
- **Page or component:** Testimonials Carousel (`src/components/Testimonials.tsx`)
- **Severity:** High
- **Description:** Pagination dot buttons measured `8×6px` (`h-1.5 w-2`) without surrounding interactive hit padding, failing WCAG 2.5.8 & mobile touch usability. Additionally, infinite-loop cloning (`repeatedItems`) rendered all testimonials 3 times in the accessibility tree without `aria-hidden` / `inert` on clone sets, and the container lacked carousel ARIA landmarks.
- **Evidence:** `src/components/Testimonials.tsx:557-680`.
- **Recommended solution:** Expand each dot `<button>` to `min-w-[28px] min-h-[44px] px-1.5 flex items-center justify-center` wrapping the visual pill `<span>`; add `role="region" aria-roledescription="carousel" aria-label="Client testimonials"`; mark cloned card sets `aria-hidden={isClonedCard}` and `inert={isClonedCard}`.
- **Implementation status:** **Fixed** in `src/components/Testimonials.tsx`.
- **Verification result:** Verified TypeScript & production build cleanly.

### A11Y-03 — `Process` Interactive Containers Used `<div role="button">` Wrapping `<h3>` Headings
- **Page or component:** Process Section (`src/components/Process.tsx`)
- **Severity:** High
- **Description:** Both the desktop horizontal step selector (`lines 210-250`) and mobile/tablet accordion (`lines 326-360`) wrapped `<h3>` elements inside `<div role="button">`, violating HTML5 interactive content rules, and the mobile accordion trigger lacked `aria-controls` pointing to an explicit panel `role="region"`.
- **Evidence:** `src/components/Process.tsx:210-415`.
- **Recommended solution:** Convert both desktop items and mobile accordion triggers to native `<button type="button">` elements; change inner headings/descriptions inside triggers to block `<span>` elements; move mobile accordion panels outside `<button>` with linked `id`, `role="region"`, and `aria-labelledby`.
- **Implementation status:** **Fixed** in `src/components/Process.tsx`.
- **Verification result:** Verified locally on `http://localhost:3000` at `1440×900` and `375×812`.

### A11Y-04 — Contrast Failures on Error Boundary Buttons, Preview Banner & Legal Footer Note
- **Page or component:** `src/app/error.tsx`, `src/app/global-error.tsx`, Preview Banners (`page.tsx`, `work/[slug]/page.tsx`), `src/components/legal/LegalContactCard.tsx`
- **Severity:** High
- **Description:** White `#FFFFFF` text on `#FF5108` orange buttons in `error.tsx` and `global-error.tsx` measured **3.26:1** (failing WCAG 2.2 AA `4.5:1` for normal text). Draft banner `hover:text-white` on `#FF5108` also dropped to `3.26:1`. The legal contact card footer note used `text-[#92939B]/70` on `#111218` (**3.58:1**).
- **Evidence:** Contrast calculations verified directly on hex values in `error.tsx:46`, `global-error.tsx:65`, `page.tsx:95`, `work/[slug]/page.tsx:147`, `LegalContactCard.tsx:94`.
- **Recommended solution:** Use `#08090D` dark ink on `#FF5108` (**6.10:1** contrast) for buttons/pills and full `text-[#92939B]` (**6.14:1** on `#111218`) for the legal note.
- **Implementation status:** **Fixed** across all 5 files.
- **Verification result:** Verified in code diff & production build.

### A11Y-05 — Skipped Heading Levels (`h1 -> h3`, `h2 -> h4`) on Case Study Lock & Legal Pages
- **Page or component:** `src/components/case-study/LockedCaseStudy.tsx`, `src/components/legal/LegalContactCard.tsx`, `src/components/legal/LegalContentSection.tsx`
- **Severity:** Medium
- **Description:** `LockedCaseStudy` rendered `<h3>` directly beneath `<h1>` (`h2` skipped); `LegalContactCard` rendered `<h4>` inside the `#contact` legal section (which has `<h2>` and zero `<h3>`s); `LegalContentSection` rendered callout `<h4>` directly under `<h2>` whenever a legal section had no `subsections`.
- **Evidence:** `LockedCaseStudy.tsx:71`, `LegalContactCard.tsx:27`, `LegalContentSection.tsx:85`.
- **Recommended solution:** Promote `LockedCaseStudy` and `LegalContactCard` headings to `<h2>` / `<h3>` respectively, and render callout heading in `LegalContentSection` as `<h3>` when no subsections exist (preserving visual classes).
- **Implementation status:** **Fixed** across all 3 files.
- **Verification result:** Verified via DOM heading hierarchy audit on `/privacy-policy` and `/terms-and-conditions`.

### A11Y-06 — Sub-44px Touch Targets on Mobile Hamburger, Filter Strip & Footer Links
- **Page or component:** `src/components/Navigation.tsx`, `src/components/Work.tsx`, `src/components/Statement.tsx`, `src/components/Footer.tsx`
- **Severity:** Medium
- **Description:** Live mobile measurements at `320px–430px` showed hamburger button at `40×40px`, Work filter buttons at `33px` height (with right-side pills overflowing strip horizontally), About CTA link at `36px` height, and Footer links at `26–37px` height.
- **Evidence:** Observed via `Live Website UI & Responsive QA Inspector` DOM bounding boxes (`step_34.json`, `step_48.json`).
- **Recommended solution:** Enforce `min-w-[44px] min-h-[44px]` on mobile menu toggle button, `min-h-[44px] flex-wrap` on `Work` filter pills, `min-h-[44px]` on `Statement` CTA link, and `min-h-[44px] sm:min-h-0` on `Footer` links.
- **Implementation status:** **Fixed** in `Navigation.tsx`, `Work.tsx`, `Statement.tsx`, `Footer.tsx`.
- **Verification result:** Confirmed locally on `http://localhost:3000`.

### A11Y-07 — Non-Semantic Interactive Divs, Extra Tab Stop & Focus Loss on Contact Form Submit
- **Page or component:** `src/components/Hero.tsx`, `src/components/Footer.tsx`, `src/components/contact/ContactForm.tsx`, `src/components/services/ServicesHubOverview.tsx`
- **Severity:** Medium
- **Description:** Hero scroll indicator used `<div role="button">`; Footer decorative `"COLOR VISION®"` wordmark carried `tabIndex={0}` creating an inert tab stop; `ContactForm` hid the `<form>` upon success without moving focus to the `role="status"` confirmation message; `ServicesHubOverview` FAQ panels lacked `role="region"` and `aria-labelledby`.
- **Evidence:** `Hero.tsx:824`, `Footer.tsx:325`, `ContactForm.tsx:169`, `ServicesHubOverview.tsx:270-296`.
- **Recommended solution:** Convert Hero scroll indicator to `<button type="button">`; remove `tabIndex={0}` from decorative Footer wordmark; focus `successRef` (`tabIndex={-1}`) on form success; add `role="region"` and `aria-labelledby` to Services Hub FAQ panels.
- **Implementation status:** **Fixed** across all 4 files.
- **Verification result:** Verified in production build and local browser QA.

### A11Y-08 — `prefers-reduced-motion` Ignored on Launch Page & Scroll-Gated Landmarks Hidden Before Scroll
- **Page or component:** `src/app/(launch)/launch/page.tsx`, `src/components/about/AboutHero.tsx`, ScrollTrigger sections
- **Severity:** Medium
- **Description:** `/launch` ran full GSAP entrance opacity-0 sequences regardless of `prefers-reduced-motion: reduce`. On `/` and `/about`, GSAP ScrollTrigger `fromTo(..., { opacity: 0 })` left off-screen `<h2>` sections visually dimmed/hidden briefly during rapid anchor jumps, and `AboutHero` supporting copy lacked `motion-reduce` overrides.
- **Evidence:** `launch/page.tsx:12-36`, `AboutHero.tsx:169`, live browser `step_4.json` / `step_56_shot_1_about_1440x900_quote.png`.
- **Recommended solution:** Guard `launch/page.tsx` GSAP timeline behind `window.matchMedia("(prefers-reduced-motion: reduce)").matches`; add `motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0` to `AboutHero`. *(Note: ScrollTrigger opacity reveals remain active for standard motion to preserve approved editorial animations and are tracked as a low-risk polish item.)*
- **Implementation status:** **Partially Fixed** (`launch/page.tsx` and `AboutHero.tsx` fixed; GSAP ScrollTrigger initial opacity trade-off documented).
- **Verification result:** Build and local browser inspection verified zero JS errors.
