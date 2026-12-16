# Color Vision — Local Website SEO Discovery Audit Report

**Audit Target:** `http://localhost:3000/` (Local Next.js Development Server)  
**Planned Production Domain:** `https://colorvision.lk`  
**Audit Date:** November 28, 2026  
**Auditor:** Antigravity (Google Chrome Automated Browser & Static DOM Extraction)  
**Mode:** Discovery & Reporting Only (Strictly zero modifications made to codebase)  
**Zero-Cost Policy Adherence:** 100% Compliant ($0 Incurred)  

---

## A. Executive Summary

A comprehensive, browser-based SEO discovery audit of the Color Vision website was conducted across all publicly exposed local routes (`/`, `/about`, `/contact`, `/work/elegant-ai-2`, `/privacy-policy`, `/terms-and-conditions`, `/launch`, `/main-website-page`, `/robots.txt`, and `/sitemap.xml`) using Google Chrome and direct DOM inspection.

### High-Level Verdict: Pre-Launch Polish & Technical Gaps Identified

The Color Vision website exhibits high aesthetic quality, clean typography, responsive styling, and modern React server component architecture. However, from a search engine optimization (SEO) perspective, the website is currently in an **early pre-launch state with several critical technical and content vulnerabilities**:

1. **Broken Conversion Link (Critical):** The homepage hero's secondary CTA button (`"GET IN TOUCH"`) targets `/contact-us`, which returns **`HTTP 404 Not Found`**. The correct route is `/contact`.
2. **Missing Canonical Tags on Primary Routes (Critical):** The Homepage (`/`) and Case Study (`/work/elegant-ai-2`) completely lack `<link rel="canonical">` tags, causing self-referential ambiguity and search engine canonicalization issues.
3. **Severe Duplicate Content & Unintended Crawling Risk (Critical):** `/main-website-page` renders an identical twin of `/` without canonical tags or `noindex`. Similarly, `/launch` renders a standalone launch teaser without `noindex` and is not blocked in `robots.txt`.
4. **Complete Absence of Structured Data (Critical):** `0` JSON-LD schema instances exist anywhere on the website. Critical foundations—such as `Organization`, `ProfessionalService`, `WebSite`, `WebPage`, `BreadcrumbList`, and `Person`—are entirely missing.
5. **Missing Social Metadata (High):** Open Graph (`og:image`) and Twitter Card (`twitter:image`) images are missing across all routes, preventing rich link previews when shared on LinkedIn, WhatsApp, or Twitter.
6. **Commercial Keyword Mismatch & Search Intent Gaps (High):**
   - The word `"agency"` appears **0 times** across the entire website (the studio refers exclusively to `"design studio"`), completely missing high-intent commercial searches like `"UI UX design agency Sri Lanka"` or `"Branding agency Sri Lanka"`.
   - The phrase `"logo design"` appears **0 times** across all copy, despite being one of the studio's primary core services.
   - The phrase `"graphic design"` appears **0 times** (the site uses `"Visual Communication"` exclusively).
7. **Business Content Integrity & Phantom References (High):**
   - Homepage testimonials use placeholder titles (`"Head of Product"`, `"Managing Director"`, `"Client Partner"`) and placeholder company names (`"Consumer Goods & Retail"`, `"Digital Technology Group"`, `"Fintech & Mobility Ecosystem"`).
   - Testimonials cite portfolio case studies that do not exist (`02 — Vehicle Service Platform`, `04 — Goodly Packaging & Web`, `03 — Enterprise Design System`, `06 — My Little Kevi Mobile`). Only one live project (`Elegant AI`) exists on the site.
8. **Accessibility & Heading Structural Quirks (Medium):**
   - The visual typewriter animation on the homepage and about page splits headings into visual + screen-reader layers, causing duplicate text (`WE TRANSFORM IDEAS INTO EXPERIENCES.WE TRANSFORMIDEAS INTOEXPERIENCES.`) in raw HTML extractors.
   - On `/about`, the H1 is visually blank on initial load (only cursor rendered) and lacks an `aria-label`.
   - Tabbing through the homepage header traps focus on 5 invisible links in the closed mobile navigation drawer before reaching the hero.

---

## B. Browser Inspection Results

