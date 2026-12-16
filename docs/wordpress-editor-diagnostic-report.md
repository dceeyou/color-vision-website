# COLOR VISION — WORDPRESS CMS EDITOR DIAGNOSTIC REPORT
**Project:** Color Vision Studio Website & Headless WordPress CMS  
**Date:** November 28, 2026  
**Auditor:** Antigravity Engineering Team  
**Status:** Complete Diagnostic & Remediation Architecture  
**Policy Compliance:** $0 Zero-Cost Development Policy (`docs/zero-cost-policy.md`)

---

## 1. Executive Summary

A comprehensive forensic audit of the WordPress CMS and Next.js frontend integration was conducted to diagnose two critical editor defects reported by the editorial team:

1. **Issue 01 — About Us Page Editor Appears Empty:**  
   Navigating to `WordPress → Pages → About Us` (`post.php?post=5&action=edit`) loads a blank Gutenberg canvas displaying only the page title `About Us` and `"Type / to choose a block"`. The expected visual blocks and ACF fields (Page Introduction, CTAs, Studio Information, Founder Profile, Design Philosophy, and SEO settings) are entirely absent from the editor, despite the Next.js frontend (`/about`) rendering data successfully.

2. **Issue 02 — New Project Editor Appears Empty:**  
   Navigating to `WordPress → Projects → Add New Project` (`post-new.php?post_type=projects`) loads a blank Gutenberg canvas without pre-scaffolded case-study blocks. Furthermore, the Advanced Custom Fields (ACF) "Project Specification & Metadata" box is located in WordPress's bottom split-pane meta box drawer, which is collapsed by default in modern WordPress Gutenberg, rendering the custom fields occluded and virtually invisible to editors.

This report documents the exact root causes, current vs. target state, a complete field and block mapping matrix, and the technical remediation plan to permanently resolve both issues without overwriting existing content, redesigning the frontend, or introducing paid plugins.

---

## 2. Issue 01 Root Cause Analysis: About Us Page Editor

### 2.1 Investigation Findings
Live inspection of the WordPress admin (`http://colorvision.local/wp-admin/post.php?post=5&action=edit`) revealed:
- **Editor Canvas:** Contains 0 blocks in List View. `post_content` in the database is empty (`""`).
- **Sidebar Panels:** Displays only default WordPress core document settings (`Featured image`, `Status: Published`, `Publish Date`, `Slug: about`, `Author`, `Discussion`, `Parent`, `Move to trash`).
- **Meta Boxes:** 0 meta boxes are rendered. ACF postbox count is `0`.
- **Console / Network:** 0 JavaScript errors; 0 failed network requests.

### 2.2 Forensic Root Cause 1: ACF Field Group Location Rule Failure
In `wordpress/theme/color-vision-cms/acf-json/group_cv_founder_profile.json`, the field group `group_cv_founder_profile` ("About Page & Founder Profile") specifies the following location rules:
```json
"location": [
  [
    {
      "param": "page",
      "operator": "==",
      "value": "about"
    }
  ],
  [
    {
      "param": "page_template",
      "operator": "==",
      "value": "page-about.php"
    }
  ]
]
```

**Why this fails:**
1. In ACF Free (`class-acf-location-page.php`), the `page` parameter matches against the numeric post ID:
   ```php
   $result = ( $post_id == (int) $rule['value'] );
   ```
   In PHP 8+, `(int)"about"` evaluates strictly to integer `0`. The About page has post ID `5`. Because `5 == 0` evaluates to `false`, ACF never matches the post.
2. The secondary rule checks `page_template == "page-about.php"`. The theme has no `page-about.php` file, and Page 5 has no custom template assigned (`template: ""`).
3. Consequently, ACF concludes that this field group does not belong on Page 5, and the entire meta box is omitted from the DOM.

### 2.3 Forensic Root Cause 2: Missing Gutenberg Custom Blocks for About Us
When the homepage CMS was modernized to native Gutenberg custom blocks (`colorvision/home-hero`, `colorvision/home-services`, etc.), the About Us page was left without dedicated Gutenberg block counterparts.
- The Next.js frontend (`src/app/(main)/about/page.tsx`) queries WPGraphQL:
  ```graphql
  query AboutPage {
    page(id: "about", idType: URI) {
      aboutFields {
        heroEyebrow
        heroHeading1
        heroHeading2
        heroDescription
        storyHeading
        storyHighlight
        storyParagraphs
        founderName
        founderRole
        founderLocation
        founderExperienceYears
        founderFoundedDate
        founderBio
        founderPortrait { sourceUrl altText }
      }
    }
  }
  ```
