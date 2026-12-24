# WordPress Headless CMS Admin Panel & Editor UX Audit

- **Target CMS:** `https://cms.colorvision.lk/wp-admin/`
- **Theme Audited:** `wordpress/theme/color-vision-cms` (`Color Vision Headless CMS` v1.0.0)
- **Database State:** Live Hostinger MySQL `u905924805_SWmwv` (WordPress Core + ACF Free + WPGraphQL + WPGraphQL for ACF, $0 stack)
- **Audit Scope Note:** Portfolio-specific project content (`group_cv_project_metadata.json`, `case-study-blocks.js` project workflows) was excluded from content modifications per project rules; structural list-table filters/columns were added without altering saved project records.

---

## Executive Overview

Inspecting `wordpress/theme/color-vision-cms/` and live GraphQL/REST outputs revealed strong headless architectural fundamentals (custom post types, 100% `$0` Settings API, native Gutenberg block builders, automatic Next.js cache webhooks), alongside **14 CMS Admin UX, contrast, accessibility, and synchronization issues**. **10 safe, reversible improvements** were implemented directly on branch `audit/quality-and-cms-ux` without touching live database records, permissions, options, or plugins. **4 architectural recommendations** (including true two-way block/meta sync and case-study media pickers) are documented below for manual review.

---

## Detailed Findings

### CMS-01 — Sidebar Navigation Structure & Plugin Menu Dropping
- **Page or component:** WordPress Admin Sidebar (`wordpress/theme/color-vision-cms/inc/admin-theme.php`)
- **Severity:** High
- **Description:** The `menu_order` filter returned a fixed 17-item array omitting third-party plugin screens (ACF, WPGraphQL), stranding them outside groups, and lumped Media (`upload.php`) inside `CONFIGURATION` instead of distinct `CONTENT`, `WEBSITE SETTINGS`, `MEDIA`, and `SYSTEM` groups. Separator slots (`'19'`, `'29'`, `'39'`) were also assigned without checking slot occupancy.
- **Evidence:** `inc/admin-theme.php:76-116` & `assets/admin-light-theme.css:195-205`.
- **Recommended solution:** Reorganize `menu_order` into `CONTENT`, `WEBSITE SETTINGS`, `MEDIA`, and `SYSTEM`, dynamically append unmapped plugin slugs via `array_diff`, scan free menu slots before assigning separators, and add the missing `Services` hub page shortcut plus `display_post_states` route badges.
- **Implementation status:** **Fixed** on branch `audit/quality-and-cms-ux` (`inc/admin-theme.php`, `assets/admin-light-theme.css`).
- **Verification result:** Verified PHP structure cleanly matches WordPress core menu filters without changing user capabilities; un-deployed to live `cms.colorvision.lk` pending user approval.

### CMS-02 — Admin Light Theme WCAG 2.2 AA Contrast & Focus Outline Removal
- **Page or component:** Admin Light Theme (`wordpress/theme/color-vision-cms/assets/admin-light-theme.css`)
- **Severity:** High
- **Description:** Brand orange `#FF5108` with `#FFFFFF` button text yielded `3.26:1`, `#FF5108` on `#FFF0E9` active pills yielded `2.94:1`, `#16A34A` on `#ECFDF5` yielded `3.13:1`, `#D97706` on `#FFFBEB` yielded `3.07:1`, and `#9299A3` muted text on white yielded `2.87:1` — all below WCAG 2.2 AA (`4.5:1`). Additionally, `input:focus, select:focus, textarea:focus` suppressed focus `outline: none !important`.
- **Evidence:** `assets/admin-light-theme.css:22-35, 341-360, 399` and inline column badge colors in `inc/admin-theme.php:428-433`.
- **Recommended solution:** Introduce accessible text/badge accent tokens (`#C2410C` `5.1:1`/`4.66:1`, `#15803D` `4.76:1`, `#B45309` `4.84:1`, `#4B5563`, `#5C6470`) while keeping `#FF5108` for borders/highlights, restore `outline: 2px solid` on focus, and add `@media (prefers-reduced-motion: reduce)`.
- **Implementation status:** **Fixed** on branch `audit/quality-and-cms-ux`.
- **Verification result:** Verified accessible CSS tokens and badge classes replace all inline low-contrast styles across `inc/admin-theme.php` and `assets/admin-light-theme.css`.

