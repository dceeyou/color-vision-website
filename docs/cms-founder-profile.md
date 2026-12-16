# Color Vision — Founder Profile CMS & Social Integration Guide

**Project:** Color Vision Creative Studio  
**Date:** November 28, 2026  
**Status:** Completed & Production Verified (`PASS`)  
**Zero-Cost Policy Adherence:** 100% Compliant ($0 Total Incurred)  
**Primary References:** `docs/wordpress-editor-repair-report.md`, `docs/zero-cost-policy.md`  

---

## 1. Overview & Refinements

In accordance with Color Vision's editorial design refinement, the Founder Profile section (`WordPress → Pages → About Us` &rarr; `about-founder` block) has been updated to remove legacy numeric metrics and replace them with verified professional social presence links.

### Key Refinements:
1. **Experience (Years) & Founded Year Metric Cards Removed:**
   - The numerical metrics `"8+ Years Experience"` and `"Founded 2024"` cards have been removed from the Founder Profile component.
   - Studio founding context is preserved within the Studio Story and narrative copy rather than isolated statistic widgets.
2. **Dynamic Social Profile Badges Added:**
   - 7 optional social profile fields added to CMS:
     - LinkedIn (`founder_linkedin`)
     - Behance (`founder_behance`)
     - WhatsApp (`founder_whatsapp`)
     - Facebook (`founder_facebook`)
     - Instagram (`founder_instagram`)
     - Dribbble (`founder_dribbble`)
     - Website (`founder_website`)
   - The frontend dynamically displays only platforms with non-empty URLs. If a social link is not set in WordPress, it is omitted with zero visual gaps.
3. **HTML Entity Decoding:**
   - The helper `decodeHtmlEntities()` has been implemented across the Founder Profile and About Us components, preventing raw entities (`&#8220;`, `&#8221;`, `&mdash;`, `&amp;`) from rendering in the browser.

---

## 2. CMS Field Structure

### ACF Free Group: `group_cv_founder_profile.json`
Location Rule: `[["post_type", "==", "page"], ["page_slug", "==", "about"]]`

| Field Label | Field Name | Type | Notes |
| :--- | :--- | :--- | :--- |
| **Founder Name** | `founder_name` | `text` | e.g. "Dilshan Udawatta" |
| **Founder Role** | `founder_role` | `text` | e.g. "Founder & Creative Director" |
| **Founder Location** | `founder_location` | `text` | e.g. "Colombo, Sri Lanka" |
| **Founder Biography** | `founder_bio` | `wysiwyg` / `textarea` | Multi-paragraph bio prose |
| **Founder Portrait** | `founder_portrait` | `image` | Portrait URL or media attachment |
| **LinkedIn Profile URL** | `founder_linkedin` | `url` | e.g. "https://linkedin.com/in/dilshanudawatta" |
| **Behance Profile URL** | `founder_behance` | `url` | e.g. "https://behance.net/dilshanudawatta" |
| **WhatsApp URL** | `founder_whatsapp` | `url` | e.g. "https://wa.me/94761428445" |
| **Facebook URL** | `founder_facebook` | `url` | Optional profile or page |
| **Instagram URL** | `founder_instagram` | `url` | Optional profile |
| **Dribbble Profile URL** | `founder_dribbble` | `url` | Optional portfolio |
| **Personal Website URL** | `founder_website` | `url` | Optional external website |

---

## 3. Gutenberg Block Architecture

- **Block Name:** `colorvision/about-founder`
- **Category:** `color-vision-about`
- **Attributes Registered:**
  - `eyebrow` (string, default: "THE PERSON BEHIND COLOR VISION")
  - `name` (string, default: "Dilshan Udawatta")
  - `role` (string, default: "Founder & Creative Director")
  - `location` (string, default: "Colombo, Sri Lanka")
  - `bio` (string)
  - `portraitUrl` (string, default: "/founder/dilshan-udawatta.webp")
  - `portraitAlt` (string, default: "Dilshan Udawatta — Founder and Creative Director of Color Vision")
  - `linkedinUrl` (string)
  - `behanceUrl` (string)
  - `whatsappUrl` (string)
  - `facebookUrl` (string)
  - `instagramUrl` (string)
  - `dribbbleUrl` (string)
  - `websiteUrl` (string)

---

## 4. Next.js Frontend Implementation

- **Component:** `src/components/about/FounderProfile.tsx`
- **Type Definitions:** `src/lib/about/types.ts`
- **Features:**
  - Responsive two-column layout: portrait on left (with subtle noise texture and border styling), biography and dynamic social links on right.
  - Interactive social pill buttons with Lucide `ArrowUpRight` icon, subtle orange hover accents, and accessible `aria-label` tags.
  - Safe HTML entity decoding via `decodeHtmlEntities()` for bio prose, name, and role.