- Because these values exist in `wp_postmeta` (persisted previously or seeded via WP-CLI), the frontend displays them. If any field is empty, it falls back to `defaultAboutData`.
- However, because Gutenberg only reads and writes `post_content` by default, an editor opening `WordPress → Pages → About Us` sees a completely empty canvas with no blocks.

---

## 3. Issue 02 Root Cause Analysis: New Project Case-Study Builder

### 3.1 Investigation Findings
Live inspection of `WordPress → Projects → Add New Project` (`post-new.php?post_type=projects`) revealed:
- **Gutenberg Canvas:** Completely empty (`Add title`, `Type / to choose a block`). 0 pre-populated blocks.
- **Block Inserter (`+`):** All 12 custom case-study blocks (`CV — Rich Text`, `Single Image`, `Full-Width Image`, `Image Gallery`, `Video Showcase`, `Motion & Animation`, `Before / After`, `Two-Column Content`, `Statistics & Metrics`, `Quote / Testimonial`, `Project Metadata Specs`, `Spacer & Divider`) ARE correctly registered in `inc/blocks.php` and `assets/case-study-blocks.js` under the `Color Vision Case Study` category.
- **ACF Meta Box:** The field group `group_cv_project_metadata` ("Project Specification & Metadata") IS registered for `post_type == "projects"`, but it renders inside WordPress's bottom meta box drawer (`.edit-post-meta-boxes-area`), which WordPress Gutenberg initializes in a collapsed state (`Meta Boxes ⌄`).

### 3.2 Forensic Root Cause 1: Lack of a Default Post Type Template
In `inc/post-types.php`, `register_post_type('projects', ...)` registers the custom post type with `supports => ['title', 'editor', 'thumbnail', 'excerpt', 'custom-fields', 'revisions']`, but does NOT define a `'template'` array.
- In WordPress, when a post type has no block template, creating a new post initializes `post_content` as an empty canvas.
- By contrast, existing Project 66 (`post=66`, `elegant-ai-2`) displays 7 structured blocks in the canvas because they were previously inserted and saved into its `post_content`.
- Without a registered block template, new projects force the editor to manually discover and assemble 12 separate blocks from scratch every time.

### 3.3 Forensic Root Cause 2: Collapsed Meta Box Split-Pane
In `group_cv_project_metadata.json`, `"position": "normal"`.
- Modern Gutenberg places `"normal"` meta boxes in a separate split-pane tray below the iframe canvas.
- By default, WordPress collapses this tray into a subtle bottom strip with a small chevron (`Meta Boxes ⌄`) and an overlapping resize separator handle.
- Editors navigating to `Add New Project` look at the central canvas and sidebar; because the bottom drawer is collapsed, the 17 critical project metadata fields appear missing.

---

## 4. Current State vs. Target State

| Dimension | Current State | Target State |
| :--- | :--- | :--- |
| **About Us Editor Canvas** | Completely empty canvas (`post_content` = `""`). | Pre-scaffolded visual Gutenberg blocks for Intro, Story, Philosophy, Founder, and CTA with live dark-theme styling. |
| **About Us ACF Meta Box** | Hidden / Unmatched due to `(int)"about" == 0` bug. | Resolved: dynamic slug & post ID matching via ACF PHP filter; meta box rendered and visible. |
| **About Us Data Sync** | Split: DB postmeta exists, but no block attributes exist. | Bidirectional synchronization: Gutenberg block attributes auto-sync to ACF postmeta on save. |
| **New Project Canvas** | Empty canvas ("Type / to choose a block"). | Automatically pre-scaffolded with standard 7-block case-study starter template (`Rich Text`, `Project Metadata`, `Spacer`, `Two-Column`, `Statistics`, `Quote`, `Spacer`). |
| **New Project 12 Blocks** | Hidden inside block inserter menu; not in canvas. | Available directly in canvas on new project creation; full 12-block builder available via inserter. |
| **Project Metadata Box** | Collapsed/occluded at bottom of window in meta box drawer. | Prominently styled and auto-expanded with dedicated light-theme visual card container. |
| **Zero-Cost Policy** | 100% compliant ($0 spent). | 100% compliant ($0 spent, native WordPress APIs & Gutenberg). |

