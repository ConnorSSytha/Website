# Connor Sytha — React portfolio

A light portfolio built with React, Vite, React Router and Framer Motion. Requires Node.js 20.19+ or 22.12+ (tested with Node 24).

```sh
npm install
npm run dev
```

Vite prints the local preview address. For production:

```sh
npm run lint
npm run build
npm run preview
```

The build writes `dist/`. This is JavaScript/JSX; no TypeScript check is configured.

## Structure

- `src/pages/Home.jsx`: hero, biography, experience, education, project previews and contact.
- `src/pages/ButterPaws.jsx`: separate Butter Paws case study.
- `src/pages/NotFound.jsx`: unknown-route fallback.
- `src/components/`: shared navigation, button, hero, masked headings, reveals, experience timeline/entries, project showcase/sections, system diagram, footer and route scroll/focus management.
- `src/data/portfolio.js`: experience, technologies, project previews and contact destinations.
- `src/assets/`: local photography and original company assets; see `ASSET_SOURCES.md`.
- `src/styles/global.css`: responsive light design and the interactive button system.

Add a project preview in `projects` and register its detail component in `src/App.jsx`. `ProjectShowcase` alternates image/text directions by index. `ProjectSection` handles alternate layouts on detail pages.

## Routes & navigation

- `/`: homepage.
- `/projects/butter-paws`: full case study.
- All original section anchors remain: `/#hero`, `/#about`, `/#experience`, `/#education`, `/#contact`.
- `/#projects` opens the selected-work section.
- The previous `/#butter-paws-case-study` link redirects to the new route.
- Route changes restore scroll position to the requested section or top and move keyboard focus to the destination. The mobile menu supports Escape, outside click and keyboard navigation.

## Motion

Framer Motion’s `LazyMotion`/`domAnimation` powers staged hero entrances, masked heading reveals, opposing project entrances with image scaling, page entry transitions and animated SVG diagram paths. `useScroll` drives the experience timeline without application-level scroll listeners. Viewport reveals run once. Mobile removes lateral/scale reveal transforms and sticky brand content. Shared variants live in `src/motion/patterns.js`. Reduced-motion preferences remove reveal transforms, path drawing, hover movement and smooth scrolling.

## Cloudflare

For Cloudflare Pages, use build command `npm run build`, output directory `dist`, and a supported Node version. Rely on [Cloudflare Pages’ built-in SPA fallback](https://developers.cloudflare.com/pages/configuration/serving-pages/#single-page-application-spa-rendering): without a top-level `404.html`, Pages serves the app for incoming paths such as `/projects/butter-paws`, and React Router renders the matching page. No `_redirects` file is needed. Do not add the catch-all `/* /index.html 200` rule; it triggers Cloudflare’s infinite-loop validation. Keep the application’s React `NotFound` route, which is separate from a static `404.html` file.

The original `CNAME` is retained for reference; configure the domain through Cloudflare when deploying. Nothing has been deployed. If using Workers static assets rather than Pages, configure `assets.not_found_handling` as `single-page-application` in that deployment’s Wrangler configuration.

## Assets and visual review

No image generation was used. The previous invented Butter Paws concept artwork and floating photo labels were removed. Authentic public Butter Paws images are stored locally and attributed in `ASSET_SOURCES.md`. The Butter Paws case-study title remains plain text; the newest Experience role uses the user-supplied salon logo. Education now uses a locally imported, transparent UCI vector sourced from its official brand guidelines via a documented public mirror. Existing Prism SVG stays transparent, and raster logos have no card backgrounds.

Review the portrait crop, real Butter Paws photo crops, heading and timeline movement, button interactions and the case study on mobile. Original portrait and company files remain at the root as source assets, but only optimized/imported assets are shipped in the Vite build.

## Education, hero depth and diagram

Education is a dedicated section between Experience and Projects, using the original stored degree/minor information in `src/data/portfolio.js`. Its local UCI SVG appears without a background card.

`HeroBackground3D.jsx` uses a transparent 2D canvas to project seven 3D wireframe rings with subtle depth. It is capped at 1.5 device pixel ratio and approximately 30 draws/second, tracks pointer input through local variables, and pauses outside the viewport or while the tab is hidden. Mobile and reduced-motion preferences render static geometry. It requires no Three.js/WebGL dependencies, images or textures.

`SystemsDiagram.jsx` measures the HTML node edges with ResizeObserver and draws seven connectors in a single SVG overlay. Desktop paths use node centers and a common branch junction. Mobile stacks readable nodes and uses connected side rails. One stationary wrapper triggers line drawing and staggered nodes; individual paths do not use their own intersection observers. Reduced motion displays complete connections immediately.

The original rounded `cs.` SVG favicon is restored. Both development and production use `/favicon.svg`. The app remains ready for Cloudflare Pages and has not been deployed.

## Experience and Education layout

Experience data contains no employment dates, durations or work-arrangement fields. Every role uses the same compact organization-logo column with title, company, optional location and a paragraph or concise responsibilities. The Butter Paws role uses the user-provided PNG, proportionally resized with its alpha channel preserved.

Education remains a direct homepage section after Experience. There is no Education link/tab beside the Experience heading; the main navigation link is retained. The UCI logo is a plain static image outside all Education motion wrappers, sized at 70–100px on desktop and 68px on mobile. Only its neighboring text and section heading use reveal animations.