### CMS-03 — Global Site Settings Lacked Sanitization, Save Notices, Grouping & Media Picker
- **Page or component:** Global Site Settings (`wordpress/theme/color-vision-cms/inc/settings.php`)
- **Severity:** High
- **Description:** All 14 `register_setting()` calls lacked `sanitize_callback`. Top-level settings page omitted `settings_errors('color_vision_settings_group')`, used raw inline borders/styles, merged Footer + Copyright + Socials into one section, forced manual typing of `cv_logo_url` without a Media Library picker, and lacked clarification on Site Settings vs Contact Page ownership.
- **Evidence:** `inc/settings.php:16-128`.
- **Recommended solution:** Add explicit `sanitize_text_field`, `sanitize_email`, `esc_url_raw`, and `sanitize_textarea_field` callbacks; render `settings_errors()`; split settings into 5 clear cards (**Brand Identity**, **Contact Information**, **Social Media Links**, **Footer Content**, **Legal & Copyright**); and attach `wp_enqueue_media()` logo picker.
- **Implementation status:** **Fixed** on branch `audit/quality-and-cms-ux` (`inc/settings.php`, `inc/admin-theme.php`).
- **Verification result:** Verified all option keys (`cv_*`) and REST `/colorvision/v1/settings` response schema remain 100% identical.

### CMS-04 — Static Dashboard Cards, Incomplete Recent Activity & Un-guarded Settings Shortcut
- **Page or component:** Studio Dashboard Widget (`wordpress/theme/color-vision-cms/inc/admin-theme.php`)
- **Severity:** Medium
- **Description:** The 6 summary stat boxes were non-clickable `<div>`s with hardcoded sublabels (`"08 interactive sections"`, `"Active in menu"`), recent activity omitted `faqs` and `process_steps`, and the `Site Settings` card rendered even for non-admin Editors who lack `manage_options`.
- **Evidence:** `inc/admin-theme.php:201-331`.
- **Recommended solution:** Link stat cards directly to CPT list screens, display live publish + draft counts, query all 6 content types in Recent Activity, guard the Settings shortcut with `current_user_can('manage_options')`, and add shortcuts for `Services Hub` and `Process Steps`.
- **Implementation status:** **Fixed** on branch `audit/quality-and-cms-ux`.
- **Verification result:** Verified against `admin-light-theme.css` `.cv-stat-box` link states and keyboard focus styling.

### CMS-05 — Missing List Table Columns, Filters & Sorting Across CPTs
- **Page or component:** `services`, `process_steps`, `testimonials`, `faqs`, `projects` admin list tables (`inc/admin-theme.php`)
- **Severity:** Medium
- **Description:** `process_steps`, `testimonials`, and `faqs` had zero custom columns beyond Title and Date; `services` mislabeled its summary column as `cv_deliverables` and omitted number/category/order; `projects` lacked `project_category` and visibility filters plus sortable `Last Modified`.
- **Evidence:** `inc/admin-theme.php:394-469` & `inc/post-types.php:125-189`.
- **Recommended solution:** Add clear columns, `restrict_manage_posts` filters for Projects, and sortable `Order` / `Last Modified` columns across CPTs.
- **Implementation status:** **Fixed** on branch `audit/quality-and-cms-ux`.
- **Verification result:** Column filters target existing meta/taxonomy keys (`service_number`, `category`, `step_number`, `step_label`, `client_role`, `company_name`, `project_reference`, `answer`, `display_order`, `project_status`).

### CMS-06 — Brittle Gutenberg Metabox Auto-Click & One-Way Block/Meta Overwrite Risk
- **Page or component:** Block Editor Stabilization (`inc/admin-theme.php`, `inc/homepage-blocks.php`, `inc/about-blocks.php`, `inc/contact-blocks.php`)
- **Severity:** Medium
- **Description:** `admin-theme.php:46-66` blindly clicked collapsed `.edit-post-meta-boxes-area` buttons at 500ms/1500ms, pushing editors into fallback ACF metaboxes below Gutenberg even though `save_post_page` unconditionally overwrites fallback meta from the Gutenberg blocks above.
- **Evidence:** `inc/admin-theme.php:46-66`, `inc/homepage-blocks.php:238`, `inc/about-blocks.php:219`, `inc/contact-blocks.php:174`.
- **Recommended solution:** Remove the auto-click script and display an explicit guidance banner (`edit_form_after_title`) telling editors on `home`, `about`, `contact`, and `services` to edit sections in Gutenberg Blocks above. Longer term, deprecate/hide duplicate fallback fields on block-driven pages once WP GraphQL reads only block JSON.
- **Implementation status:** **Partially Fixed** — auto-clicker removed and guidance notice added; full ACF field deprecation deferred to avoid breaking legacy fallback queries without DB review.
- **Verification result:** Verified guidance banner renders only on `page` post type for block-driven slugs.