---

## 5. Field & Block Mapping Matrix

### 5.1 About Us Page Structure

| Section / Block | Editor Controls / Fields | ACF / Post Meta Key | GraphQL / REST Property | Frontend Component |
| :--- | :--- | :--- | :--- | :--- |
| **01 Intro / Hero** | Eyebrow, Heading Line 1, Heading Line 2, Highlight Word, Highlight Style, Highlight Color, Enable Underline, Description, Primary CTA Label, Primary CTA URL, Secondary CTA Label, Secondary CTA URL | `hero_eyebrow`<br>`hero_heading1`<br>`hero_heading2`<br>`hero_highlighted_text`<br>`hero_highlight_style`<br>`hero_highlight_color`<br>`hero_enable_underline`<br>`hero_description`<br>`hero_primary_cta_label`<br>`hero_primary_cta_url`<br>`hero_secondary_cta_label`<br>`hero_secondary_cta_url` | `aboutFields.heroEyebrow`<br>`aboutFields.heroHeading1`<br>`aboutFields.heroHeading2`<br>`aboutFields.heroDescription`<br>`aboutFields.heroCta*` | `src/components/about/AboutHero.tsx`<br>`src/components/ui/HighlightedHeading.tsx` |
| **02 Studio Story** | Eyebrow, Story Heading, Highlight Statement, Body Paragraphs (multi-paragraph) | `story_heading`<br>`story_highlight`<br>`story_paragraphs` | `aboutFields.storyHeading`<br>`aboutFields.storyHighlight`<br>`aboutFields.storyParagraphs` | `src/components/about/StudioStory.tsx` |
| **03 Philosophy** | Eyebrow, Heading, Philosophy Pillars (3 principles: Clarity, Purpose, Craft) | `philosophy_eyebrow`<br>`philosophy_heading`<br>`philosophy_pillars` | `aboutFields.philosophy*` | `src/components/about/StudioPhilosophy.tsx` |
| **04 Founder Profile** | Name, Role, Location, Experience Years, Founded Date, Biography (WYSIWYG/Text), Portrait Image (Media picker) | `founder_name`<br>`founder_role`<br>`founder_location`<br>`founder_experience_years`<br>`founder_founded_date`<br>`founder_bio`<br>`founder_portrait` | `aboutFields.founderName`<br>`aboutFields.founderRole`<br>`aboutFields.founderLocation`<br>`aboutFields.founderExperienceYears`<br>`aboutFields.founderFoundedDate`<br>`aboutFields.founderBio`<br>`aboutFields.founderPortrait` | `src/components/about/FounderProfile.tsx` |
| **05 Founder Quote** | Quote Line 1, Highlight Text, Quote Line 2, Supporting Text | `founder_quote_line1`<br>`founder_quote_highlight`<br>`founder_quote_line2`<br>`founder_quote_supporting` | `aboutFields.founderQuoteLine1`<br>`aboutFields.founderQuoteHighlight`<br>`aboutFields.founderQuoteLine2`<br>`aboutFields.founderQuoteSupporting` | `src/components/about/FounderQuote.tsx` |
| **06 Studio CTA** | Heading, Description, CTA Button Label, CTA Button URL | `about_cta_heading`<br>`about_cta_description`<br>`about_cta_label`<br>`about_cta_url` | `aboutFields.ctaHeading`<br>`aboutFields.ctaDescription` | `src/components/about/AboutCTA.tsx` |

### 5.2 Projects Custom Post Type & 12 Case-Study Blocks

