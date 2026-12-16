# Color Vision Website (`colorvision.lk`)

Next.js 16 App Router frontend + Headless WordPress (`WPGraphQL` / WP REST / ACF Free / custom Gutenberg blocks) codebase for **Color Vision** (`https://colorvision.lk`).

## Architecture Overview

- **Frontend (`colorvision.lk`):** Next.js `16` (App Router), React `19`, TypeScript, Tailwind CSS `4`, GSAP, Lenis (`Inter Tight` + `Instrument Serif`).
- **Headless CMS (`cms.colorvision.lk`):** Custom WordPress theme at [`wordpress/theme/color-vision-cms`](wordpress/theme/color-vision-cms) powered by native Gutenberg blocks, WordPress Core Settings API, ACF Free JSON field groups, and WPGraphQL.
- **API & Caching:** ISR (`revalidate = 60` + cache tags) paired with on-demand WordPress webhooks (`/api/revalidate`), timing-safe Draft Mode previews (`/api/draft` & `/api/disable-draft`), and validated contact submission handling (`/api/contact`).

## Local Development

1. **Install dependencies** (Node.js `>= 22.0.0` recommended):
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and set local values (for example `http://colorvision.local` if using LocalWP, or `NEXT_PUBLIC_WORDPRESS_MOCK_MODE=true` when working offline without WordPress):
   ```bash
   cp .env.example .env.local
   ```
3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Validation Commands

```bash
npx tsc --noEmit
npm run lint
npm run build
npm start
```

## Production Hosting (Hostinger + Cloudflare)

Full step-by-step instructions for deploying on Hostinger Node.js `22.x` (`npm run build` / `npm start`, `.next` server runtime — do **not** enable `output: 'export'`), configuring WordPress on `cms.colorvision.lk`, setting server-side vs. public environment variables, and configuring Cloudflare DNS/SSL live records are documented in:

- [docs/hostinger-cloudflare-deployment.md](docs/hostinger-cloudflare-deployment.md)
- [docs/wordpress-setup.md](docs/wordpress-setup.md)
- [docs/production-readiness.md](docs/production-readiness.md)
