# Asset provenance

## Existing portfolio assets

- `src/assets/connor-sytha.webp`: the user-provided `Profile.jpg`, scaled to 1400 × 2100 for the About section and otherwise unedited. The original remains in the repository.
- `src/assets/connor-sytha-print.webp`: the same export mapped to the hero print’s blues. It shows only while the About photo scrolls into view, then fades to the colour photo.
- `public/favicon.svg`: restored original portfolio monogram with its rounded off-white tile.

## UC Irvine

`src/assets/uc-irvine.svg` is an unchanged existing transparent vector credited to the University of California, Irvine. Its [Wikimedia file record](https://commons.wikimedia.org/wiki/File:University_of_California,_Irvine_logo.svg) identifies [UC Irvine’s official brand guidelines](https://communications.uci.edu/campus-resources/graphic-standards/downloads/uci-brand-guidelines.pdf) as its source and UC Irvine as author. Downloaded from the [public SVG mirror](https://upload.wikimedia.org/wikipedia/commons/8/8f/University_of_California%2C_Irvine_logo.svg) on September 9, 2026, because direct university SVG/PNG downloads returned HTTP 403. No paths, colors or proportions were redrawn or modified. It is used only to identify the existing university education entry, alongside the full institution name; no UCI project or credentials were invented. Vite imports it locally, so deployment does not depend on remote image access.

## Restored favicon

The original rounded off-white tile with the blue `cs.` monogram was recovered from the earlier static implementation. `public/favicon.svg` restores that exact SVG; `index.html` continues to reference `/favicon.svg`, copied into the production build.

## Contact ink

The water, ink and dancers in the contact section are simulated and drawn in code with WebGL (`src/components/inkDance.js`). They use no images or textures. The dancers perform a TikTok routine that Dance Vision tracked (`src/assets/contact-dance/tracks.json`). `src/components/choreography.js` smooths that routine and measures it in body heights. The video is not included. [Routine, tracking and beat credits](src/assets/contact-dance/SOURCES.md)

## Dance Vision redesign

The hero’s [movement study](src/assets/movement-study.webp) was made with the built-in ImageGen tool for this portfolio. Its illustrated pose trace was plotted by hand. The separate project player uses measured data and footage from DanceVision’s own tracking benchmark. [Footage and tracking credits](src/assets/dance-vision/SOURCES.md)

The ImageGen prompt was:

> Create a square editorial movement print for the hero artwork of a personal software portfolio. A striking photographic multiple exposure of ONE adult street dancer moving left-to-right through a contemporary hip-hop phrase. Show three overlapping, distinct full-body poses progressing from a pale powder-blue crouched echo at left, to a mid-blue rising echo in the middle, to a vivid deep ultramarine dancer in a dynamic airborne twisting freeze on the right with one arm reaching high, the other extended laterally and one knee tucked. Ordinary loose dark T-shirt, baggy dance pants, worn sneakers. All limbs and shoes fully inside frame with a comfortable 7 percent white margin. Artistic archival chronophotography, beautiful tangible coarse risograph ink halftone dots and slight speckle inside the figure, crisp fine details, directionally smeared ink trails on the earlier poses, genuine fabric wrinkles, anatomy and weight. One ink hue: rich electric Klein cobalt blue on a pristine pure white blank background that runs pure white to all edges. Strong human silhouette readable at small sizes. Print occupies most of square frame; graceful diagonal rhythmic composition with varied opacity across three exposures. No ground, grey wash, horizon, shadows, boxed images, type, numbers, logos, lines, grid, marks, framing or captions.
