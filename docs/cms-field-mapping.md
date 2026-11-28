# COLOR VISION — CMS FIELD MAPPING & ZERO-COST ARCHITECTURE

This document defines how all Color Vision content is mapped between WordPress (using **ACF Free** + **Native Gutenberg Blocks** + **Core Settings API**) and the Next.js TypeScript interfaces.

---

## 1. ARCHITECTURAL STRATEGY: ACF PRO REPLACEMENTS

| Feature Requirement | Traditional Paid Approach | Color Vision Zero-Cost Approach | Status |
| :--- | :--- | :--- | :--- |
| **Global Site Settings** | ACF Pro Options Page | **WordPress Core Settings API** + REST endpoint (`/wp-json/colorvision/v1/settings`) + WPGraphQL `siteSettings` root field. | Implemented in `inc/settings.php` and `inc/graphql.php`. |
| **Custom Post Types** | CPT UI or paid tools | **Native PHP `register_post_type`** in theme (`inc/post-types.php`) with WPGraphQL and REST API enabled. | Implemented in `inc/post-types.php`. |
| **12 Case-Study Blocks** | ACF Pro Flexible Content | **Gutenberg Custom Blocks / Structured Block Markup** in post editor (`inc/blocks.php`), parsed by Next.js adapter. | Implemented in `inc/blocks.php` and `assets/case-study-blocks.js`. |
| **Page & Entity Metadata** | ACF Pro Fields | **ACF Free Fields** (Text, Textarea, Wysiwyg, Select, Image, True/False). | Ready for Phase 2 import. |
| **On-Demand Cache Purging**| Paid WP Webhook Pro | **Native `save_post` Hook** in `inc/webhooks.php` dispatching to Next.js `/api/revalidate`. | Implemented in `inc/webhooks.php`. |

---

## 2. CUSTOM POST TYPES & ACF FREE FIELD MAPPINGS