| Block Slug | Label | Core Attributes / Fields | Next.js Normalized Type |
| :--- | :--- | :--- | :--- |
| `colorvision/rich-text` | CV — Rich Text | `eyebrow`, `heading`, `subheading`, `body`, `bullets`, `alignment` | `rich-text` |
| `colorvision/single-image` | CV — Single Image | `imageUrl`, `altText`, `caption`, `aspectRatio`, `roundedCorners`, `shadow` | `single-image` |
| `colorvision/full-width-image` | CV — Full-Width Image | `imageUrl`, `altText`, `caption`, `height` | `full-width-image` |
| `colorvision/gallery` | CV — Image Gallery | `images` (array), `columns`, `gap`, `captions` | `gallery` |
| `colorvision/video` | CV — Video Showcase | `videoUrl`, `posterUrl`, `caption`, `autoplay`, `loop` | `video` |
| `colorvision/animation` | CV — Motion & Animation | `animationUrl`, `fallbackImage`, `caption`, `loop` | `animation` |
| `colorvision/before-after` | CV — Before / After | `beforeImage`, `afterImage`, `beforeLabel`, `afterLabel`, `caption` | `before-after` |
| `colorvision/two-column` | CV — Two-Column Content | `layout`, `eyebrow`, `heading`, `leftTitle`, `leftBody`, `rightTitle`, `rightBody`, `mediaUrl`, `mediaAlt` | `two-column` |
| `colorvision/statistics` | CV — Statistics & Metrics | `eyebrow`, `heading`, `metrics` (Value \| Label \| Desc) | `statistics` |
| `colorvision/quote` | CV — Quote / Testimonial | `quote`, `author`, `role`, `company`, `avatarUrl` | `quote` |
| `colorvision/project-metadata` | CV — Project Metadata Specs | `client`, `industry`, `year`, `duration`, `services`, `tools`, `liveUrl` | `project-metadata` |
| `colorvision/spacer-divider` | CV — Spacer & Divider | `spacing`, `showDivider` | `spacer-divider` |

---

## 6. Technical Remediation Plan

### Step 1: Repair ACF Location Rule & Match Logic
1. Update `acf-json/group_cv_founder_profile.json` to change the location rule to match page ID `5` and post type `page`.
2. Implement a dynamic PHP filter `acf/location/rule_match/page` in `inc/acf.php`:
   - Match by post slug `about` or post ID `5` dynamically, ensuring stability across environment migrations.
3. Keep `position: "normal"` and enhance admin styling to guarantee immediate visibility.

### Step 2: Register Native Gutenberg Blocks for About Us & Bidirectional Sync
1. In `inc/about-blocks.php` and `assets/about-blocks.js`:
   - Register native Gutenberg blocks:
     - `colorvision/about-hero` (with reusable Highlighted Heading controls)
     - `colorvision/about-story`
     - `colorvision/about-philosophy`
     - `colorvision/about-founder`
     - `colorvision/about-quote`
     - `colorvision/about-cta`
2. Add a `save_post_page` action hook in PHP:
   - When the About page is saved, extract block attributes from `post_content` and update the corresponding `wp_postmeta` keys.
   - When ACF fields are updated, sync back to block attributes if present.
3. Pre-populate Page 5's `post_content` in WordPress with the structured blocks if currently empty, preserving existing database values.

### Step 3: Scaffold New Project Block Template & Enhance Meta Box UI
1. In `inc/post-types.php`:
   - Register a default `'template'` on `register_post_type('projects')`:
     - `colorvision/rich-text` (The Challenge / Project Overview)
     - `colorvision/project-metadata` (Specs & Metadata)
     - `colorvision/spacer-divider` (Divider line)
     - `colorvision/two-column` (Strategic Direction / Design Solution)
     - `colorvision/statistics` (Key Metrics & Outcomes)
     - `colorvision/quote` (Client Testimonial)
     - `colorvision/spacer-divider` (Divider line)
   - Set `'template_lock' => false` so editors are free to reorder, add other blocks from the 12-block library, or remove blocks.
2. In `assets/admin-light-theme.css`:
   - Enhance the bottom meta box split-pane styling:
     - Ensure the Meta Boxes bar has prominent visual cues, clear typography, and a prominent badge for `Project Specification & Metadata`.
     - Inject an inline admin script ensuring the meta box drawer is opened by default when creating a new project.

### Step 4: Synchronize Next.js Frontend & TypeScript Verification
1. Verify `getAboutPage()` in `src/lib/wordpress/api.ts` maps all fields smoothly from GraphQL/REST.
2. Verify Next.js routes `/about` and `/work/elegant-ai-2`.
3. Execute `npx tsc --noEmit` and `npm run build` to verify clean compilation with zero warnings or errors.

---

## 7. Approval & Sign-Off

The root causes have been isolated with forensic evidence. Implementation will strictly adhere to the $0 development policy and preserve all existing database records and public website styling.