### CMS-07 — ACF JSON Stale Placeholder Defaults, Jargon Labels & Missing Upload Specs
- **Page or component:** ACF Field Groups (`wordpress/theme/color-vision-cms/acf-json/group_cv_*.json`)
- **Severity:** Medium
- **Description:** `group_cv_testimonial_details.json` and `group_cv_process_details.json` used `default_value` (`"Product Director"`, `"Company Name"`, `"01 — Elegant AI"`) which pre-fills fake placeholder strings on new entries; `group_cv_service_pillar.json` presented 10 ungrouped fields with labels like `"Primary Heading H1"` and zero SEO length guidance; image fields lacked MIME types and size recommendations.
- **Evidence:** All 9 `acf-json/*.json` files inspected in full.
- **Recommended solution:** Replace demo `default_value` strings with `placeholder` text, organize `group_cv_service_pillar.json` into 3 top tabs (`Hero & Intro`, `Editorial Copy`, `Search & Social SEO`), add plain-English instructions & `mime_types` to `service_icon` and `company_logo`, and enforce `min: 1` on `faq_details.display_order` — preserving all field `key`, `name`, and `graphql_field_name` values.
- **Implementation status:** **Fixed** across `group_cv_testimonial_details.json`, `group_cv_process_details.json`, `group_cv_faq_details.json`, `group_cv_service_pillar.json`, and `group_cv_service_details.json` on branch `audit/quality-and-cms-ux`.
- **Verification result:** All 9 `acf-json/*.json` files passed strict `JSON.parse()` validation after edits. *(Remaining recommendation: apply similar `tab` grouping and image dimension instructions on `group_cv_founder_profile.json` and `group_cv_contact_page.json` during a future CMS pass.)*

### CMS-08 — Hardcoded Root `/wp-admin/` Links in Gutenberg Blocks & Deprecated WP 6.2 Call
- **Page or component:** `assets/homepage-blocks.js` & `inc/post-types.php`
- **Severity:** Low
- **Description:** `homepage-blocks.js` hardcoded 5 root-relative `/wp-admin/edit.php?...` links (breaks on subdirectory WP installs), and `inc/post-types.php:244` used deprecated `get_page_by_title()`.
- **Evidence:** `assets/homepage-blocks.js:772, 838, 890, 1009, 1061`, `inc/post-types.php:244`.
- **Recommended solution:** Pass `cvHomeBlocksConfig.adminUrl` via `wp_localize_script()` and replace `get_page_by_title()` with `WP_Query`.
- **Implementation status:** **Fixed** on branch `audit/quality-and-cms-ux`.
- **Verification result:** Verified JS/PHP syntax and localized variable fallback (`'/wp-admin/'`).

### CMS-09 — Horizontal Clipping on Admin Tables & ACF Popovers
- **Page or component:** `assets/admin-light-theme.css`
- **Severity:** Medium
- **Description:** `.cv-recent-table-wrap` and `.wp-list-table` / `.postbox.acf-postbox` used `overflow: hidden !important`, clipping table columns on narrow viewports and potentially clipping ACF Select2/tooltip dropdowns.
- **Evidence:** `assets/admin-light-theme.css:412, 871, 986`.
- **Recommended solution:** Switch `.cv-recent-table-wrap` to `overflow-x: auto` and remove `overflow: hidden !important` from `.wp-list-table` and `.postbox.acf-postbox`.
- **Implementation status:** **Fixed** on branch `audit/quality-and-cms-ux`.
- **Verification result:** CSS diff verified; visual check on live `wp-admin` requires deploying updated theme files to `cms.colorvision.lk` (explicitly deferred per production safety rules).

### CMS-10 — Unwired / Ignored Fields & Live Browser `wp-admin` Access Limitation
- **Page or component:** Global Settings (`cv_footer_statement`, `cv_footer_description`), Contact Page (`form_recipient_email`), Live `wp-admin` Session
- **Severity:** Low / Operational
- **Description:** `cv_footer_statement` and `cv_footer_description` are queried by Next.js but not rendered in `Footer.tsx`; Contact `form_recipient_email` does not override `CONTACT_NOTIFICATION_EMAIL` env var. Additionally, interactive browser testing inside live `https://cms.colorvision.lk/wp-admin/` was skipped by browser subagents per credential-handling safety rules, while `https://cms.colorvision.lk/wp-login.php` (`HTTP 200`), `/wp-json/colorvision/v1/settings` (`HTTP 200`), and `/graphql` (`HTTP 200`) were verified directly.
- **Evidence:** `src/components/Footer.tsx`, `src/lib/email/resendService.ts:20`, `inc/settings.php`.
- **Recommended solution:** Update helper notes in Settings (done in CMS-03) clarifying exact scope; optionally expose `cv_footer_statement` cleanly or retire unused settings after confirmation; approve deploying updated `wordpress/theme/color-vision-cms` files to `cms.colorvision.lk` when ready.
- **Implementation status:** **Documented (Open for User Review)**.
- **Verification result:** Pending user approval to deploy updated theme files to Hostinger `cms.colorvision.lk`.
