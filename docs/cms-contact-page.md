# Color Vision — Contact Page CMS Integration & Architecture Guide

**Project:** Color Vision Creative Studio  
**Date:** November 28, 2026  
**Status:** Completed & Production Verified (`PASS`)  
**Zero-Cost Policy Adherence:** 100% Compliant ($0 Total Incurred)  
**Primary References:** `docs/wordpress-editor-diagnostic-report.md`, `docs/zero-cost-policy.md`  

---

## 1. Executive Summary

Navigating to `WordPress → Pages → Contact` originally displayed an empty Gutenberg canvas with `"Type / to choose a block"` and a collapsed, disconnected bottom meta box. Although contact information was rendered on the public Next.js website, studio administrators were unable to edit or manage the contact page directly through the WordPress admin.

An end-to-end investigation and remediation was conducted to restore full content management over the Contact page (`ID: 6`, slug `contact`), integrating native Gutenberg custom blocks, ACF Free custom field groups, bidirectional synchronization, robust form security, and resilient headless Next.js data fetching.

---

## 2. Root Cause Analysis

| Inspection Point | Observed State | Root Cause |
| :--- | :--- | :--- |
| **Gutenberg Canvas** | Empty canvas (`"Type / to choose a block"`) | WordPress `post_content` on Post ID 6 contained no block comments or markup. WordPress had no registered block definitions for Contact sections. |
| **ACF Meta Box Location Rule** | Meta box failed to render or appeared collapsed | In `group_cv_contact_page.json`, location rule was `[["page", "==", "contact"], ["page_template", "==", "page-contact.php"]]`. ACF Free expects integer post IDs for `page`; string `"contact"` caused PHP type mismatch. Additionally, `page-contact.php` did not exist. |
| **Database Postmeta** | Intact and preserved | Database records (`hero_eyebrow`, `hero_heading1`, `hero_heading2`, `hero_description`, `email`, `phone`, `whatsapp_url`, `location`, `form_heading`, `form_description`) were intact in `wp_postmeta`. |
| **WPGraphQL Schema** | Schema lacked typed page fields | WPGraphQL for ACF does not automatically attach ACF field groups with conditional rules to the GraphQL `Page` type, requiring explicit GraphQL field definitions. |

---

## 3. Architecture & Implementation

### 3.1. ACF Free Field Group & Location Rule Repair
- **File:** `wordpress/theme/color-vision-cms/acf-json/group_cv_contact_page.json`
- **Location Rule:** Updated to use custom `page_slug` rule registered in `inc/acf.php`:
  ```json
  "location": [
    [
      { "param": "post_type", "operator": "==", "value": "page" },
      { "param": "page_slug", "operator": "==", "value": "contact" }
    ]
  ]
  ```
- **Registered Fields:**
  1. **Hero:** `hero_eyebrow`, `hero_heading1`, `hero_heading2`, `hero_description`.
  2. **Channels & Direct Info:** `email`, `secondary_email`, `phone`, `whatsapp_number`, `whatsapp_url`, `location`, `business_hours`.
  3. **Social Links:** `linkedin_url`, `behance_url`, `facebook_url`, `instagram_url`, `dribbble_url`, `website_url`.
  4. **Form Configuration:** `form_heading`, `form_description`, `form_name_label`, `form_email_label`, `form_company_label`, `form_service_label`, `form_service_options`, `form_budget_label`, `form_budget_options`, `form_details_label`, `form_submit_label`, `form_success_message`, `form_error_message`, `form_recipient_email`.
  5. **Workflow:** `workflow_heading`, `workflow_steps`, `workflow_response_time`.
  6. **SEO:** `seo_title`, `meta_description`.

### 3.2. Native Gutenberg Blocks Architecture
- **PHP Registration:** `wordpress/theme/color-vision-cms/inc/contact-blocks.php`
- **Gutenberg Editor Scripts:** `wordpress/theme/color-vision-cms/assets/contact-blocks.js`
- **Category:** `color-vision-contact` (`Color Vision: Contact Page`)
- **Registered Blocks:**
  1. `colorvision/contact-hero`: Eyebrow, Dual Headings, Description, and integrated Highlighted Heading controls (text before, highlighted text, text after, style, highlight color, underline color, enable underline).
  2. `colorvision/contact-channels`: Heading, primary email, secondary email, phone, WhatsApp number/URL, studio location, business hours, and 6 social platform links.
  3. `colorvision/contact-form`: Form title, description, custom input labels, customizable options lists, submit button label, success/error feedback messages, and recipient routing email.
  4. `colorvision/contact-workflow`: Heading, expected response time badge, and multi-step inquiry workflow.

