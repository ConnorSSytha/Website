# Asset provenance

No images, logos, dogs, mockups or screenshots were generated for this migration.

## Butter Paws

Two published assets were located through the business’s public [pet grooming page](https://www.butterpawspetsalon.com/pet-grooming) on September 9, 2026. The page references the following CDN resources:

- `src/assets/butter-paws-grooming.jpg`: [poodle with bow tie on a yellow sofa](https://irp.cdn-website.com/40d786c5/dms3rep/multi/opt/butterpawspetsalon_1755707543_3703465755623664479_1817482074-1920w.jpg). Downloaded locally and resized/compressed for the portfolio. Used on the homepage preview and project-page hero.
- `src/assets/butter-paws-care.jpg`: [Yorkshire terrier and grooming tools](https://irp.cdn-website.com/40d786c5/dms3rep/multi/opt/76c4712b-94a7-4c68-b293-37485e3e8197-1920w.jpg). Original 354 × 354 published image, displayed without enlarging beyond that size.

These are images published on the project website, not proof of their original photographic authorship or a claim that Connor photographed them. Rights remain with the respective owners. Their use here is limited to documenting the user-requested Butter Paws project. Captions link to the source service page.

The case study’s list of public services is paraphrased from that page. The account of Connor’s contributions, the family-run background and the story of Butter come from the supplied project brief. No performance metrics, before/after screenshots or certification claims have been added.

The live homepage presented a Cloudflare browser check during asset retrieval. A usable official Butter Paws logo could not be retrieved. The page therefore uses ordinary project headings and authentic site imagery, not a substitute or recreated logo. Cream/yellow accents reference the published photograph. The previous invented `butter-paws-concept.svg` has been removed.

## Existing portfolio assets

- `src/assets/connor-sytha.jpg`: previously optimized copy of the user-provided `Profile.jpg`; original remains in the repository.
- `src/assets/prism-logo-svg.svg`: existing transparent vector, unchanged.
- `src/assets/sccwrp-logo.png`: existing logo, resized for display.
- `src/assets/sms_logo.webp`: existing logo, unchanged.
- `public/favicon.svg`: restored original portfolio monogram with its rounded off-white tile.

No company logos are placed in white cards. The existing raster logos use CSS multiply blending to integrate white image backgrounds with the light page; the underlying marks have not been recreated or traced.

## UC Irvine

`src/assets/uc-irvine.svg` is an unchanged existing transparent vector credited to the University of California, Irvine. Its [Wikimedia file record](https://commons.wikimedia.org/wiki/File:University_of_California,_Irvine_logo.svg) identifies [UC Irvine’s official brand guidelines](https://communications.uci.edu/campus-resources/graphic-standards/downloads/uci-brand-guidelines.pdf) as its source and UC Irvine as author. Downloaded from the [public SVG mirror](https://upload.wikimedia.org/wikipedia/commons/8/8f/University_of_California%2C_Irvine_logo.svg) on September 9, 2026, because direct university SVG/PNG downloads returned HTTP 403. No paths, colors or proportions were redrawn or modified. It is used only to identify the existing university education entry, alongside the full institution name; no UCI project or credentials were invented. Vite imports it locally, so deployment does not depend on remote image access.

## Restored favicon & coded geometry

The original rounded off-white tile with the blue `cs.` monogram was recovered from the earlier static implementation preserved during this session. `public/favicon.svg` restores that exact SVG; `index.html` continues to reference `/favicon.svg`, copied into the production build. There is no Git history in this workspace.

`HeroBackground3D.jsx` projects seven coded wireframe rings onto a transparent canvas. It creates no downloaded/generated image assets or textures. The system diagram uses SVG connector geometry measured from HTML node positions.

## User-supplied Butter Paws experience logo

`src/assets/butter-paws-logo.png` comes from the user-supplied `/Users/connorsytha/Downloads/BPTransparentLogo.png`. It was proportionally resized from 1536 × 1024 to 288 × 192 for the compact experience logo. Its alpha channel and supplied artwork were preserved; no logo or background was generated, redrawn or removed. The application uses a Vite asset import, not the source filesystem path.
