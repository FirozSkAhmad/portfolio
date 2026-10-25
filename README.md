# Firoz Shaik — 3D portfolio

React + Vite site with a React Three Fiber scene layer and GSAP/Lenis scroll animation.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/
```

## Edit your content

All text lives in [`src/data/profile.js`](src/data/profile.js), and every fact in it comes from the résumé
(`../resume/resume.html`, not published on the site). The site never shows dates: experience and education
keep `from` / `to` dates in the data file, and `duration()` turns them into whole years for display.

The hero photo is `src/assets/portrait-cutout.webp`. To swap it, replace that file with a WebP/PNG that
has a transparent background (portrait framing, roughly 3:4); the scene reads the size from the image.

## How it's put together

- `src/scene/Stage.jsx` — one fixed, transparent WebGL canvas behind the page. Sections place a drei
  `<View>` wherever they want 3D, so the whole site shares a single WebGL context. The canvas renders on
  GSAP's ticker right after Lenis scrolls, so 3D and page move in the same frame; resolution adapts to the
  device's frame rate, and every view precompiles its shaders at load.
- `src/scene/HeroScene.jsx` — "PORTFOLIO" wordmark and the cut-out portrait. The red outline is drawn
  onto the photo once at load; change `OUTLINE` / `KEYLINE` there to adjust its thickness.
- `src/scene/ProjectScenes.jsx` — the three project-card scenes (FuelGenie route, DressCode hanger and
  parcels, MAC clinic network).
- `src/scene/SystemScene.jsx` — FuelGenie architecture graph; nodes light up per case study.
- `src/scene/LaptopScene.jsx` — laptop that opens on scroll and replays a production start-up under PM2.
- `src/lib/store.js` — plain shared state (pointer, scroll progress) read by the scenes every frame.

Motion respects `prefers-reduced-motion`.

## SEO

`seo/plugin.js` generates the search and sharing metadata at build time from `src/data/profile.js`:
title and description, canonical URL, Open Graph and Twitter cards, JSON-LD (WebSite, ProfilePage and
Person), a plain HTML copy of the page for crawlers that don't run JavaScript, plus `robots.txt`,
`sitemap.xml` and `site.webmanifest`. The live domain is set in `SITE_URL` there. Share image, profile
photo and icons are in `public/`.

## Deploy

Hosted on Vercel at https://firozshaik.in. `vercel.json` sets the Vite build and long-lived caching for
hashed assets; every push to `main` deploys automatically.
