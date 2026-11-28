# COLOR VISION — 1-CLICK CONTENT IMPORT & LOCALWP SETUP GUIDE

This guide explains how to import all Color Vision showcase projects, services, process steps, testimonials, FAQs, and global site settings into your LocalWP WordPress CMS instance with **$0 expenditure**.

---

## METHOD A: 1-CLICK WORDPRESS ADMIN IMPORT (NO CODING REQUIRED)

If you prefer using the WordPress graphical admin interface:

1. Open your site in **LocalWP** and log in to **wp-admin**.
2. Ensure the required free plugins are active:
   * **Advanced Custom Fields (Free)**
   * **WPGraphQL**
   * **WPGraphQL for ACF**
3. Ensure the theme is set to **Color Vision CMS** (`Appearance > Themes`).
4. In the WordPress admin sidebar, navigate to:
   **Tools → Import**
5. Under **WordPress**, click **Install Now** (if not already installed), then click **Run Importer**.
6. Click **Choose File** and select:
   `wordpress/seeds/color-vision-content.xml`
7. Click **Upload file and import**.
8. Assign the posts to your administrator account, check **Download and import file attachments**, and click **Submit**.
9. All 6 projects, 6 services, 5 process steps, testimonials, and FAQs are immediately imported into your CMS!

---

## METHOD B: 1-COMMAND CLI SEEDING (VIA LOCALWP SITE SHELL)

If you prefer an automated instant seed:

1. In LocalWP, right-click your site and select **"Open Site Shell"** (or click the **"Open Site Shell"** button).
2. Run this single command:
   ```bash
   wp eval-file wordpress/seeds/seed.php
   ```
3. The script will execute and output:
   ```text
   === Color Vision Headless CMS Content Seeder ===
   1. Configuring Global Site Settings...
   2. Seeding Core Pages...
      - Home Page created (ID: 10)
      - About Page created (ID: 11)
      - Contact Page created (ID: 12)
   3. Seeding Studio Services...
      - Service: Brand Identity (ID: 31)
      ...
   4. Seeding Process Steps...
      - Process Step 01: DISCOVER (ID: 41)
      ...
   5. Seeding Testimonials...
   6. Seeding FAQs...
   7. Seeding Showcase Projects with Gutenberg Blocks...
      - Project: Elegant AI with 12-block Gutenberg case study (ID: 20)
   === Seed Completed Successfully! ===
   ```

---

## VERIFYING THE IMPORTED CMS CONTENT

### 1. Showcase Projects & Gutenberg Case Studies
* In wp-admin, navigate to **Projects**.
* Click **Elegant AI** to open the block editor.
* You will see the native Color Vision Gutenberg case-study blocks (`Rich Text`, `Project Metadata`, `Two Column`, `Statistics`, `Quote`, `Spacer/Divider`).
* Notice that **My Little Kevi** and **BAPS** have their project status set to `Coming Soon`, which Next.js automatically recognizes to lock navigation with blur.

### 2. Global Site Settings
* In wp-admin, click **Site Settings** in the main navigation menu.
* Verify your studio branding, email (`info@colorvision.lk`), phone (`+94 76 142 8445`), and footer statements.
* Any edits you make here are instantly served to the Next.js frontend via `/wp-json/colorvision/v1/settings`.

---

## CONNECTING NEXT.JS TO YOUR LOCALWP INSTANCE

In your Next.js project root, ensure your `.env.local` points to your LocalWP site domain:

```env
NEXT_PUBLIC_WORDPRESS_URL=http://colorvision.local
WORDPRESS_API_URL=http://colorvision.local/graphql
WORDPRESS_REST_URL=http://colorvision.local/wp-json
NEXT_PUBLIC_WORDPRESS_MOCK_MODE=false
```

Start your Next.js development server:
```bash
npm run dev
```

Visit `http://localhost:3000` to see your live WordPress content rendered in real time!
