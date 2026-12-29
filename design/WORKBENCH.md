# Portfolio workbench

**Product:** An evidence-first portfolio for a product manager who builds things, not a CV turned into cards.
**Character:** Irreverent in the copy; precise about what was a prototype, a simulation or a measured result.
**World:** Sand-coloured work surfaces, a copper-orange printed enclosure, graphite hardware and green circuit boards.
**Moments:** An exploded pocket-terminal concept; a real frame from the PSllama robot simulation; a product case study beside its screens.
**Signature:** Three stacked cuts in the monogram, the assembled/exploded control, and self-hosted Space Grotesk throughout.

## Source and deployment
The existing live domain is **ashar.site** (canonical www.ashar.site). This source tree is **mansanitizer/ashar-portfolio**, not a new publishing target. The existing Netlify build is npm run build → dist. Generated HTML is committed for the repository’s existing workflow. Do not edit generated articles or the home page by hand.

- src/content/projects.js and bench.js supply project data and confirmed public links. Work case study content remains in src/content/work.js.
- src/content/blog.json drives the dated archive, article routes and RSS. See BLOG.md.
- scripts/generate-site.mjs creates all portfolio pages. src/site.css applies the visual system. src/site.js preserves accessibility, appearance and contact controls. src/workbench.js adds the small amount of progressive enhancement; src/viewer.js and Three.js load only after a visitor requests the 3D view.
- Keyboard: Tab to Inspect in 3D, then Assemble / Explode, rotation arrows and Done. Escape backs out of the viewer. No WebGL? Both photographed assembly states still work. No JS? The original poster, project links, contact email, CV and YouTube link remain available. Reduced-motion preferences remove parallax, page animation and assembly interpolation.
- Public sources: PSllama project/repository https://github.com/mansanitizer/psllama (incl. demo still from docs/media/libero-openvla/task0-trial0-ok.gif); Juke https://huggingface.co/asharrm/juke-1.7b-dev; NextLeap episode https://www.youtube.com/watch?v=IlZNzD0GKhw (episode art links to the original). Personal Instagram is the handle supplied by the owner. No private work or hiring details were added.
- design/model.py is the original Blender source for the concept art and glTF (a design study, not a claimed finished product). In Blender 4.3 use blender -b -t 6 --python design/model.py from the root. The ship files are poster WebPs and the model under public/bench; the full-resolution intermediates do not need committing. Fonts are self-hosted Latin subsets; adjacent OFL files preserve their licenses.

## Local release check
Run npm ci, npm run build, python scripts/check-links.py, then npm run test:e2e. For reproducible screenshots, run npm run preview and PREVIEW_URL=http://127.0.0.1:4173 node scripts/review.mjs. An existing Chromium executable may be selected with CHROME_PATH. Browser tests intercept outgoing contact submissions. The original contact form relies on a separately operated backend and a pre-existing acknowledgement contract; mock tests cannot attest to the current availability of that live service.