Every exposed route was loaded and inspected in Google Chrome at `http://localhost:3000/`.

| Route | HTTP Status | Title Tag | Canonical Tag | H1 Count & Headline Text | Word Count | Key Observations |
| :--- | :---: | :--- | :--- | :--- | :---: | :--- |
| **`/`** | `200` | `Color Vision — Design That Matters.` | **MISSING (`null`)** | 1 (`WE TRANSFORM IDEAS INTO EXPERIENCES...`) | 2,173 | Hero CTA links to 404 `/contact-us`. No OG/Twitter tags. No Schema. 1 project under Selected Work. |
| **`/about`** | `200` | `About Us — Studio Story &amp; Founder \| Color Vision` | `https://colorvision.lk/about` | 1 (`Design with purpose. Create with intention...`) | 846 | H1 visually blank on initial load. Raw `&amp;` in title. Blockquote copy out of order. Founder portrait loads cleanly. |
| **`/contact`** | `200` | `Contact Color Vision \| Start a Project` | `https://colorvision.lk/contact` | 1 (`Have an idea? Let's make it matter.`) | 335 | Dynamic channels & form rendered. Form label duplicate: `"Company / Brand Name (Optional) (Optional)"`. Missing OG image. |
| **`/work/elegant-ai-2`**| `200` | `Elegant AI — Digital Product Case Study \| Color Vision` | **MISSING (`null`)** | 1 (`Elegant AI`) | 336 | Missing `<main>` landmark. Hero has no image. Large empty dark placeholder under Strategic Direction. Missing OG image/URL. |
| **`/privacy-policy`** | `200` | `Privacy Policy \| Color Vision — Digital Design Studio` | `https://colorvision.lk/privacy-policy` | 1 (`Privacy Policy`) | 1,283 | 11 legal sections. Clean typography. Missing OG image. |
| **`/terms-and-conditions`**| `200`| `Terms &amp; Conditions \| Color Vision — Digital Design Studio`| `https://colorvision.lk/terms-and-conditions`| 1 (`Terms & Conditions`) | 1,386 | 12 commercial sections. Raw `&amp;` in title. Missing OG image. |
| **`/launch`** | `200` | `Color Vision — Design That Matters.` (Fallback) | **MISSING (`null`)** | **2 (`The View Is`, `Changing.`)** | 60 | Teaser countdown. Two `<h1>` tags. Two duplicate custom cursor instances. No `noindex` tag! |
| **`/main-website-page`**| `200`| `Color Vision — Design That Matters.` (Fallback) | **MISSING (`null`)** | 1 (`WE TRANSFORM IDEAS INTO EXPERIENCES...`) | 2,173 | **Exact duplicate of `/`**. Not canonicalized. No `noindex` tag! Severe duplicate content risk. |
| **`/robots.txt`** | `200` | Text response | N/A | N/A | 22 | Allows `/`, disallows `/api/`, `/_next/`, etc. Points to sitemap. Does NOT disallow `/launch` or `/main-website-page`. |
| **`/sitemap.xml`** | `200` | XML response | N/A | N/A | 165 | 6 canonical URLs. Valid XML structure. |
| **`/non-existent-page-404`**| `404`| `Color Vision — Design That Matters.` | **MISSING (`null`)** | 1 (`404`) | 20 | Returns proper HTTP 404 status. Carries `<meta name="robots" content="noindex">`. |

---

## C. On-Page SEO Findings

