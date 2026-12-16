# Color Vision — Homepage Services CMS Migration & Architecture Guide

**Project:** Color Vision Creative Studio  
**Date:** November 28, 2026  
**Status:** Completed & Production Verified (`PASS`)  
**Zero-Cost Policy Adherence:** 100% Compliant ($0 Total Incurred)  

---

## 1. Overview & Architecture

The Color Vision Homepage Services presentation connects two decoupled CMS components into a unified headless interface:

1. **Homepage Section Container (`colorvision/home-services` Gutenberg Block):**
   - Editable on `WordPress → Pages → Home`.
   - Manages the section header, eyebrow, highlighted heading, supporting description, and section-level CTA (`ctaLabel`, `ctaUrl`).
   - Allows studio editors to reorder the Services section relative to other homepage sections or disable it via `isEnabled` toggle without data loss.

2. **Individual Studio Capabilities (`services` Custom Post Type):**
   - Managed under `WordPress → Services`.
   - Dedicated CPT with ACF Free fields for service number, short description, comprehensive offering breakdown, and visual ordering.
   - Synchronized across the homepage showcase, About Us capabilities breakdown, and project inquiry service dropdowns.

---

## 2. Field Structure & Schema

### Homepage Block: `colorvision/home-services`
- `eyebrow` (string): e.g. "WHAT WE DO"
- `heading` (string): e.g. "Capabilities built for clarity and impact"
- `description` (textarea): Supporting narrative describing studio core competencies
- `ctaLabel` (string): e.g. "LET'S DISCUSS YOUR PROJECT"
- `ctaUrl` (string): e.g. "/contact"
- **Highlighted Heading Controls:** `headingTextBefore`, `highlightedText`, `headingTextAfter`, `highlightStyle`, `highlightColor`, `enableUnderline`, `underlineColor`.

### Services CPT (`services`)
- `title`: Capability name (e.g., "Brand Identity", "UI/UX Design", "Digital Product Design")
- `menu_order`: Numerical display sorting (01 through 06)
- `service_number`: Formatted two-digit prefix (e.g., "01", "02")
- `short_description`: One-sentence overview for card layouts
- `deliverables`: Structured list of specific outputs

---

## 3. Headless Next.js Data Flow

1. **GraphQL Query (`getServices()` & `getHomepageSections()`):**
   - Next.js queries `services(first: 20, where: { orderby: { field: MENU_ORDER, order: ASC } })`.
   - Retrieves live service cards directly from WordPress.
2. **Resilient Fallback:**
   - If GraphQL service queries fail or return empty, Next.js falls back to curated studio capabilities in `src/lib/services.ts`.
3. **Contact Form Dropdown Sync:**
   - The service names in `services` CPT mirror the options rendered in `src/components/contact/ContactForm.tsx` and the `colorvision/contact-form` Gutenberg block.
