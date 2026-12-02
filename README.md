# Ashley Iattoni: Product Design Portfolio

Personal portfolio for Ashley Iattoni, product designer studying Cognitive Science and Data Science at UC Berkeley.

Built with Next.js (App Router), TypeScript, Tailwind CSS, Motion, Lenis and a small custom WebGL fluid for the homepage hero. Every page is statically generated and deploys on Vercel.

## Develop

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
```

## Structure

- `app/`: routes (home, about, five case studies), metadata, social cards and icons
- `components/`: `home/` (hero, fluid, project cards), `case/` (case-study building blocks), `site/` (nav, footer, smooth scroll)
- `content/`: site details and project list
- `public/`: curated images and videos used on the site
- `scripts/media/`: scripts that produced the media in `public/` from original project files

Original project files live in a local `reference/` folder that is intentionally **not** committed or deployed.

## Configuration

- `NEXT_PUBLIC_SITE_URL` (optional): set to the custom domain once there is one. On Vercel the production domain is detected automatically.
