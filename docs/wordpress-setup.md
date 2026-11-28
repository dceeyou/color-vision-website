# COLOR VISION — LOCAL WORDPRESS SETUP GUIDE (ZERO-COST STACK)

This guide walks you through setting up a 100% free, local WordPress Headless CMS for Color Vision using **LocalWP**, **ACF Free**, and **WPGraphQL**, without requiring paid plugins or hosting.

---

## 1. PREREQUISITES

* macOS computer
* [LocalWP](https://localwp.com/) (Free download for macOS)
* Next.js repository located at `/Users/developer/.gemini/antigravity/scratch/color-vision-next`

---

## 2. STEP 1: INSTALL LOCALWP & CREATE SITE

1. Download and install **LocalWP** from [https://localwp.com/](https://localwp.com/).
2. Open LocalWP and click **"Create a New Site"** (`+` button).
3. Choose **"Create a new site"** and click **Continue**.
4. Enter site name: `color-vision-cms`
   * Advanced options:
     * Local site domain: `color-vision-cms.local`
     * Local site path: `~/Local Sites/color-vision-cms`
5. Environment: Select **"Preferred"** (PHP 8.2+, Nginx/Apache, MySQL 8.0+).
6. WordPress Credentials:
   * WordPress Username: `developer` (or your preferred admin username)
   * WordPress Password: `<choose-a-strong-local-password>`
   * WordPress Email: `info@colorvision.lk`
7. Click **"Add Site"**. LocalWP will provision the site in under 60 seconds.

---

## 3. STEP 2: LINK THE COLOR VISION HEADLESS THEME

The custom headless theme is version-controlled inside this repository under `wordpress/theme/color-vision-cms`.

To link it to your LocalWP site, create a symlink (or copy the folder):

```bash
# Option A: Symlink (Recommended - edits stay synced with Git automatically)
ln -s "/Users/developer/.gemini/antigravity/scratch/color-vision-next/wordpress/theme/color-vision-cms" "$HOME/Local Sites/color-vision-cms/app/public/wp-content/themes/color-vision-cms"

# Option B: Direct Copy
cp -r "/Users/developer/.gemini/antigravity/scratch/color-vision-next/wordpress/theme/color-vision-cms" "$HOME/Local Sites/color-vision-cms/app/public/wp-content/themes/"
```

Then in WordPress Admin:
1. Go to **Appearance > Themes**.
2. Locate **"Color Vision Headless CMS"**.
3. Click **Activate**.

---

## 4. STEP 3: INSTALL FREE PLUGINS

In your WordPress Admin (`http://color-vision-cms.local/wp-admin`), navigate to **Plugins > Add New**:

1. **Advanced Custom Fields (Free)**:
   * Search: `Advanced Custom Fields` (by WP Engine)
   * Click **Install Now** → **Activate**.
2. **WPGraphQL**:
   * Search: `WPGraphQL` (by Jason Bahl / WPGraphQL)
   * Click **Install Now** → **Activate**.
3. **WPGraphQL for Advanced Custom Fields**:
   * Search: `WPGraphQL for Advanced Custom Fields` (by WPGraphQL)
   * Click **Install Now** → **Activate**.

> **Note:** Zero paid plugins are needed. CPTs and Site Settings are handled natively by our theme.

---

## 5. STEP 4: CONNECT NEXT.JS FRONTEND

Create or update `.env.local` in your Next.js project root:

```env
# Point Next.js to your active LocalWP site
NEXT_PUBLIC_WORDPRESS_URL=http://color-vision-cms.local
WORDPRESS_API_URL=http://color-vision-cms.local/graphql
WORDPRESS_REST_URL=http://color-vision-cms.local/wp-json

# Preview & Revalidation Secrets
WORDPRESS_PREVIEW_SECRET=cv_preview_secret_change_in_production
REVALIDATION_SECRET=cv_revalidate_secret_change_in_production
```

---

## 6. STEP 5: VERIFICATION

1. **Test GraphQL Endpoint:**
   Visit `http://color-vision-cms.local/graphql` or open **GraphQL > GraphiQL IDE** in the WordPress admin and run:
   ```graphql
   query {
     siteSettings {
       brandName
       tagline
       email
       location
       footerStatement
     }
   }
   ```
2. **Test REST API Endpoint:**
   Visit `http://color-vision-cms.local/wp-json/colorvision/v1/settings` in your browser. It will return JSON containing your global site settings.
3. **Test Next.js:**
   Start the Next.js development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` to verify live content rendering!
