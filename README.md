# Connor Sytha’s portfolio

A React and Vite portfolio featuring Dance Vision. Use Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
```

Run `npm run lint` and `npm run build` to check the site. Run `npm run preview` to serve the production build from `dist/`.

## Pages

- The homepage includes the illustrated movement study, interactive Dance Vision preview, a short About with a photo and education, and contact details.
- Every page ends with the contact section, a shallow pool where a dancer drawn as thirteen joint markers performs a TikTok routine that Dance Vision tracked. Its joints give off smoke in the shape of a slim body, a ghost that trails off as the dancer moves, and its hands leave cobalt ink that curls and drifts. The pointer stirs the water and a click or tap brings in a second dancer, in step with the first. The big title bounces on the routine’s beat. The water pauses offscreen, shows a finished long-exposure print for visitors who prefer reduced motion and falls back to plain paper without WebGL or on a software renderer. Without the water, the title keeps bouncing on its own.
- `/projects/dance-vision` is a shareable project page with the player and notes on alignment, tracking and local video processing.
- The Dance Vision preview plays a local clip with precomputed joint tracks. Visitors can play, pause, switch views or step through frames with the keyboard. Playback pauses when the study leaves the viewport.
- The retired Butter Paws route and case-study anchor lead to Work. The old experience anchor leads to About. Unknown paths show the portfolio’s 404 page.
- Direct links to `/#hero`, `/#projects`, `/#dance-vision`, `/#about`, `/#education` and `/#contact` land on their corresponding sections.

`src/pages/Home.jsx` assembles the homepage. The movement print and project player live in `src/components/Hero.jsx` and `src/components/DanceVision.jsx`. The contact section is `src/components/Footer.jsx`, its water and dancers are `src/components/inkDance.js`, and their routine comes from `src/components/choreography.js`. Education and contact links live in `src/data/portfolio.js`. Photography, the movement print, the sample video and its joint tracks are served locally. [Asset sources](ASSET_SOURCES.md)

## Cloudflare Pages

Use `npm run build` with output directory `dist`. Cloudflare Pages’ built-in SPA fallback handles direct requests to project routes when there is no top-level `404.html`. Keep the React 404 route and omit a catch-all redirect to `/index.html`. The repository retains the original `CNAME`. Configure the custom domain in Cloudflare when deploying. [Cloudflare Pages serving behavior](https://developers.cloudflare.com/pages/configuration/serving-pages/#single-page-application-spa-rendering)
