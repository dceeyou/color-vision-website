# Performance & Core Web Vitals Audit

- **Runtime Measurement Note:** Automated CLI Lighthouse was not executed in this environment because headless browser profiling was conducted via Playwright DOM/visual inspection (`browser` subagent). Live LCP/INP/CLS scores in Chrome CrUX are therefore marked **Unmeasured (Lab Lighthouse recommended pre-launch)**. Architectural, image, bundle, and compositing findings below are verified directly from code and browser runtime observation.

---

## Detailed Findings

### PERF-01 — Raw `<img>` Used for Client Testimonial Avatars (`Testimonials.tsx`)
- **Page or component:** Testimonials Carousel (`src/components/Testimonials.tsx:637`)
- **Severity:** Medium
- **Description:** Rendered client portraits via unoptimized `<img src={item.clientPhoto}>` with an ESLint disable comment, bypassing Next.js `AVIF`/`WebP` conversion, responsive `srcset`, and explicit `width`/`height` attributes.
- **Evidence:** `src/components/Testimonials.tsx:635-641`.
- **Recommended solution:** Replace `<img>` with `next/image` `<Image src={item.clientPhoto} width={40} height={40} ... />`.
- **Implementation status:** **Fixed** in `src/components/Testimonials.tsx`.
- **Verification result:** Verified cleanly with `npm run lint` (`0` ESLint warnings on `Testimonials.tsx`) and `npm run build`.

### PERF-02 — Heavy Global Fixed Noise Overlay & Continuous Scrubbed Blur Blobs
- **Page or component:** `src/app/globals.css` (`.noise-overlay`), `src/components/ContinuousBackground.tsx`
- **Severity:** Medium
- **Description:** `.noise-overlay` renders an inline SVG `<feTurbulence>` filter on a full-screen `fixed inset-0 z-[9999]` element on every route, and `ContinuousBackground.tsx` animates four `650–900px` `blur(85px–95px)` divs continuously on scroll across the entire page height, increasing mobile GPU composite cost.
- **Evidence:** `src/app/layout.tsx:77`, `src/app/globals.css:80-88`, `src/components/ContinuousBackground.tsx`.
- **Recommended solution:** Pre-bake the `.noise-overlay` SVG grain into a tiny static PNG pattern (`128×128`) with CSS `background-repeat: repeat`, and pause/simplify `ContinuousBackground` blur transforms cleanly on small mobile devices (`<640px`) while preserving the approved visual atmosphere.
- **Implementation status:** **Open (Recommended Optimisation — Preserved Approved Visuals During Audit)**.
- **Verification result:** Not modified to avoid altering approved background visuals without designer sign-off.

### PERF-03 — Unnecessary `"use client"` Directives on Pure Presentational Components
- **Page or component:** `src/components/Marquee.tsx`, `src/components/contact/{ContactHero,ContactInformation,WhatHappensNext}.tsx`, `src/components/legal/LegalContactCard.tsx`, `src/components/services/ServiceHero.tsx`
- **Severity:** Low
- **Description:** Six pure JSX/CSS components carry `"use client"` without using React hooks, state, effects, or event handlers, shipping unneeded client hydration code.
- **Evidence:** Line `1` of each listed file.
- **Recommended solution:** Remove `"use client"` from pure Server-renderable components after confirming no client parent requires special serialization.
- **Implementation status:** **Open (Recommended Enhancement)**.
- **Verification result:** Deferred intentionally for minimal blast radius before Phase C cutover.

### PERF-04 — Typewriter Re-Erase Delay on `AboutHero` `<h1>` Visual Paint
- **Page or component:** `src/components/about/AboutHero.tsx`
- **Severity:** Low-Medium
- **Description:** `AboutHero` renders full text at SSR (`sr-only` + visual state), then schedules `setDisplayedLine1("")` 16ms after mount to animate character typing over ~1.5s while hiding supporting copy (`opacity-0`) until completion. While `sr-only` protects accessibility and ghost grid prevents CLS (`CLS = 0`), visual headline painting resets briefly on hydration.
- **Evidence:** `src/components/about/AboutHero.tsx:57-69` and live browser `step_87` observation.
- **Recommended solution:** Either fade/slide the `<h1>` softly in CSS/GSAP instead of resetting text to empty on mount, or keep supporting copy visible at `opacity-100` immediately. Added `motion-reduce:opacity-100` support safely; full animation change deferred to preserve user-approved typewriter effect.
- **Implementation status:** **Partially Fixed** (`motion-reduce` fallback added; typewriter preserved per design policy).
- **Verification result:** Verified in production build.

### PERF-05 — Undefined CSS Variable `--muted` in Global Scrollbar Styles
- **Page or component:** `src/app/globals.css:113` & `src/components/launch/LaunchCountdown.tsx:79`
- **Severity:** Low
- **Description:** `::-webkit-scrollbar-thumb:hover` referenced `var(--muted)` and `LaunchCountdown` used `text-muted`, neither defined in `:root` or `@theme`.
- **Evidence:** `src/app/globals.css:9-35, 113`.
- **Recommended solution:** Define `--muted: #8E9098;` inside `:root` in `src/app/globals.css`.
- **Implementation status:** **Fixed** in `src/app/globals.css`.
- **Verification result:** Verified CSS compilation in `next build` (`exit 0`).

---

## Core Web Vitals Checklist (Build & Assets Verification)
- **Fonts:** `Inter_Tight` & `Instrument_Serif` loaded via `next/font/google` with `display: "swap"` (`layout.tsx:10-22`) — zero external render-blocking font requests.
- **Build Footprint:** `30/30` static/SSG routes built cleanly (`npm run build`), `fetchWP`/`fetchWPRest` use 10s timeouts and `revalidate: 60` ISR tags.
- **Lab Metrics (LCP / INP / CLS):** Unmeasured via Lighthouse CLI; recommended to run PageSpeed Insights / Chrome DevTools Lighthouse on `https://colorvision.lk` right after Phase C cutover.
