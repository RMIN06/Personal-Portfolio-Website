# Muhammad Ibrahim â€” Personal Portfolio

A responsive portfolio built around a bespoke **Digital Atelier** theme: graphite, warm ivory, phosphor green, oversized editorial typography, and interactive 3D objects.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Production checks:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Experience

- Viewport-fitted portrait hero: the name and primary work action are visible on entrance, including short desktop windows and mobile landscape. No background grids or decorative captions. High-contrast role titles type in and out, with a 1.9-second reading pause.
- AI-enhanced portrait and an aligned robot-face layer revealed through an animated liquid turbulence mask on pointer or touch.
- Glass navigation stays at the top of the document and scrolls away, keeping section content unobstructed.
- Full-width ivory About section with a smooth curved background transition that never clips content, a large centered word reveal, and a draggable identity badge suspended on Rapier rope and spherical joints.
- Cylindrical project gallery driven by a native horizontal scroll rail. Trackpad horizontal scrolling, Shift+wheel, dragging, touch, arrow buttons, keyboard, and a grid alternative are supported. Vertical scrolling stays native.
- Eighteen free-floating hardware models: processors, RAM modules, USB drives, optical lenses, cooling fans, and cables. These are actual multi-part Three.js meshes rather than flat images or labelled button faces. Grab, drag, throw, collide, or use keyboard impulses and reset. Skill names stay upright as crisp HTML labels. Mobile uses object-sized touch targets so empty areas still scroll.
- Full-width lime footer and section backgrounds enter through continuous scroll-scrubbed SVG curves. Text and 3D scenes are never clipped by these transitions.
- Initial loading uses a real 27-cubelet Rubikâ€™s cube. Six legal inverse layer turns restore the solved state, readiness reaches 100%, and a GSAP sheet transition reveals the site. Progress combines font/image/module readiness with the cube animation.
- Eleven statically generated project case studies and updated rÃ©sumÃ© downloads.

System reduced-motion settings and the FX toggle replace physics scenes with static content, stop the typewriter, and show projects as a grid. WebGL-free devices also receive static fallbacks. Physics scenes retain their bodies and canvases once loaded, while explicit visibility props pause offscreen rendering and simulation. This prevents the identity card from disappearing or resetting when scrolling away and back. The badge uses a wider adaptive camera, physical bounds, an anodized frame, clear cover, metal clip, screws, and a printed woven strap.

## Content and assets

Edit project content in `src/lib/projects.ts`. The original portraits are preserved. The hero uses `public/images/portrait-enhanced.png` and `public/images/portrait-robot.png`, produced with the built-in image-generation tool. Exact prompts and output paths are recorded in `.21st/portrait-assets.json`. These are AI-generated portrait restorations/edits, rather than recovered photographic detail.

PocketCampus and UniLens covers are real screenshots of their public live sites, captured on 10 December 2026. PocketCampus requires authentication to open its dashboard, so its cover shows the public login experience. The other nine PNGs are original editorial covers, not product screenshots. Recreate missing editorial covers with:

```bash
node scripts/make-project-covers.cjs
```

All rÃ©sumÃ© links download `public/Muhammad_Ibrahim_resume.pdf`, the updated file dated 10 December 2026, using the download filename `Muhammad_Ibrahim-resume.pdf`. The older `cv.pdf` is preserved. Contact information is in `src/components/connect.tsx`.

## Sources and skills

- [Anthropic skills](https://github.com/anthropics/skills): frontend-design, theme-factory, webapp-testing installed in the local Codex skill directory.
- [CloudAI-X Three.js skills](https://github.com/cloudai-x/threejs-skills): installed the ten missing skills; interaction, lighting, and materials were already available.
- [Unlumen Pixel Liquid Background](https://ui.unlumen.com/components/pixel-liquid-bg): installed during the first redesign; removed from the hero in this refinement to simplify the presentation.
- [Unlumen Motion Navigation Menu](https://ui.unlumen.com/components/motion-navigation-menu): installed with its Highlight primitive; controlled state adjusted for React 19.
- [Unlumen Orbital Image Wheel](https://ui.unlumen.com/components/orbital-image-wheel): geometry approach adapted for the portfolioâ€™s linked cylindrical project gallery.

Unlumen components remain subject to [their license](https://unlumen-ui-docs.vercel.app/docs/license); they are integrated into this finished website and are not a standalone component distribution.

Design choices live in `.21st/design.json`. The 21st inspiration search required authentication; its local review command was used for the implementation review.

## Browser verification

With the local server running and Python Playwright plus Chrome installed:

```bash
python scripts/check-hardware.py
python scripts/check-badge-bounds.py
python scripts/preview-hardware.py
```

The hardware checks cover preloader completion through 100%, six entrance viewport sizes, object drag/throw/collision, readable labels, badge persistence, continuously changing transition curves, real mobile touch dragging and page scrolling, and reduced-motion fallbacks. Set PORTFOLIO_URL to point the scripts at a different local port. Screenshots are saved under `.playwright/` (ignored by Git).

### Orbit and English text refinement

The skills scene now uses a Developer core and 18 selectable orbiting skills, with camera fly-ins, descriptions, and previous/next controls. Reduced motion and unavailable WebGL retain selectable text skills. The entry uses four Newton cradle impacts at 25% increments, starting once fonts, portrait images, and scene modules have settled. The English text repair covers navigation, contact, and the 404 page.

New covers are actual development screenshots: `e-dump.png` from the local E-DUMP subject screen, and `fast-lahore-3d-game.png` from the campus game. Both projects are explicitly described as in development. Their source repositories are linked on their case studies.

### Current cover and Skills direction

Every project now uses a relevant, locally stored Unsplash photograph (`*-cover.jpg`), with provenance in `public/projects/image-credits.json`. These thematic covers replace the earlier screenshots and editorial PNGs in both the gallery and case studies. Skills now renders a static 2D HTML/CSS orbit with an explicit heading and inline descriptions. It needs no WebGL and keeps the map in place on selection. Colored cursor liquid renders beneath the portrait, while a separate face clip constrains the existing robot mask. Verify with `python scripts/check-simple-refresh.py` against the local production server.

Section color transitions now fill the visible previous page with a viewport-sized semicircle over 25% of viewport scroll distance. Direct GSAP scrubbing preserves exact progress when scroll stops and reverses the same geometry on upward scroll. Check desktop, mobile, pause, reverse, route cleanup, and reduced motion with `python scripts/check-page-color-fill.py`.

The current transition replaces that full-page fill with a compact S-shaped boundary wave. It progresses across 85% of a viewport of scrolling, preserves the previous content, and removes the empty color hold by reducing transition padding to 56-88px. Validate with `python scripts/check-section-wave.py`.
