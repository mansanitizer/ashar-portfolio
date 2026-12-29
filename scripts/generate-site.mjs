import { writeFileSync, readFileSync, mkdirSync, existsSync } from "node:fs";
import { projects as archive } from "../src/content/projects.js";
import { workData } from "../src/content/work.js";
import { featured, work, social } from "../src/content/bench.js";
const root = new URL("../", import.meta.url),
  read = (f) => JSON.parse(readFileSync(new URL(f, root)));
const details = read("src/content/project-details.json");
const esc = (x) =>
  String(x ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const projects = [...featured, ...archive],
  notes = read("src/content/blog.json").sort((a, b) =>
    b.date.localeCompare(a.date),
  );
const slugSet = new Set();
for (const n of notes) {
  if (
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(n.slug) ||
    slugSet.has(n.slug) ||
    !/^\d{4}-\d\d-\d\d$/.test(n.date) ||
    new Date(n.date).toISOString().slice(0, 10) !== n.date ||
    !n.sections?.length ||
    !n.title ||
    !n.description ||
    !Array.isArray(n.tags) ||
    !n.sections.every(
      (s) =>
        s.heading &&
        Array.isArray(s.paragraphs) &&
        s.paragraphs.every((p) => typeof p === "string"),
    ) ||
    !Array.isArray(n.sources) ||
    !n.sources.every((s) => s.label && /^https:\/\//.test(s.url))
  )
    throw Error("Invalid field note: " + n.slug);
  slugSet.add(n.slug);
}
const num = (n) => String(n).padStart(2, "0"),
  date = (d) =>
    new Intl.DateTimeFormat("en-GB", {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }).format(new Date(d + "T12:00:00Z"));
const notePath = (n) => "/blog/" + n.slug + ".html";
const timing = (n) =>
  Math.max(
    1,
    Math.ceil(
      n.sections
        .flatMap((s) => [s.heading, ...s.paragraphs])
        .join(" ")
        .split(/\s+/).length / 200,
    ),
  ) + " min read";
const arr = '<span class="arrow" aria-hidden="true">↗</span>';
const mark =
  '<svg class="brand-mark" viewBox="0 0 36 36" aria-hidden="true"><path d="M3 20 16 5h8L11 20zM10 25 23 10h8L18 25zM17 30l13-15 3 6-8 9z" fill="currentColor"/></svg>';
const cube =
  '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.45"><path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5"/></svg>';
const themeIcon =
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="7"/><path d="M12 5a7 7 0 0 0 0 14z" fill="currentColor"/></svg>';
const sliders =
  '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 7h16M4 17h16"/><circle cx="8" cy="7" r="2.4" fill="var(--paper)"/><circle cx="16" cy="17" r="2.4" fill="var(--paper)"/></svg>';
const socials = social
  .map(([l, u]) => `<a href="${u}" rel="me">${l} ${arr}</a>`)
  .join("");
const cv =
  '<a class="underlink" href="/cv.pdf" download="Ashar-Rai-Mujeeb-CV.pdf">Download CV <span aria-hidden="true">↓</span></a>';
function prefs() {
  return `<dialog class="small-dialog" id="settings-dialog" aria-labelledby="settings-title"><header><h2 id="settings-title">Appearance</h2><button class="icon-button" data-close aria-label="Close settings">×</button></header><div class="setting-row"><label for="theme-setting">Dark appearance</label><input id="theme-setting" type="checkbox" role="switch"></div><div class="setting-row"><label for="contrast-setting">High contrast</label><input id="contrast-setting" type="checkbox" role="switch"></div><div class="setting-row"><label for="tracking-setting">Allow analytics</label><input id="tracking-setting" type="checkbox" role="switch"></div><div class="setting-row"><span>Accent</span><div class="swatches">${[
    ["#b34320", "Copper"],
    ["#3155e7", "Blue"],
    ["#17755d", "Green"],
  ]
    .map(
      ([c, l]) =>
        `<button data-accent="${c}" style="--swatch:${c}" aria-label="${l} accent"></button>`,
    )
    .join(
      "",
    )}<button id="random-accent" aria-label="Random accent">↻</button></div></div><div class="share-links"><a href="https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fashar.site">Share on LinkedIn ↗</a><a href="https://twitter.com/intent/tweet?url=https%3A%2F%2Fashar.site">X ↗</a><a href="https://wa.me/?text=https%3A%2F%2Fashar.site">WhatsApp ↗</a><button class="text-button" id="share-copy">Copy site link</button></div></dialog><dialog class="small-dialog" id="shortcuts-dialog" aria-labelledby="shortcuts-title"><header><h2 id="shortcuts-title">Keyboard shortcuts</h2><button class="icon-button" data-close aria-label="Close shortcuts">×</button></header><dl class="shortcut-list">${[
    ["Contact", "Z C"],
    ["Change theme", "Z N"],
    ["Random accent", "Z X"],
    ["Download CV", "C V"],
    ["Report an issue", "Z R"],
    ["Shortcuts", "/"],
    ["Close dialog", "Esc"],
  ]
    .map(([a, b]) => `<div><dt>${a}</dt><dd><kbd>${b}</kbd></dd></div>`)
    .join("")}</dl></dialog><p id="toast" class="toast" role="status"></p>`;
}
const nav = [
  ["Work", "/#work"],
  ["Projects", "/playground.html"],
  ["Field notes", "/blog.html"],
  ["About", "/#about"],
];
function writePage(path, title, desc, content, type = "website") {
  const home = path === "index.html",
    u = "https://www.ashar.site/" + (home ? "" : path),
    a = (link) =>
      (path === "playground.html" && link.includes("playground")) ||
      (path.startsWith("blog") && link.includes("blog"));
  const head = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="theme-color" content="#f8f7f1"><title>${esc(title)} | Ashar Rai Mujeeb</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${u}"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/manifest.json"><link rel="alternate" type="application/rss+xml" title="Ashar’s field notes" href="/feed.xml"><meta property="og:type" content="${type}"><meta property="og:site_name" content="Ashar Rai Mujeeb"><meta property="og:title" content="${esc(title)} | Ashar Rai Mujeeb"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${u}"><meta property="og:image" content="https://www.ashar.site/bench/og-workbench.jpg"><meta name="twitter:card" content="summary_large_image"><link rel="preload" href="/bench/fonts/work-bold.woff" as="font" type="font/woff" crossorigin>${home ? '<link rel="preload" as="image" href="/bench/pocket-render.webp" fetchpriority="high">' : ""}<script type="module" src="/src/site.js"></script><noscript><style>#contact-form,#settings-open,#shortcuts-open,.creds{display:none}.mast-in{height:auto;min-height:60px;flex-wrap:wrap;padding-block:10px}.mast nav{margin-left:0}.mast-tools{display:none}</style></noscript></head>`;
  const mast = `<header class="mast"><div class="mast-in"><a class="brand" href="/" aria-label="Ashar Rai Mujeeb home">${mark}<span>Ashar Rai Mujeeb</span></a><nav id="site-nav" aria-label="Main navigation">${nav.map(([t, h]) => `<a href="${h}" ${a(h) ? 'aria-current="page"' : ""}>${t}</a>`).join("")}<a class="nav-contact" href="/#contact">Contact ${arr}</a></nav><div class="mast-tools"><button class="icon-button" id="settings-open" aria-label="Appearance and sharing settings" aria-haspopup="dialog">${themeIcon}</button><button class="menu-switch" id="menu-switch" aria-expanded="false" aria-controls="site-nav">Menu</button></div></div></header>`;
  const foot = `<footer class="site-foot"><div class="foot-top"><a class="brand" href="/">${mark}<span>Ashar Rai Mujeeb</span></a><div class="socials">${socials}</div></div><div class="foot-base"><span>Bengaluru, India</span><span><a href="/feed.xml">RSS</a><button class="text-button" id="shortcuts-open">Keyboard shortcuts</button><a href="#top">Back to top ↑</a></span></div></footer>`;
  writeFileSync(
    new URL(path, root),
    (
      head +
      `<body id="top" data-page="${home ? "home" : path}"><a class="skip" href="#main">Skip to content</a>${mast}<main id="main">${content}</main>${foot}${prefs()}</body></html>\n`
    ).replace(/[ \t]+$/gm, ""),
  );
}
function row(href, title, desc, meta, index) {
  return `<a class="index-row" href="${href}"><span class="idx">${num(index)}</span><span class="row-name"><strong>${esc(title)}</strong>${desc ? `<small>${esc(desc)}</small>` : ""}</span><span class="row-meta">${esc(meta)}</span><span class="row-arrow" aria-hidden="true">↗</span></a>`;
}
function imgUrl(p) {
  let path = p.image || "";
  if (path.startsWith("/projects/")) {
    const stem = path
      .split("/")
      .pop()
      .replace(/\.[^.]+$/, "");
    const local = "/bench/projects/" + stem + ".webp";
    if (existsSync(new URL("public" + local, root))) return local;
  }
  return path;
}
function noteRows() {
  return notes
    .map(
      (n, i) =>
        `<a class="note-row" href="${notePath(n)}"><time datetime="${n.date}">${date(n.date)}</time><div><h3>${esc(n.title)}</h3><p>${esc(n.description)}</p></div><span class="note-extra">${esc(n.tags[0])}<br><span>${timing(n)}</span></span><span class="row-arrow" aria-hidden="true">↗</span></a>`,
    )
    .join("");
}
const hero = `<section class="hero wrap"><div class="hero-copy"><h1>Ashar <br>Rai Mujeeb<span class="punct">.</span></h1><p class="lead">Product manager. Lawyer. Nerd.</p><p class="hero-body">I build investment products in Bengaluru. My PlayStation runs AI. A perfectly good router gave its life for a 2,200 µF capacitor.</p><div class="hero-actions"><a class="button primary" href="#work">Explore my work <span aria-hidden="true">↓</span></a>${cv}</div></div><figure class="instrument" id="instrument"><div class="model-stage" id="model-stage"><div class="cross tl"></div><div class="cross tr"></div><div class="cross bl"></div><div class="cross br"></div><div class="stage-rule" aria-hidden="true"></div><img class="model-poster" id="model-poster" fetchpriority="high" width="1120" height="992" src="/bench/pocket-render.webp" alt="Exploded concept rendering: an e-ink display and rotary knob float above a green circuit board and an orange pocket enclosure."><div class="model-canvas" id="model-canvas"></div></div><figcaption><div><strong>Pocket terminal</strong><small id="figure-state">Concept study · Exploded view</small></div><button class="inspect" id="inspect-button" hidden>${cube}<span>Inspect in 3D</span></button></figcaption><div class="model-tools" id="model-tools" hidden><button id="assemble" aria-pressed="false">Assemble</button><button id="rotate-l" aria-label="Rotate left">←</button><button id="rotate-r" aria-label="Rotate right">→</button><button id="model-exit">Done</button></div><span role="status" id="model-status" class="sr-only"></span></figure></section>`;
const workHome = `<section class="section wrap" id="work"><div class="section-head"><h2>Selected work<span>.</span></h2><p>Six investment journeys at Fabits. One games console doing a job it wasn’t sold for.</p></div><div class="selected"><a class="lead-project" href="/projects/psllama.html"><div class="lead-visual"><img src="/bench/psllama-robot.webp" loading="lazy" width="700" height="700" alt="A gripper reaching toward a bowl in the OpenVLA simulation"><div class="plot-strip" aria-hidden="true"><span>PS5 / Vulkan</span><span>OpenVLA</span></div></div><div class="lead-caption"><div><h3>A PlayStation with a day job</h3><p>Local speech, vision and a simulated robot arm, running on the console GPU.</p></div>${arr}</div></a><div class="work-rest"><a class="invest-feature" href="/projects/work-product-launches.html"><div class="invest-img"><img loading="lazy" src="/bench/work/mf-baskets.webp" alt="Fabits goal-based investment basket interfaces"></div><div><h3>Mutual fund baskets</h3><p>Starting with a life goal instead of a fund name.</p></div>${arr}</a><div class="work-rows">${work
  .slice(1)
  .map((w, i) => row("/projects/work-" + w[0] + ".html", w[1], "", w[6], i + 2))
  .join("")}</div></div></div></section>`;
const benchProject = `<section class="bench-band" id="projects"><div class="wrap"><div class="section-head"><h2>The workbench<span>.</span></h2><a class="underlink" href="/playground.html">All ${projects.length} projects ${arr}</a></div><div class="bench-index">${[projects.find((p) => p.slug === "blindpay-esp32"), projects.find((p) => p.slug === "juke"), projects.find((p) => p.slug === "gg-eink")].map((p, i) => row("/projects/" + p.slug + ".html", p.name, p.description, p.category, i + 1)).join("")}</div></div></section>`;
const noteHome = `<section id="notes" class="section wrap"><div class="section-head"><h2>Field notes<span>.</span></h2><a class="underlink" href="/blog.html">Read the blog ${arr}</a></div><div class="notes-list">${noteRows()}</div></section>`;
const about = `<section class="about-band" id="about"><div class="wrap about"><div class="portrait"><img src="/bench/ashar.webp" width="600" height="613" loading="lazy" alt="Ashar Rai Mujeeb"></div><div class="about-copy"><h2>From the bar <br>to the bench<span>.</span></h2><p>I practised law before moving into product. At Fabits I work on investment journeys: how people find a fund, get through onboarding and actually invest.</p><p>Outside of that I fine-tune small models, print things in 3D and give hardware jobs it wasn’t hired for. The bench usually has an ESP32, an e-ink display or a Raspberry Pi on it.</p>${cv}</div></div><div id="skills" class="wrap skills"><h3>What I work with</h3><dl>${[
  [
    "Product",
    "Research, stakeholder conversations, requirements and delivery.",
  ],
  ["Software", "Python, JavaScript, SQL, Mixpanel and Figma."],
  [
    "AI",
    "Local inference, model evaluation, fine-tuning and agent interfaces.",
  ],
  [
    "Physical builds",
    "3D printing, ESP32, Raspberry Pi, e-ink and cellular modules.",
  ],
]
  .map(([l, t]) => `<div><dt>${l}</dt><dd>${t}</dd></div>`)
  .join(
    "",
  )}</dl></div><div class="wrap podcast" id="nextleap"><a href="https://www.youtube.com/watch?v=IlZNzD0GKhw" id="video-open" class="podcast-poster" aria-label="Play Ashar’s NextLeap podcast"><img src="/bench/nextleap.webp" loading="lazy" width="850" height="478" alt="NextLeap podcast episode featuring Ashar Rai Mujeeb"><span class="play-circle" aria-hidden="true">▶</span></a><div><h3>The NextLeap conversation.</h3><p>How a practising lawyer ended up in product. The part about learning in public starts at 9:56.</p><a class="underlink" href="https://www.youtube.com/watch?v=IlZNzD0GKhw&amp;t=596s">Jump to 9:56 on YouTube ${arr}</a></div></div><div class="wrap creds"><h3>Credentials</h3><div>${[
  ["NextLeap Fellowship", "Top Fellow · Product Management", "2023", "cert1"],
  ["Generative AI Specialization", "IBM · Product managers", "2025", "cert2"],
  ["Mixpanel Certification", "Product School · Analytics", "2023", "cert3"],
]
  .map(
    ([n, d, y, id]) =>
      `<button class="credential" data-certificate="${id}" data-title="${n}"><span><strong>${n}</strong><small>${d}</small></span><span>${y} ↗</span></button>`,
  )
  .join("")}</div></div></section>`;
const contact = `<section class="wrap contact" id="contact"><div><h2>Say hello<span>.</span></h2><p>Especially if you have something that wasn’t supposed to run on the hardware it’s running on.</p><a class="contact-mail" href="mailto:asharrm18@gmail.com">asharrm18@gmail.com ${arr}</a><div class="contact-other"><a href="tel:+917378666101">Call</a><a href="https://wa.me/917378666101">WhatsApp ↗</a></div></div><form id="contact-form" novalidate><label for="contact-input">Or leave your email or phone number.</label><div class="input-row"><input id="contact-input" name="contact" type="text" autocomplete="email" placeholder="How can I reach you?" required aria-describedby="contact-status"><button class="button primary" type="submit">Send ↗</button></div><p id="contact-status" role="status">I’ll get back to you.</p></form></section>`;
const mediaDialogs = `<dialog id="certificate-dialog" class="media-dialog" aria-labelledby="certificate-title"><header><h2 id="certificate-title">Certificate</h2><button class="icon-button" data-close aria-label="Close certificate">×</button></header><div class="certificate-image"><img id="certificate-image" alt=""></div><div class="dialog-bottom"><button id="certificate-prev">← Previous</button><a id="certificate-download" download>Download ↗</a><button id="certificate-zoom" aria-pressed="false">Zoom</button><button id="certificate-next">Next →</button></div></dialog><dialog id="video-dialog" class="media-dialog" aria-label="NextLeap podcast"><header><h2>NextLeap podcast</h2><button class="icon-button" data-close aria-label="Close video">×</button></header><div id="video-frame"></div><p><a class="underlink" href="https://www.youtube.com/watch?v=IlZNzD0GKhw">Watch on YouTube ${arr}</a></p></dialog>`;
writePage(
  "index.html",
  "Product, hardware & field notes",
  "Bengaluru product manager, former lawyer and hardware tinkerer. Selected Fabits work, local AI on a PS5, physical builds and a living notebook.",
  hero + workHome + benchProject + noteHome + about + contact + mediaDialogs,
);
function innerHero(title, desc) {
  return `<header class="inner-hero"><h1>${esc(title)}<span>.</span></h1><p>${esc(desc)}</p></header>`;
}
function projectRow(p, i) {
  const url = p.url || "/projects/" + p.slug + ".html",
    im = imgUrl(p);
  return `<a class="project-card" href="${esc(url)}" data-category="${esc(p.category)}" data-search="${esc([p.name, p.description, ...p.tags].join(" ").toLowerCase())}"><span class="idx">${num(i + 1)}</span><div class="index-image ${!im ? "line-art" : ""}">${im ? `<img loading="lazy" src="${im}" alt="">` : `<svg viewBox="0 0 90 60" aria-hidden="true"><path d="M0 32h15l4-14 5 29 6-39 5 40 5-24 3 8h7l4-12 5 22 5-32 6 29 5-13 3 7h13" fill="none" stroke="currentColor"/></svg>`}</div><div class="row-name"><h2>${esc(p.name)}</h2><small>${esc(p.description)}</small></div><div class="row-meta">${esc(p.category)}<small>${esc(p.status)}</small></div><span class="row-arrow" aria-hidden="true">↗</span></a>`;
}
writePage(
  "playground.html",
  "Project index",
  "Browse independent AI, software and hardware projects with working demos, build notes and honest status.",
  `<div class="wrap directory">${innerHero("Project index", "Some are public. Some are prototypes. A few exist because it was apparently easier to build them than walk across the room.")}<div class="directory-controls"><div class="filters" role="group" aria-label="Filter projects">${["All", "AI", "Tools", "Hardware"].map((f, i) => `<button data-filter="${f}" aria-pressed="${i === 0}">${f}</button>`).join("")}</div><label class="search"><span class="sr-only">Search projects</span><input type="search" id="project-search" placeholder="Search projects"></label></div><p id="project-count" role="status">${projects.length} projects</p><div class="directory-grid">${projects.map(projectRow).join("")}</div><p id="no-projects" hidden>No projects match. Try another search or filter.</p><p class="legacy-links">Also on this site: <a href="/game.html">Spot the fake CV</a> · <a href="/projects/bored.html">Bored?</a></p></div>`,
);
mkdirSync(new URL("blog/", root), { recursive: true });
writePage(
  "blog.html",
  "Field notes",
  "Experiments, measurements and unfinished questions from Ashar Rai Mujeeb’s workbench.",
  `<div class="wrap blog-archive">${innerHero("Field notes", "Experiments, measurements, and things that got more interesting when they didn’t work.")}<div class="notes-list">${noteRows()}</div><a class="underlink rss" href="/feed.xml">Subscribe via RSS ${arr}</a></div>`,
);
const back = (url, t) =>
  `<a class="back" href="${url}"><span aria-hidden="true">←</span> ${t}</a>`;
for (const n of notes) {
  const links = n.sources
    .map((s) => `<li><a href="${esc(s.url)}">${esc(s.label)} ${arr}</a></li>`)
    .join("");
  writePage(
    "blog/" + n.slug + ".html",
    n.title,
    n.description,
    `<div class="wrap detail">${back("/blog.html", "Field notes")}<header class="article-header"><h1>${esc(n.title)}<span>.</span></h1><p>${esc(n.description)}</p><div class="byline"><span>Ashar Rai Mujeeb</span><time datetime="${n.date}">${date(n.date)}</time><span>${timing(n)}</span></div></header><div class="article-layout"><aside class="contents"><h2>In this note</h2>${n.sections.map((s, i) => `<a href="#s${i + 1}">${esc(s.heading)}</a>`).join("")}</aside><article class="prose">${n.sections.map((s, i) => `<section id="s${i + 1}"><h2>${esc(s.heading)}</h2>${s.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("")}</section>`).join("")}<section><h2>Sources</h2><ul>${links}</ul></section><a class="underlink" href="/blog.html">All field notes ←</a></article></div></div>`,
    "article",
  );
}
const cleanLegacy = (h) =>
  String(h ?? "")
    .replace(
      /<div\b[^>]*>\s*(?:<span\b[^>]*>\s*[A-Z0-9 &\/.+:·•—–-]+\s*<\/span>\s*){1,4}<\/div>\s*(?=<h[1-3]\b)/g,
      "",
    )
    .replace(
      /<span[^>]*>\s*(?:PART [IVX]+[^<]*|\d+\s*\/\s*\d+)\s*<\/span>/gi,
      "",
    )
    .replace(/<div[^>]*>\s*<\/div>/gi, "")
    .replace(/\sstyle=(?:"[^"]*"|'[^']*')/gi, "")
    .replace(
      /target="_blank"(?!\srel=)/gi,
      'target="_blank" rel="noopener noreferrer"',
    )
    .replace(/<h1\b/gi, "<h2")
    .replace(/<\/h1>/gi, "</h2>");
function firstHeading(html, i) {
  return (
    html.match(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/i)?.[1] ||
    "Project note " + (i + 1)
  )
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
function cover(p) {
  if (p.video)
    return `<video class="article-cover contain" controls playsinline preload="none" poster="${imgUrl(p)}" aria-label="${esc(p.name)} prototype demo"><source src="${p.video}" type="video/mp4"></video>`;
  if (p.slug === "juke")
    return '<figure class="juke-figure"><div><span>5%</span><span aria-hidden="true">→</span><span>1.8%</span></div><figcaption>Repeated tracks · 110-prompt evaluation · Juke v1.1</figcaption></figure>';
  const im = imgUrl(p);
  return im
    ? `<img class="article-cover ${p.slug === "psllama" ? "robot" : ""}" src="${im}" alt="${esc(p.name)} project image">`
    : "";
}
for (const p of projects.filter((p) => !p.url)) {
  const d = details[p.slug];
  let main = "";
  if (d?.slides.length) {
    const deck = d.slides
      .map((s, i) => {
        const t = firstHeading(s, i);
        return `<details class="presentation-slide" ${i === 1 ? "open" : ""}><summary><span>${num(i + 1)} · ${esc(t)}</span></summary><div class="slide-render">${cleanLegacy(s)}</div></details>`;
      })
      .join("");
    main = `<h2>From the project deck</h2>${deck}`;
  } else main = p.longform || `<p>${esc(p.description)}</p>`;
  writePage(
    "projects/" + p.slug + ".html",
    p.name,
    p.description,
    `<div class="wrap detail">${back("/playground.html", "Project index")}<header class="article-header"><h1>${esc(p.name)}<span>.</span></h1><p>${esc(p.description)}</p></header><div class="article-layout"><aside class="contents"><h2>Project details</h2><p>${esc(p.status)}</p><p>${p.tags.map(esc).join(" · ")}</p>${p.external ? `<a href="${esc(p.external)}">${esc(p.externalLabel)} ${arr}</a>` : ""}<a href="/#contact">Ask about this build ${arr}</a></aside><article class="prose">${cover(p)}${main}</article></div></div>`,
    "article",
  );
}
for (const w of work) {
  const d = workData[w[0]],
    name = (s) => s.charAt(0) + s.slice(1).toLowerCase();
  writePage(
    "projects/work-" + w[0] + ".html",
    w[1],
    w[2],
    `<div class="wrap detail">${back("/#work", "Selected work")}<header class="article-header"><h1>${esc(w[1])}<span>.</span></h1><p>${esc(w[2])}</p></header><div class="article-layout"><aside class="contents"><h2>Case study</h2><p>Product Manager<br>Fabits · Bengaluru</p>${w[3] ? `<p class="case-stat">${esc(w[3])}<small>${esc(w[4])}</small></p>` : ""}${d.slides.map((s, i) => `<a href="#section-${i}">${esc(name(s.title))}</a>`).join("")}</aside><article class="prose"><img class="article-cover landscape" src="/bench/work/${w[5].replace(".png", ".webp")}" alt="${esc(w[1])} screens at Fabits">${d.slides.map((s, i) => `<section id="section-${i}"><h2>${esc(s.content.header)}</h2>${(s.content.metrics || []).map((m) => `<p><strong>${esc(m.value)}</strong> ${esc(m.label)}</p>`).join("")}${(s.content.sections || []).map((x) => `<h3>${esc(name(x.title))}</h3>${cleanLegacy(x.content)}`).join("")}</section>`).join("")}</article></div></div>`,
    "article",
  );
}
const bored = read("src/content/bored-archive.json");
writePage(
  "projects/bored.html",
  "Spot the fake CV",
  "An interactive hiring game from my project archive.",
  '<div class="wrap detail">' +
    back("/playground.html", "Project index") +
    '<header class="article-header"><h1>Spot the fake CV<span>.</span></h1><p>Can you tell which résumé bullet doesn’t belong?</p><p><a class="button primary" href="/game.html">Play the game →</a></p></header><article class="prose">' +
    cleanLegacy(bored.article) +
    "</article></div>",
);
writePage(
  "404.html",
  "Page not found",
  "The requested page does not exist.",
  '<div class="wrap detail"><header class="inner-hero"><h1>Loose screw<span>.</span></h1><p>This page is missing. The project index and field notes are still here.</p></header><a class="button primary" href="/">Back to the workbench ←</a></div>',
);
writeFileSync(
  new URL("projects.html", root),
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Project index | Ashar Rai Mujeeb</title><link rel="canonical" href="https://www.ashar.site/playground.html"><meta http-equiv="refresh" content="0;url=/playground.html"><a href="/playground.html">Open project index</a></html>\n',
);
const host = "https://www.ashar.site";
writeFileSync(
  new URL("public/feed.xml", root),
  '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Ashar Rai Mujeeb · Field notes</title><description>Field notes from my workbench.</description><link>' +
    host +
    '/blog.html</link><atom:link href="' +
    host +
    '/feed.xml" rel="self" type="application/rss+xml"/>' +
    notes
      .map(
        (n) =>
          `<item><title>${esc(n.title)}</title><link>${host + notePath(n)}</link><guid>${host + notePath(n)}</guid><description>${esc(n.description)}</description><pubDate>${new Date(n.date + "T00:00:00Z").toUTCString()}</pubDate></item>`,
      )
      .join("") +
    "</channel></rss>\n",
);
const all = [
  "/",
  "/playground.html",
  "/blog.html",
  ...projects.filter((p) => !p.url).map((p) => "/projects/" + p.slug + ".html"),
  ...work.map((w) => "/projects/work-" + w[0] + ".html"),
  ...notes.map(notePath),
];
writeFileSync(
  new URL("public/sitemap.xml", root),
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    all.map((u) => "<url><loc>" + host + u + "</loc></url>").join("") +
    "</urlset>\n",
);
console.log(
  "Built " +
    projects.length +
    " project entries, " +
    work.length +
    " product case studies and " +
    notes.length +
    " field notes.",
);
