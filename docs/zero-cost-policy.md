# COLOR VISION — MANDATORY ZERO-COST DEVELOPMENT POLICY

> **Effective Date:** November 2026  
> **Status:** Active & Enforced Across Entire Codebase  
> **Target:** 100% Free & Open-Source Headless WordPress Architecture  

---

## 1. CORE PRINCIPLE

Color Vision CMS development is strictly bound to a **$0 budget** for third-party services, premium plugins, paid APIs, and subscription-based development tools.

No architectural decision or code implementation may introduce a paid dependency, licence lock, or recurring subscription.

---

## 2. STRICTLY PROHIBITED PURCHASES & DEPENDENCIES

The following are strictly banned from being introduced into this project:

* ❌ **ACF Pro** (Flexible Content, Repeaters, Options Page)
* ❌ **Premium WordPress Plugins** (No paid extensions, addons, or pro tiers)
* ❌ **Paid Page Builders** (No Elementor Pro, Divi, Beaver Builder, etc.)
* ❌ **Paid API Subscriptions** (No paid translation, AI, or commercial media APIs)
* ❌ **Paid Webhook Services** (No Zapier, Make paid tiers, or paid WP Webhooks Pro)
* ❌ **Paid Headless CMS Platforms** (No Contentful, Sanity paid plans, Strapi Cloud, etc.)
* ❌ **Paid Development Tools** (No paid local dev environments or staging hosts)
* ❌ **Paid Hosting during Development** (Development and local testing must run entirely locally)

---

## 3. APPROVED ZERO-COST TECHNOLOGIES

| Capability | Approved Zero-Cost Technology | Licence / Cost |
| :--- | :--- | :--- |
| **Frontend Framework** | Next.js (App Router, Webpack/Turbopack, TypeScript) | MIT / Free |
| **Styling & Motion** | Tailwind CSS v4, GSAP, Lenis | Open Source / Free |
| **CMS Core** | WordPress Core (Self-hosted) | GPL v2 / Free |
| **Local Environment** | LocalWP (Desktop application for macOS) | Free Tier |
| **Entity Metadata** | Advanced Custom Fields (ACF Free) | GPL / Free |
| **API Transport** | WPGraphQL + WPGraphQL for ACF + WP REST API | GPL / Free |
| **Case-Study Builder** | Native Gutenberg Custom Blocks (`block.json` + attributes) | Native WordPress / Free |
| **Global Site Settings** | WordPress Core Settings API (`register_setting`) | Native WordPress / Free |
| **Repeaters** | Custom Post Types / Native Gutenberg InnerBlocks | Native WordPress / Free |
| **Image & Media** | WordPress Media Library + Next.js Image Optimization | Native WordPress / Free |
| **Cache Invalidation** | WordPress `save_post` Action Hook -> Next.js `/api/revalidate` | Custom PHP / Free |
| **Version Control** | Git + GitHub Free | Free Tier |

---

## 4. ARCHITECTURAL REPLACEMENTS SUMMARY

1. **ACF Pro Flexible Content → Custom Gutenberg Blocks:**
   The 12 case study block types are defined as native Gutenberg blocks with structured JSON attributes. They serialize directly into the WordPress post editor and map cleanly to Next.js `BlockRenderer.tsx`.
2. **ACF Pro Options Pages → WordPress Native Settings API:**
   Global studio settings (branding, contact information, social links, footer statement, copyright notice) are managed using WordPress core `register_setting` and `add_menu_page`, exposed via `GET /wp-json/colorvision/v1/settings` and WPGraphQL root queries.
3. **ACF Pro Repeaters → Custom Post Types & Gutenberg InnerBlocks:**
   Multi-item collections (Services, Testimonials, FAQs, Process Steps) are registered as dedicated Custom Post Types with display order controls. Repeatable bullet points within case studies use native Gutenberg list/inner blocks.
4. **Paid Webhook Plugins → Native `save_post` Hook:**
   Cache revalidation is dispatched asynchronously via `wp_remote_post` in theme `inc/webhooks.php`.

---

## 5. ENFORCEMENT & VERIFICATION RULES

* **Pre-Implementation Verification:** Before any package, library, or plugin recommendation is made, verify that it is 100% free under an open-source or unrestricted free tier.
* **No Silent Dependencies:** Never introduce an external service without confirming zero-cost operation.
* **Local Autonomy:** The website and CMS must build, test, and render completely offline without requiring active internet connectivity for paid licensing validation.