### 2.1 Portfolio Projects (`projects`)
* **WordPress Post Type:** `projects`
* **Next.js Interface:** `Project` ([`src/lib/wordpress/types.ts`](file:///Users/developer/.gemini/antigravity/scratch/color-vision-next/src/lib/wordpress/types.ts)) and `CaseStudyProject` ([`src/lib/types/caseStudy.ts`](file:///Users/developer/.gemini/antigravity/scratch/color-vision-next/src/lib/types/caseStudy.ts))

| WordPress Field | Field Type (ACF Free / Core) | Next.js Property | Notes |
| :--- | :--- | :--- | :--- |
| `post_title` | Core Post Title | `title` | e.g., "Elegant AI" |
| `post_name` | Core Slug | `slug` | e.g., "elegant-ai" |
| `_thumbnail_id` | Core Featured Image | `heroImage` / `thumbnailImage` | Returned as Image Object |
| `project_subtitle` | ACF Text | `subtitle` | Short line under title |
| `short_description` | ACF Textarea | `shortDescription` | Summary in project grids |
| `full_description` | ACF Wysiwyg / Textarea | `fullDescription` | Full overview paragraph |
| `client_name` | ACF Text | `client` / `clientName` | e.g., "Elegant AI Labs" |
| `industry` | ACF Text | `industry` | e.g., "Artificial Intelligence" |
| `year` | ACF Text | `year` | e.g., "2025" |
| `duration` | ACF Text | `duration` | e.g., "12 Weeks" |
| `project_status` | ACF Select (`AVAILABLE`, `COMING_SOON`)| `status` | Triggers blur & lock in Next.js |
| `live_url` | ACF URL | `projectUrl` | External project link |
| `is_featured` | ACF True/False | `featuredProject` | Highlights on homepage |
| `display_order` | Core Menu Order | `displayOrder` | Controls grid sequence |
| `project_category` | Taxonomy (Hierarchical) | `categories` / `category` | e.g., "UI/UX", "Brand Identity" |

---

### 2.2 Studio Services (`services`)
* **WordPress Post Type:** `services`
* **Next.js Interface:** `Service` ([`src/lib/wordpress/types.ts`](file:///Users/developer/.gemini/antigravity/scratch/color-vision-next/src/lib/wordpress/types.ts))

| WordPress Field | Field Type (ACF Free / Core) | Next.js Property | Notes |
| :--- | :--- | :--- | :--- |
| `post_title` | Core Post Title | `name` | e.g., "Brand Identity" |
| `service_number` | ACF Text | `serviceNumber` | e.g., "01" |
| `short_description` | ACF Textarea | `shortDescription` | Primary description |
| `long_description` | ACF Wysiwyg / Textarea | `longDescription` | Detailed explanation |
| `service_category` | ACF Select / Text | `category` | e.g., "Branding", "Design" |
| `menu_order` | Core Menu Order | `displayOrder` | Sequence 01 to 06 |

---

### 2.3 FAQs (`faqs`)
* **WordPress Post Type:** `faqs`
* **Next.js Interface:** `FAQItem` ([`src/lib/faq/types.ts`](file:///Users/developer/.gemini/antigravity/scratch/color-vision-next/src/lib/faq/types.ts))

| WordPress Field | Field Type (ACF Free / Core) | Next.js Property | Notes |
| :--- | :--- | :--- | :--- |
| `post_title` | Core Post Title | `question` | The question heading |
| `faq_answer` | ACF Wysiwyg / Textarea | `answer` | The expandable answer |
| `menu_order` | Core Menu Order | `displayOrder` | Determines sort order |

---

### 2.4 Testimonials (`testimonials`)
* **WordPress Post Type:** `testimonials`
* **Next.js Interface:** `Testimonial` ([`src/lib/wordpress/types.ts`](file:///Users/developer/.gemini/antigravity/scratch/color-vision-next/src/lib/wordpress/types.ts))

| WordPress Field | Field Type (ACF Free / Core) | Next.js Property | Notes |
| :--- | :--- | :--- | :--- |
| `post_title` | Core Post Title | `clientName` | Client person name |
| `client_role` | ACF Text | `clientRole` | e.g., "Product Director" |
| `company_name` | ACF Text | `companyName` | e.g., "Fintech & Mobility Ecosystem" |
| `service_category` | ACF Text | `serviceCategory` | e.g., "UI/UX & Product Design" |
| `testimonial_body` | ACF Textarea | `testimonial` | Quote body |
| `project_reference`| ACF Text | `projectReference` | e.g., "02 — Vehicle Service Platform" |
| `_thumbnail_id` | Core Featured Image | `clientPhoto` | Optional profile image |

---

### 2.5 Process Steps (`process_steps`)
* **WordPress Post Type:** `process_steps`
* **Next.js Interface:** `ProcessStep` ([`src/lib/wordpress/types.ts`](file:///Users/developer/.gemini/antigravity/scratch/color-vision-next/src/lib/wordpress/types.ts))

| WordPress Field | Field Type (ACF Free / Core) | Next.js Property | Notes |
| :--- | :--- | :--- | :--- |
| `step_number` | ACF Text | `stepNumber` | "01" .. "05" |
| `step_label` | ACF Text | `stepLabel` | "DISCOVER", "DEFINE", etc. |
| `post_title` | Core Post Title | `title` | "Understand the challenge" |
| `step_description`| ACF Textarea | `description` | Methodology description |
| `menu_order` | Core Menu Order | `displayOrder` | Sort order 1 to 5 |

---

## 3. CASE-STUDY BUILDER: 12 GUTENBERG BLOCKS MAPPING

In Phase 3, we implement custom Gutenberg blocks (using native WordPress block registrations with `attributes`). Each block maps directly to Next.js `BlockRenderer`:

| # | Block Type Slug | Gutenberg Block Name | Key JSON Attributes | Target Frontend Component |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `rich_text` | `colorvision/rich-text` | `eyebrow`, `heading`, `content` (Array), `bullets` (Array), `alignment` | `RichTextBlock.tsx` |
| 2 | `single_image` | `colorvision/single-image` | `mediaId`, `src`, `alt`, `caption`, `widthOption`, `aspectRatio` | `SingleImageBlock.tsx` |
| 3 | `full_width_image` | `colorvision/full-width-image` | `mediaId`, `src`, `alt`, `caption`, `parallax` | `FullWidthImageBlock.tsx` |
| 4 | `image_gallery` | `colorvision/gallery` | `images` (Array), `layout` (`2-column`/`3-column`), `caption` | `ImageGalleryBlock.tsx` |
| 5 | `video` | `colorvision/video` | `videoUrl`, `posterUrl`, `autoplay`, `loop`, `muted`, `caption` | `VideoBlock.tsx` |
| 6 | `animation` | `colorvision/animation` | `title`, `description`, `animationType`, `assetUrl` | `AnimationBlock.tsx` |
| 7 | `before_after` | `colorvision/before-after` | `beforeSrc`, `afterSrc`, `beforeLabel`, `afterLabel`, `caption` | `BeforeAfterBlock.tsx` |
| 8 | `two_column_content`| `colorvision/two-column` | `layout`, `heading`, `content`, `mediaSrc`, `mediaAlt` | `TwoColumnContentBlock.tsx` |
| 9 | `statistics` | `colorvision/statistics` | `eyebrow`, `heading`, `items` (Array of `{value, label, description}`) | `StatisticsBlock.tsx` |
| 10 | `quote` | `colorvision/quote` | `quote`, `author`, `role`, `company`, `avatarSrc` | `QuoteBlock.tsx` |
| 11 | `project_metadata` | `colorvision/project-metadata` | `client`, `industry`, `year`, `duration`, `services`, `liveUrl` | `ProjectMetadataBlock.tsx` |
| 12 | `spacer_divider` | `colorvision/spacer-divider` | `spacing` (`small`/`medium`/`large`), `showDivider` | `SpacerDividerBlock.tsx` |


---

## 4. PHASE 4: GRAPHQL & REST API CLIENT INTEGRATION

The Next.js client ([`src/lib/wordpress/api.ts`](file:///Users/developer/.gemini/antigravity/scratch/color-vision-next/src/lib/wordpress/api.ts)) connects the headless frontend to WordPress data with zero external dependencies and 100% resilient fallback support:

### 4.1 Global Site Settings
* **REST Endpoint:** `GET /wp-json/colorvision/v1/settings`
* **Zero-Cost Implementation:** Backed by WordPress Core Settings API in `inc/settings.php`.
* **Frontend Method:** `getSiteSettings()` fetches from REST, falls back to GraphQL `siteSettings`, and defaults to local studio configuration if WordPress is offline.

### 4.2 Portfolio Projects & Case Study Gutenberg Blocks
* **GraphQL Query:**
  ```graphql
  query AllProjects {
    projects(first: 50, where: { orderby: { field: DATE, order: DESC } }) {
      edges {
        node {
          id title slug
          projectFields {
            subtitle shortDescription fullDescription client industry year duration
            projectStatus featuredProject servicesProvided toolsUsed liveUrl
            heroImage { sourceUrl altText }
            thumbnailImage { sourceUrl altText }
          }
          projectCategories { edges { node { name slug } } }
        }
      }
    }
  }
  ```
* **Case Study Block Deserialization:**
  `getCaseStudyBySlug(slug)` queries `caseStudyBlocksJson` (serialized JSON of the 12 Gutenberg blocks registered in `inc/blocks.php`), parses it via `JSON.parse()`, and delivers `CaseStudyBlock[]` directly to `BlockRenderer.tsx`. If WordPress is offline or if blocks are not populated, it seamlessly falls back to `demoCaseStudies[slug].sections`.

### 4.3 Studio Services (`services`)
* **GraphQL Query:**
  ```graphql
  query AllServices {
    services(first: 20, where: { orderby: { field: MENU_ORDER, order: ASC } }) {
      edges {
        node {
          id title slug
          serviceFields {
            serviceNumber shortDescription longDescription category isFeatured
          }
        }
      }
    }
  }
  ```
* **Frontend Method:** `getServices()` maps `serviceFields` into Next.js `Service[]`, falling back to the 6 core studio services.

### 4.4 Process Methodology (`process_steps`)
* **GraphQL Query:**
  ```graphql
  query AllProcessSteps {
    processSteps(first: 20, where: { orderby: { field: MENU_ORDER, order: ASC } }) {
      edges {
        node {
          id title
          processFields {
            stepNumber stepLabel stepDescription
          }
        }
      }
    }
  }
  ```
* **Frontend Method:** `getProcessSteps()` maps `processFields` into Next.js `ProcessStep[]` (01 DISCOVER through 05 DELIVER).

### 4.5 Client Testimonials (`testimonials`)
* **GraphQL Query:**
  ```graphql
  query AllTestimonials {
    testimonials(first: 20, where: { orderby: { field: MENU_ORDER, order: ASC } }) {
      edges {
        node {
          id title content
          featuredImage { node { sourceUrl } }
          testimonialFields {
            clientRole companyName quote serviceCategory projectReference
            companyLogo { sourceUrl }
          }
        }
      }
    }
  }
  ```
* **Frontend Method:** `getTestimonials()` maps `testimonialFields` into Next.js `Testimonial[]`, falling back to local studio testimonials.

### 4.6 Frequently Asked Questions (`faqs`)
* **GraphQL Query:**
  ```graphql
  query AllFAQs {
    faqs(where: { status: PUBLISH, orderby: { field: MENU_ORDER, order: ASC } }, first: 50) {
      edges {
        node {
          id title
          faqFields { question answer displayOrder }
        }
      }
    }
  }
  ```
* **Frontend Method:** `getFAQ()` maps `faqFields` into Next.js `FAQData`.

---

## 5. ZERO EXPENDITURE AUDIT VERIFICATION

All data operations adhere strictly to `docs/zero-cost-policy.md`:
1. **No ACF Pro:** All structured post meta uses ACF Free Local JSON (`group_cv_*.json`).
2. **No Paid Flexible Content:** 12 case study blocks are native Gutenberg blocks stored in `post_content` and parsed by PHP `parse_blocks()`.
3. **No Paid Options Pages:** Global site settings use native WordPress Settings API.
4. **No Paid Webhook Services:** Cache revalidation dispatches from native PHP `save_post` directly to Next.js `/api/revalidate`.