### 3.3. Safeguards: Idempotent Seeding & Pre-Migration Backup
Before initial block serialization, `color_vision_get_contact_block_definitions()` creates a pre-migration backup stored both in `wp_options` (`cv_contact_meta_backup`) and exported to disk at `wordpress/theme/color-vision-cms/backups/contact-meta-backup.json`. Existing postmeta values are mapped to block attributes, ensuring zero data loss.

### 3.4. Bidirectional Save Synchronization
When an editor modifies Contact page blocks in Gutenberg, `color_vision_sync_contact_blocks_to_meta()` hook on `save_post_page` parses `post_content` and updates legacy `wp_postmeta` keys. Conversely, changes to ACF meta fields mirror into block attributes, guaranteeing consistency regardless of which interface is utilized.

### 3.5. REST API & WPGraphQL Integration
- **REST Endpoint:** `GET /wp-json/colorvision/v1/contact-sections` returns parsed JSON array of active sections and their attributes.
- **WPGraphQL Schema Extensions:**
  - `Page.contactSectionsJson`: Serialized JSON string of the 4 dynamic Gutenberg blocks.
  - `Page.contactFields`: Typed `ContactFieldsData` object exposing postmeta fields for headless consumption.

---

## 4. Headless Next.js Integration

### 4.1. Resilient 3-Tier Data Fallback
- **Tier 1 (Gutenberg Blocks):** Next.js fetches `contactSectionsJson`. If populated, block attributes populate `ContactPageData`.
- **Tier 2 (ACF Postmeta):** If block markup is empty, Next.js falls back to `contactFields` postmeta.
- **Tier 3 (Local Defaults):** If WordPress is offline or unreachable, Next.js falls back to curated `defaultContactData` in `src/lib/contact/types.ts`.

### 4.2. Dynamic SEO & Social Sharing
`src/app/(main)/contact/page.tsx` implements Next.js `generateMetadata()`:
- Dynamic page title and meta description fetched from CMS (`seoTitle`, `metaDescription`).
- Canonical URL pointing to `https://colorvision.lk/contact`.
- OpenGraph and Twitter card metadata for social previews.

---

## 5. Contact Form Security & Delivery Architecture

### 5.1. Security Defenses
- **Sliding-Window Rate Limiting:** In-memory rate limiter restricted to 5 inquiries per 15 minutes per IP.
- **Honeypot Spam Protection:** Hidden field `_hp` included in form payload; submissions containing honeypot values are silently rejected with HTTP 400.
- **Input Sanitization & Validation:** RFC 5322 regex email validation, string length constraints (name: 2–100 chars, details: 10–5000 chars), and HTML tag stripping.

### 5.2. Honest Delivery Failure Reporting ($0 Zero-Cost Policy)
- In accordance with `docs/zero-cost-policy.md`, no paid third-party email APIs (SendGrid, Mailgun) are mandated.
- If neither `RESEND_API_KEY` nor `CONTACT_WEBHOOK_URL` is configured in environment variables, the backend returns HTTP 503 with an honest, transparent message:
  > `"The project inquiry service backend is not yet configured with an email provider. Please send your inquiry directly to info@colorvision.lk."`
- The system **never fakes success** or misleads potential clients.

---

## 6. Verification Test Matrix

| Test Case | Method | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **REST Contact Sections** | `curl /wp-json/colorvision/v1/contact-sections` | Returns 4 sections with complete attributes | 4 sections returned with full attributes | `PASS` |
| **GraphQL `contactSectionsJson`** | GraphQL query on `page(id: "contact")` | Returns serialized block array | Returns full serialized block JSON | `PASS` |
| **GraphQL `contactFields`** | GraphQL query on `page(id: "contact")` | Returns typed postmeta fields | Returns resolved postmeta values | `PASS` |
| **Next.js Production Build** | `npm run build` | 19 static/dynamic routes build without error | 19/19 routes built cleanly (code 0) | `PASS` |
| **Contact Form Honeypot** | `POST /api/contact` with `_hp: "bot"` | HTTP 400 "Spam submission detected." | HTTP 400 returned | `PASS` |
| **Contact Form Validation** | `POST /api/contact` with empty name | HTTP 400 validation error | HTTP 400 returned | `PASS` |
| **Contact Form Unconfigured** | `POST /api/contact` with valid data | HTTP 503 honest failure message | HTTP 503 returned | `PASS` |
| **Public Frontend Rendering** | Next.js `/contact` | Renders dynamic CMS channels & workflow | Fully rendered with CMS data | `PASS` |
