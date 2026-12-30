# Ashar.site editorial portfolio

The homepage is written around a single proposition: Ashar's real product work is
informed by his experience in law and his independent technical builds. Product
outcomes precede projects. Product and project pages retain the original source
material, including original figures, videos and decks; direct facts and metrics
are scoped to the public CV and original portfolio. The GG e-ink learner is the
2024 child-oriented learning prototype, not a remote phone or pocket terminal.

The own-source portrait and original YouTube CDN image
`https://i.ytimg.com/vi/IlZNzD0GKhw/maxresdefault.jpg` are displayed without
synthetic likeness or graphic reconstruction. The video is requested only on
play. Project previews are either explicit project illustrations, original
screens, measurements, or frames from published demos. There are no fabricated
3D hardware models. Hover perspective, controlled image parallax, reveal and
navigation transitions enhance the real visual material; all content is
available with JavaScript disabled and reduced motion.

Research used the actual designs and case studies of ankur.pm, robford.work,
jhey.dev, maggieappleton.com, rauno.me/craft and muszarski.com/en/blog/case-study/.
The decisions are information hierarchy and visual rhythm, not copying other
sites' typography, assets or styling.

## Maintenance

- `scripts/generate-site.mjs` is the source of generated HTML.
- `src/content/case-narratives.json` contains the reader-first professional case
  studies, and `src/content/work.js` retains the original supporting project deck.
- `src/content/projects.js`, `src/content/bench.js`, and
  `src/content/project-details.json` contain the independent project archive.
- `src/content/blog.json` supplies the blog, home note list and RSS. See BLOG.md.
- `src/site.css`, `src/site.js`, and `src/workbench.js` implement layout and
  interactions. The existing privacy preferences, contacts, game and flashcards
  retain their original routes and behavior.

Build: `npm ci && npm run build`; verify links with
`python scripts/check-links.py`; then run `npm run test:e2e`. Contact
submission is mocked in tests; no real contact data is sent.