### 1. Title Tags Analysis
* **Homepage (`/`):** `"Color Vision — Design That Matters."`  
  *Length:* 36 characters (Well below Google's 55–60 char limit).  
  *Issue:* Does not communicate core business activities or target geographic region. Lacks high-intent search terms (e.g. `"UI/UX Design"`, `"Branding Studio"`, or `"Sri Lanka"`).
* **HTML Entity Leakage:**  
  Both `/about` (`About Us — Studio Story &amp; Founder | Color Vision`) and `/terms-and-conditions` (`Terms &amp; Conditions | Color Vision — Digital Design Studio`) contain unencoded raw HTML entities (`&amp;`) in the rendered `<title>` tag. Next.js metadata strings should use literal ampersands (`&`), which Next.js will format appropriately.
* **Launch & Duplicate Routes:**  
  Both `/launch` and `/main-website-page` do not define custom page metadata, defaulting to the root layout title `"Color Vision — Design That Matters."`.

### 2. Meta Descriptions Analysis
* **Homepage (`/`):** `"Color Vision is an independent design studio based in Sri Lanka, helping ambitious businesses turn ideas into clear brands, digital products, and meaningful experiences."` (171 characters — slightly above the optimal 155–160 character snippet threshold, risking mobile truncation).
* **Contact (`/contact`):** `"Have a project in mind? Contact Color Vision to discuss brand identity, UI/UX design, digital product design and creative design services."` (148 characters — optimal length, strong service coverage).
* **Case Study (`/work/elegant-ai-2`):** `"A clearer digital experience for AI-powered technology designed by Color Vision."` (82 characters — under-utilized snippet real estate; should include deliverables like UI/UX, Design Systems, and client industry).

### 3. Headings Structure (H1, H2, H3)
* **Single H1 Rule:**  
  - `/`, `/about`, `/contact`, `/work/elegant-ai-2`, `/privacy-policy`, and `/terms-and-conditions` all have exactly one `<h1>`.
  - `/launch` violates this by using two separate `<h1>` elements (`<h1>The View Is</h1>` and `<h1>Changing.</h1>`).
* **Heading Text Duplication in Raw HTML:**  
  In `Hero.tsx` and `AboutHero.tsx`, the `<h1>` wraps both an accessible `<span className="sr-only">` and the animated typewriter characters in `<div aria-hidden="true">`. Raw scrapers that ignore CSS/ARIA extract the text twice:
  > `"WE TRANSFORM IDEAS INTO EXPERIENCES.WE TRANSFORMIDEAS INTOEXPERIENCES."`
* **Heading Hierarchy & Visual Logic:**  
  - The homepage hierarchy descends logically from `<h1>` to `<h2>` (sections: Capabilities, Selected Work, Process, About, Testimonials, FAQ, Statement) down to `<h3>` (individual service and process step names).
  - On `/work/elegant-ai-2`, `<h3>` tags are used for footer navigation columns (`NAVIGATION`, `SOCIAL`, `CONTACT`), which is semantically inappropriate for site-wide navigation links.

### 4. Image Alt Attributes & Media Optimization
* Across the entire rendered website, **`100%` of existing `<img>` tags carry `alt` attributes** (0 missing alt tags found).
* Examples:
  - Header & Footer Logo: `alt="Color Vision"`
  - Founder Portrait: `alt="Dilshan Udawatta — Founder and Creative Director of Color Vision"`
* **Image Deficit on Case Studies:** `/work/elegant-ai-2` has **zero** portfolio screenshots or visual design deliverables. Case study readers see only raw text and an empty placeholder card.

### 5. Internal Links & Anchor Text
* **Broken Internal Link on Homepage Hero:**  
  The secondary CTA button `"GET IN TOUCH"` links to `/contact-us`, throwing an **`HTTP 404`**. It should link to `/contact`.
* **Empty Logo Anchor Text:**  
  The header and footer brand logo link has `<a href="/">` with no text or `aria-label`, relying entirely on the child `<img>` tag's `alt` attribute. While acceptable in HTML5, explicit `aria-label="Color Vision Home"` is recommended for assistive technology clarity.
* **Anchor Text Quality:**  
  Internal navigation links use clean, descriptive anchors (`Work`, `Services`, `About`, `Process`, `Contact`, `EXPLORE PORTFOLIO→`, `Related Agreement: Terms & Conditions →`).

---

## D. Technical SEO Findings

| Technical Factor | Status | Browser Observation | Codebase Finding |
| :--- | :---: | :--- | :--- |
| **`robots.txt`** | **PASS / CAUTION** | Accessible at `http://localhost:3000/robots.txt` | Disallows `/api/`, `/wp-admin/`, `/_next/`. **Missing:** Does not disallow `/launch` or `/main-website-page`. |
| **`sitemap.xml`** | **PASS** | Valid XML at `http://localhost:3000/sitemap.xml` | Lists 6 canonical routes (`/`, `/about`, `/contact`, `/privacy-policy`, `/terms-and-conditions`, `/work/elegant-ai-2`). |
| **Canonical Tags** | **FAIL** | Present on `/about`, `/contact`, `/privacy-policy`, `/terms-and-conditions`. | **MISSING on `/` (Homepage) and `/work/elegant-ai-2`!** |
| **Meta Robots** | **PASS / CAUTION** | Default index/follow on content pages; `noindex` on 404 page. | **Missing `noindex` on `/launch` and `/main-website-page`.** |
| **Open Graph Protocol** | **PARTIAL** | Basic `og:title`, `og:description`, `og:url` on `/about` and `/contact`. | **Homepage has NO OpenGraph tags. All routes lack `og:image`.** |
| **Twitter Cards** | **PARTIAL** | Basic `twitter:card` (`summary`) on secondary pages. | **Homepage has NO Twitter card. All routes lack `twitter:image`.** |
| **JSON-LD Schema** | **CRITICAL FAIL** | `0` JSON-LD tags found across all 9 inspected routes. | No `Organization`, `ProfessionalService`, `WebSite`, `WebPage`, `BreadcrumbList`, or `Person` schema. |
| **404 Behavior** | **PASS** | Returns HTTP status `404` with `<meta name="robots" content="noindex">`. | Default Next.js 404 handler functions properly. |
| **Redirects** | **CAUTION** | Trailing slash `/about/` does not 301 to `/about` (Next.js dev handles internally). | Need to verify `trailingSlash: false` consistency in `next.config.ts`. |
| **Mobile Viewport** | **PASS** | `<meta name="viewport" content="width=device-width, initial-scale=1">` present on all routes. | Standard Next.js responsive viewport configuration. |

---

## E. Performance Findings

*Note: The following measurements were captured in a local development runtime (`next dev` with webpack). In accordance with instructions, these are clearly identified as **lab/development measurements**, not production Core Web Vitals assessments.*

### 1. Browser Performance Timing & Resource Footprint
* **HTTP Responses:** All active routes responded with `HTTP 200` in < 25ms locally.
* **Network Payloads:**
  - `layout.css`: 1 single stylesheet loaded across all routes.
  - Core JS bundle: `webpack.js`, `main-app.js`, `app-pages-internals.js`, `layout.js`, and route-specific bundles.
  - Image delivery: Handled through `next/image` with WebP format and responsive `srcset` (`dilshan-udawatta.webp` rendered cleanly at 721x962 box).
* **Animation & Main-Thread Workload:**
  - **Lenis Smooth Scroll:** Synchronized with `gsap.ticker` via `gsap.ticker.add((time) => lenis.raf(time * 1000))`. The continuous ticker loop runs throughout user interaction. While smooth, it resists instantaneous scroll jumps and does not pause during idle periods.
  - **Custom Cursor:** Attaches `mousemove` listener on `window` and triggers `gsap.to(ring, ...)` on every mouse coordinate update. On `/launch`, two duplicate cursor layers run simultaneously.
  - **Zero-CLS Grid Stack:** The typewriter animation in `AboutHero.tsx` uses a CSS grid overlay where an invisible ghost layer reserves the exact dimensions of the full multi-line text (`invisible pointer-events-none col-start-1 row-start-1`). This successfully prevents Cumulative Layout Shift (CLS = 0) during typewriter playback.

---

## F. Accessibility Findings

| Severity | Issue | Page / Component | Evidence & User Impact |
| :--- | :--- | :--- | :--- |
| **HIGH** | **Ghost Focus Trap in Mobile Navigation** | Homepage (`/`) Header | Tabbing past `Contact` in the desktop header encounters **5 hidden focusable links** before reaching the Hero CTA. The closed mobile menu drawer lacks `inert` or `display: none`, confusing keyboard and screen-reader users. |
| **HIGH** | **Inaccessible / Unnamed H1** | About Us (`/about`) Hero | On initial load, the H1 headline is visually blank (only cursor rendered) and wraps text inside `<span aria-hidden="true">` with no `aria-label` on `<h1>`, leaving the page's primary heading unnamed in the accessibility tree. |
| **MEDIUM** | **Missing `<main>` Landmark** | `/work/elegant-ai-2` | `<article>` is rendered directly without an enclosing `<main id="main-content">` landmark, degrading landmark navigation for screen-reader users. |
| **MEDIUM** | **Color Contrast Deficit on Small Text** | Footer Navigation & Form Placeholders | Text color `#737680` on `#08090D` background yields a contrast ratio of **`4.37:1`**, falling slightly below WCAG 2.1 AA requirement of **`4.5:1`** for text under 18pt (used on 12px uppercase section headings `NAVIGATION`, `SOCIAL`, `CONTACT`). |
| **MEDIUM** | **Unrespected Reduced Motion Preference** | `SmoothScroll.tsx` & `CustomCursor.tsx` | Neither `SmoothScroll` nor `CustomCursor` check `(prefers-reduced-motion: reduce)`. Users with vestibular disorders who request reduced motion still experience forced smooth scrolling and cursor trailing. |
| **LOW** | **Multiple H1 Tags on Launch Route** | `/launch` | The launch teaser renders two sibling `<h1>` tags (`The View Is` and `Changing.`), violating the single H1 per page standard. |

---

## G. Content and Keyword Mapping

### 1. Sri Lanka-Focused Keyword Themes Evaluation

| Keyword Theme | Existing Page | Current Coverage | Missing Content / Gap | Target Landing Page | Search Intent | Cannibalization Risk |
| :--- | :---: | :---: | :--- | :---: | :---: | :---: |
| **UI UX design agency Sri Lanka** | `/`, `/about` | **Partial (Studio only)** | Word `"agency"` is completely missing (0x). No dedicated UI/UX landing page. | New `/services/ui-ux-design` or enhanced `/` | Commercial / Transactional | High between `/` and `/about` if both target generic studio terms. |
| **UI UX design services Sri Lanka** | `/`, `/about`, `/contact` | **Moderate** | Keywords appear disjointedly across services section, but never as an explicit heading phrase. | `/services/ui-ux-design` | Commercial | Low. |
| **Branding agency Sri Lanka** | `/` | **Weak** | Uses `"Brand Identity"` exclusively. Gerund `"Branding"` appears 0 times. `"Agency"` appears 0 times. | New `/services/brand-identity` | Commercial / Agency search | High with generic brand terms. |
| **Logo design Sri Lanka** | None | **ZERO (0 matches)** | `"Logo design"` and even the word `"logo"` appear 0 times in body copy. | New `/services/logo-design` or sub-service section | Transactional / Service | None currently (totally unserved). |
| **Brand identity design Sri Lanka** | `/`, `/about`, `/contact` | **Strong** | Terms exist across all primary pages. Mentioned in metadata and service lists. | `/` & `/services/brand-identity` | Informational / Commercial | Low. |
| **Graphic design agency Sri Lanka** | None | **ZERO (0 matches)** | Uses `"Visual Communication"` exclusively. `"Graphic design"` appears 0 times. | New `/services/graphic-design` | Commercial / Search intent mismatch | None currently. |
| **Web design agency Sri Lanka** | `/`, `/about` | **Moderate** | `"Web design"` appears 5 times on `/`. `"Agency"` appears 0 times. No dedicated web case study. | New `/services/web-design` | Commercial | Moderate. |
| **Digital product design Sri Lanka** | `/`, `/about`, `/work/elegant-ai-2` | **Strong** | Prominently featured in hero copy, service cards, and `Elegant AI` case study. | `/work/elegant-ai-2` & `/services/digital-product-design` | Commercial / Portfolio | Low. |
| **Packaging design Sri Lanka** | `/` | **Weak** | `"Packaging"` mentioned only 3 times in generic list; no case studies or detailed copy. | New `/services/packaging-design` | Commercial | Low. |

### 2. International Keyword Themes Evaluation

| Keyword Theme | Existing Page | Current Coverage | Missing Content / Gap | Target Landing Page | Search Intent |
| :--- | :---: | :---: | :--- | :---: | :---: |
| **UI UX design studio** | `/`, `/about` | **High** | `"UI/UX"` + `"Design Studio"` both appear frequently. Natural semantic alignment. | `/` | Commercial / Studio Discovery |
| **Digital product design agency** | `/` | **Weak** | Uses `"digital product design studio"`. Lacks `"agency"` phrasing. | `/` & `/work/[slug]` | Commercial |
| **Brand identity design studio** | `/`, `/about` | **High** | Excellent semantic match with Color Vision's primary positioning copy. | `/` | Commercial |
| **Logo and branding agency** | None | **Weak** | Completely lacks `"logo"` and `"branding agency"` phrasing. | `/services/brand-identity` | Commercial |
| **Creative design agency** | `/about` | **Weak** | Uses `"creative design studio"`. | `/about` | Commercial |
| **Web and digital experience design**| `/`, `/about` | **High** | Phrasing `"turn ideas into digital experiences"` matches well. | `/` & `/work/[slug]` | Informational / Commercial |
| **Startup branding agency** | `/about` | **Weak** | Founder bio mentions partnering with startups, but no dedicated startup messaging or packages exist. | New `/startups` or `/services/brand-identity` | Commercial / High-value lead |

---

## H. Business Content Integrity & Authenticity Review

In accordance with Section 8 requirements, the rendered website content was inspected for placeholder tokens, unverified claims, and mock assets:

### 1. Testimonial Authenticity Flags (Homepage)
* **Job Titles Substituted for Client Names:**  
  All 6 testimonial cards on the homepage display generic job titles as the primary author:
  - `"Head of Product"`
  - `"Managing Director"`
  - `"VP of Engineering"`
  - `"Founder & CEO"`
  - `"Design Director"`
  - `"Client Partner"`
  None of the cards feature a real person's full name.
* **Placeholder Industry Names as Companies:**  
  The company names listed under testimonials are generic industry categories:
  - `"CarePulse Health Technologies"` (Fictional health tech)
  - `"CR Hospitality Group"` (Fictional hospitality)
  - `"Cloud Infrastructure Labs"` (Generic placeholder)
  - `"Consumer Goods & Retail"` (Pure category label, not a company name)
  - `"Digital Technology Group"` (Generic placeholder)
  - `"Fintech & Mobility Ecosystem"` (Pure category label, not a company name)
* **Missing Client Avatars:** `clientPhoto` is `null` across all 6 testimonials, rendering generic geometric avatar fallbacks.
* **Badges:** In development mode, the testimonial carousel displays visible `"DEMO"` badges on every card.

### 2. Phantom Project Citations
The homepage testimonials cite specific portfolio projects that do not exist on the website:
- Testimonial 1 cites: `06 — My Little Kevi Mobile` (Does not exist)
- Testimonial 3 cites: `03 — Enterprise Design System` (Does not exist)
- Testimonial 4 cites: `04 — Goodly Packaging & Web` (Does not exist)
- Testimonial 6 cites: `02 — Vehicle Service Platform` (Does not exist)

Only `01 — Elegant AI` exists as a published case study. This discrepancy will immediately be detected by sophisticated B2B clients and prospect buyers.

### 3. Case Study Deliverable Deficit (`/work/elegant-ai-2`)
* The `Strategic Direction` section displays a prominent dark rounded box with **no image, mockup, diagram, or UI screenshot**.
* Measurable outcome metrics (`42% Reduction in workflow completion time`, `3.8x Increase in daily active engagement`, `65% Lower onboarding drop-off`) are presented without contextual case study proof or visual client deliverables.

---

## I. Priority Issue Matrix

Findings are classified by launch severity:

| Priority | Issue ID | Affected Route / Component | Issue Description | SEO & User Impact | Recommended Solution |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **CRITICAL** | **ISS-01** | Homepage (`/`) Hero CTA | `"GET IN TOUCH"` button links to `/contact-us`, which returns **HTTP 404**. | Breaks primary homepage conversion funnel; damages crawl quality score. | Update CTA URL in Homepage Gutenberg Hero block or `Hero.tsx` to `/contact`. |
| **CRITICAL** | **ISS-02** | Homepage (`/`) & Case Studies | Missing `<link rel="canonical">` on `/` and `/work/[slug]`. | Search engines cannot resolve authoritative URL; risks indexation dilution. | Add explicit `alternates: { canonical: '/' }` in homepage metadata and dynamic canonical in `work/[slug]/page.tsx`. |
| **CRITICAL** | **ISS-03** | `/main-website-page` & `/launch` | Exposed duplicate and un-indexed utility routes without `noindex` or canonical tags. | Direct duplicate content penalty; search engines index duplicate versions of `/`. | Add 301 redirect from `/main-website-page` to `/`, or add `robots: { index: false }`; disallow in `robots.txt`. |
| **CRITICAL** | **ISS-04** | Site-wide | `0` JSON-LD Structured Data instances exist across the entire website. | Misses rich snippet eligibility, Google Knowledge Graph association, and local pack rankings. | Implement native JSON-LD schemas: `Organization`, `ProfessionalService`, `WebSite`, `WebPage`, and `Person`. |
| **HIGH** | **ISS-05** | Site-wide Social Meta | Open Graph (`og:image`) and Twitter (`twitter:image`) images are missing on all pages. | Social shares on LinkedIn, Slack, WhatsApp, and Twitter render blank gray cards without branding. | Configure branded default 1200x630 OG image in `RootLayout` and route-specific images. |
| **HIGH** | **ISS-06** | Site-wide Copy & Meta | Complete omission of `"agency"`, `"logo design"`, and `"graphic design"` keywords. | Fails to rank for the highest-volume commercial search queries in Sri Lanka and globally. | Integrate natural keyword variants into service descriptions, FAQs, metadata, and footer anchors. |
| **HIGH** | **ISS-07** | Homepage Testimonials | Demo testimonials with generic titles (`"Head of Product"`), placeholder companies, and phantom projects. | Destroys studio credibility and E-E-A-T signals during prospective client audits. | Replace with verified real client testimonials, real company names, and linked case studies. |
| **HIGH** | **ISS-08** | `/about` Hero H1 | Top H1 is visually blank on initial load (only cursor renders) and missing `aria-label`. | Degrades accessibility tree; creates visual blank space on initial view. | Fix typewriter initial state rendering and add accessible `aria-label` to `<h1>`. |
| **MEDIUM** | **ISS-09** | Header Navigation | Closed mobile menu drawer creates 5 invisible tab stops between navigation and hero. | Disrupts keyboard navigation for accessibility compliance. | Apply `inert` or `hidden` (or `display: none`) to mobile drawer when `isOpen === false`. |
| **MEDIUM** | **ISS-10** | Footer & Placeholders | Text color `#737680` on `#08090D` has contrast ratio of **4.37:1** (< 4.5:1 WCAG AA). | Sub-optimal readability for users with low vision; minor accessibility audit violation. | Adjust small text token from `#737680` to `#8E9098` (contrast ratio 6.07:1). |
| **MEDIUM** | **ISS-11** | Contact Form Labels | Form label duplicate text: `"Company / Brand Name (Optional) (Optional)"`. | Visual copy defect on primary inquiry form. | Remove hardcoded `(Optional)` in `ContactForm.tsx` when dynamic CMS label already includes it. |
| **MEDIUM** | **ISS-12** | Title Tag Formatting | Raw `&amp;` HTML entity in `/about` and `/terms-and-conditions` `<title>`. | Search engine SERPs display literal `&amp;` instead of clean ampersand `&`. | Use literal `&` in Next.js metadata title strings. |
| **LOW** | **ISS-13** | `/launch` Page Headings | Two `<h1>` elements rendered on single page (`The View Is` / `Changing.`). | Minor semantic heading hierarchy violation. | Combine into single `<h1>` with visual line breaks. |
| **LOW** | **ISS-14** | Motion Accessibility | `SmoothScroll` and `CustomCursor` ignore `prefers-reduced-motion`. | Inconveniences users requesting reduced motion. | Guard `Lenis` and `CustomCursor` initialization with `window.matchMedia('(prefers-reduced-motion: reduce)')`. |

---

## J. Recommended Implementation Roadmap

This roadmap organizes future implementation tasks in order of impact and dependency. **No implementation has been executed; all recommendations await user approval.**

### Phase 1: Pre-Launch Essentials (Must Fix Before Launch)
1. **Fix Broken Conversion URL:** Update the homepage hero secondary CTA destination from `/contact-us` to `/contact`.
2. **Implement Canonical Tags:** Add self-referencing canonical URLs to the Homepage (`/`), `/work/[slug]`, and all utility pages.
3. **Resolve Duplicate Routes:** Add a 301 redirect from `/main-website-page` &rarr; `/` and add `noindex, nofollow` to `/launch` and utility previews.
4. **Disallow Development & Teaser Routes in `robots.txt`:** Disallow `/launch`, `/main-website-page`, and `/preview/`.
5. **Restore Verified Social Proof:** Update homepage testimonials in WordPress CMS with authentic client names, verified companies, and published case study cross-links. Remove `[Demo Placeholder]` flags.

### Phase 2: On-Page SEO Improvements
1. **Optimize Title Tags:**
   - Update Homepage title to: `Color Vision — UI/UX Design & Brand Identity Studio Sri Lanka`.
   - Clean raw `&amp;` entities in `/about` and `/terms-and-conditions` title strings.
2. **Strategic Keyword Vocabulary Expansion:**
   - Naturally integrate `"agency"`, `"logo design"`, `"graphic design"`, and `"branding services"` into homepage service descriptions, About page philosophy copy, and FAQ answers.
   - Maintain Color Vision's refined design studio positioning while capturing agency-intent searchers.
3. **Enrich Meta Descriptions:**
   - Condense homepage meta description to 155 characters to prevent SERP truncation on mobile.
   - Expand `/work/elegant-ai-2` description to highlight deliverables (UI/UX, design system, artificial intelligence interface).
4. **Fix Contact Form Copy:** Remove duplicate `(Optional)` string in `ContactForm.tsx`.

### Phase 3: Technical SEO & Structured Data Improvements
1. **Implement JSON-LD Schemas:**
   - **`Organization` / `ProfessionalService` Schema:** Embed in RootLayout with studio name, logo URL, founding year (2024), founder (Dilshan Udawatta), Colombo address, Sri Lanka coordinates, contact points (`+94 76 142 8445`, `info@colorvision.lk`), and official social profile links.
   - **`WebSite` Schema:** With searchAction URL and publisher reference.
   - **`WebPage` / `AboutPage` / `ContactPage` Schema:** On respective pages.
   - **`BreadcrumbList` Schema:** On case studies (`Home > Work > Elegant AI`).
2. **Social Graph Image Assets:** Create and configure a branded 1200x630px Open Graph image (`/og-image.jpg`) in `RootLayout` and route-specific metadata.

### Phase 4: Performance & Accessibility Improvements
1. **Eliminate Ghost Focus Stops:** Add `inert` attribute or conditional rendering to the mobile menu drawer when closed.
2. **Fix About Hero H1 Visual Render:** Ensure the primary headline renders synchronously on initial paint and assign explicit `aria-label="Design with purpose. Create with intention."`.
3. **Elevate Color Contrast:** Transition small uppercase tokens from `#737680` to `#8E9098` for full WCAG 2.1 AA (4.5:1) compliance.
4. **Honor Reduced Motion:** Guard `Lenis` smooth scroll and `CustomCursor` initialization behind `prefers-reduced-motion` checks.

### Phase 5: Post-Launch SEO Growth & Content Expansion
1. **Dedicated Service Landing Pages:** As organic traffic grows, evaluate standalone landing pages for:
   - `/services/ui-ux-design`
   - `/services/brand-identity-design`
   - `/services/web-design`
   - `/services/design-systems`
2. **Portfolio Case Study Expansion:** Publish comprehensive case studies for the additional projects referenced in client feedback (`Vehicle Service Platform`, `Goodly Packaging`, `CarePulse Health Technologies`).
3. **Search Console & Analytics Integration:** Submit `https://colorvision.lk/sitemap.xml` to Google Search Console upon domain DNS propagation and monitor Core Web Vitals field data.

---

## Visual Evidence Artifacts

The following visual inspection evidence has been captured and archived in the artifacts directory:

- [seo-browser-inspection-step58.png](file:///Users/developer/.gemini/antigravity/brain/32765e3f-2cab-4038-83d3-51b971e8a8e5/seo-browser-inspection-step58.png) — *Chrome inspection of the Contact page form controls, direct channels, and layout.*
- Raw JSON Audit Data: `scratch/seo_audit_raw.json`
- Raw Keyword & Content Analysis: `scratch/keyword_content_analysis.json`
