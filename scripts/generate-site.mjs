import { writeFileSync, readFileSync, mkdirSync, existsSync } from "node:fs";
import { projects as archive } from "../src/content/projects.js";
import { workData } from "../src/content/work.js";
import { featured, work, social } from "../src/content/bench.js";
const root = new URL("../", import.meta.url),
  read = (f) => JSON.parse(readFileSync(new URL(f, root)));
const details = read("src/content/project-details.json");
const narratives = read("src/content/case-narratives.json");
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
const mark = '<span class="wordmark" aria-hidden="true">arm<span>.</span></span>';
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
    ["#795500", "Gold"],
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
  const head = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="theme-color" content="#fbfaf7"><title>${esc(title)} | Ashar Rai Mujeeb</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${u}"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/manifest.json"><link rel="alternate" type="application/rss+xml" title="Ashar’s field notes" href="/feed.xml"><meta property="og:type" content="${type}"><meta property="og:site_name" content="Ashar Rai Mujeeb"><meta property="og:title" content="${esc(title)} | Ashar Rai Mujeeb"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${u}"><meta property="og:image" content="https://www.ashar.site/bench/og-portfolio.jpg"><meta name="twitter:card" content="summary_large_image"><link rel="preload" href="/bench/fonts/work-bold.woff" as="font" type="font/woff" crossorigin>${home ? '<link rel="preload" as="image" href="/bench/ashar.webp" fetchpriority="high">' : ""}<script type="module" src="/src/site.js"></script><noscript><style>#contact-form,#settings-open,#shortcuts-open,.creds{display:none}.mast-in{height:auto;min-height:60px;flex-wrap:wrap;padding-block:10px}.mast nav{margin-left:0}.mast-tools{display:none}</style></noscript></head>`;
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
const hero = `<section class="hero editorial-hero wrap"><div class="hero-copy"><h1>I build investment products. <span>And things I wish existed.</span></h1><p class="hero-body">I’m Ashar Rai Mujeeb. I used to practise criminal law; now I manage products at Fabits in Bengaluru. I work with design, engineering and compliance to make investing easier. Outside work, I build AI systems, software and hardware to understand what technology can actually do.</p><div class="hero-actions"><a class="button primary" href="#work">See my work <span aria-hidden="true">↓</span></a><a class="underlink" href="#projects">Explore my builds <span aria-hidden="true">↓</span></a>${cv}</div></div><figure class="identity-portrait" data-depth><div class="portrait-mat"><img src="/bench/ashar.webp" width="600" height="613" fetchpriority="high" alt="Ashar Rai Mujeeb in a blue suit and red tie"></div><figcaption><span>Product manager, lawyer, nerd.</span><span>Bengaluru, India</span></figcaption></figure></section>`;
const kycWork=work.find(w=>w[0]==="ux-enhancement");
const workRest=work.filter(w=>w!==kycWork);
const outcome = (headline, label, before, after, n) => `<figure class="result-insight"><figcaption>${esc(label)}</figcaption><strong>${esc(headline)}</strong>${before===null?'':`<div class="comparison" role="img" aria-label="${esc(label+': '+before+' percent before, '+after+' percent after')}"><div><span>Before</span><i style="--value:${before}%"></i><b>${before}%</b></div><div><span>After</span><i style="--value:${after}%"></i><b>${after}%</b></div></div>`}</figure>`;
const workHome = `<section class="section wrap product-work" id="work"><div class="section-head"><h2>Making investing easier.</h2><p>At Fabits, I own product journeys from the first interaction to the investment itself. These are the outcomes and decisions behind the products we shipped.</p></div><a class="kyc-feature" href="/projects/work-ux-enhancement.html"><div class="case-kicker"><h3>Digital onboarding, without the two‑day wait.</h3><p>Manual identity verification was a barrier to investing. We integrated biometric KYC, designed the verification journey and handled the underlying compliance requirements.</p><span class="underlink">Read the onboarding case study ${arr}</span></div><div class="case-proof">${outcome('2 days → 3.5 min','Average onboarding time',null,null)}${outcome('48% → 72%','KYC completion',48,72)}</div></a><div class="work-achievement"><strong>14% → 29%</strong><div><h3>More onboarded users became investors.</h3><p>Across the mutual funds, IPO, SGB and basket products we launched, the activation-to-invest rate more than doubled.</p></div></div><div class="evidence-work-grid">${workRest.map((w,i)=>`<a class="case-tile" href="/projects/work-${w[0]}.html"><div class="case-thumb" data-depth><img src="/bench/work/${w[5].replace('.png',['product-launches','user-growth','compliance'].includes(w[0])?'-detail.webp':'.webp')}" loading="lazy" alt="From the original Fabits case study: ${esc(w[1])}"></div><div class="case-caption"><div><h3>${esc(w[1])}</h3><p>${esc(w[2])}</p></div><span aria-hidden="true">↗</span></div></a>`).join('')}</div></section>`;
const groups = [
  {name:"Models & local inference",description:"Running models myself helps me understand the limits of latency, compute and the quality of their outputs.",slugs:["psllama","juke"]},
  {name:"AI product prototypes",description:"Experiments with AI interfaces for specific problems: discovery, commerce, voice, habits and nutrition.",slugs:["rabbithole","kit","openupi","dwaar","duomaxxing","foodbuddy"]},
  {name:"Automation & tools",description:"Workflows for reliable context retrieval, everyday tasks and publishing.",slugs:["fileops","blinkit-tools","pdf-proofreader","n8n-automations","gitship-news"]},
  {name:"Hardware & physical interfaces",description:"I’m exploring what software can do when the interface is a physical device instead of a touchscreen. These builds bring software and electronics into the same product. I’m also exploring 3D printing.",slugs:["blindpay-esp32","gg-eink"]}
];
const getProject=(slug)=>projects.find(p=>p.slug===slug);
const buildHref=(p)=>p.url || "/projects/"+p.slug+".html";
const benchProject=`<section class="builds-section" id="projects"><div class="wrap"><div class="section-head"><h2>I learn by building.</h2><p>Making things gives me a better understanding of what to ask of engineering, where a product will break, and what is worth measuring.</p></div><div class="build-showcase"><a class="build-feature ps-feature" href="/projects/psllama.html"><figure class="build-visual ps-visual" data-depth><img src="/bench/psllama-robot.webp" alt="Actual simulated robotic-arm output from PSllama" loading="lazy"><figcaption>OpenVLA simulation running on a PS5</figcaption></figure><div class="build-caption"><h3>PSllama <span aria-hidden="true">↗</span></h3><p>A PlayStation 5 running local language, speech and vision models, and a simulated robot policy on its GPU.</p><div class="build-fact"><strong>0.79 s</strong><small>to transcribe eight seconds of speech in the test run</small></div></div></a><div class="build-side"><a class="build-feature juke-feature" href="/projects/juke.html"><div class="juke-data"><div class="juke-label">Repeated tracks in 110 prompts</div><strong>5% <span aria-hidden="true">→</span> 1.8%</strong><div aria-hidden="true"><i></i><i></i></div></div><div class="build-caption"><h3>Juke <span aria-hidden="true">↗</span></h3><p>A fine-tuned 1.7B playlist model. Editing four attention heads reduced repeated tracks in a controlled evaluation.</p></div></a><a class="build-feature gg-feature" href="/projects/gg-eink.html"><div class="gg-visual"><img src="/bench/eink.webp" alt="Frame from the original GG e-ink learning prototype demo" loading="lazy"><div><h3>GG — E-ink Learner <span aria-hidden="true">↗</span></h3><p>Exploring calmer screen time for children: take a picture, ask a question, read the answer on e-ink.</p><small>2024 prototype · Demo</small></div></div></a></div></div><div class="builds-catalogue">${groups.map(g=>`<section class="builds-group"><h3>${esc(g.name)}</h3><p>${esc(g.description)}</p><ul>${g.slugs.map(slug=>{const p=getProject(slug);return `<li><a href="${buildHref(p)}">${esc(p.name)}<span aria-hidden="true">↗</span></a></li>`}).join("")}</ul></section>`).join("")}</div><a class="underlink archive-link" href="/playground.html">Browse the complete project archive (${projects.length}) ${arr}</a></div></section>`;
const noteHome = `<section id="notes" class="section wrap note-home"><div class="section-head"><h2>Field notes.</h2><p>What I tried, what I measured and what I learned along the way. <a class="underlink" href="/blog.html">Read the blog ${arr}</a></p></div><div class="notes-list">${noteRows()}</div></section>`;
const about = `<section class="about-band" id="about"><div class="wrap"><div class="section-head about-heading"><h2>Before product, law.</h2><p>My route into technology has been anything but linear.</p></div><div class="story-layout"><div class="story-copy"><p>I spent four years practising criminal law in Delhi. In litigation, I learnt to work through evidence, explain complex issues to very different audiences and build an argument from first principles.</p><p>In 2023, I joined Fabits as a product manager. Those same skills help me work with engineers, designers, users and compliance teams: understand the problem, weigh the evidence and decide what to ship.</p><div class="career-timeline"><div><span>2019–2023</span><strong>Practising advocate</strong><small>Criminal law · Delhi</small></div><div><span>2023–present</span><strong>Product manager, Fabits</strong><small>Fintech · Bengaluru</small></div></div>${cv}</div><div class="podcast" id="nextleap"><a href="https://www.youtube.com/watch?v=IlZNzD0GKhw" id="video-open" class="podcast-poster" aria-label="Play Ashar’s NextLeap podcast"><img src="/bench/nextleap-original.jpg" loading="lazy" width="1280" height="720" alt="Original NextLeap YouTube thumbnail: Quit Law. Became PM. featuring Ashar Rai Mujeeb"><span class="play-circle" aria-hidden="true"><svg viewBox="0 0 18 18" width="17" height="17"><path d="M5 3l11 6-11 6z" fill="currentColor"/></svg></span></a><div><h3>How I became a product manager.</h3><p>I talked to NextLeap about moving from law into product, and what the transition taught me.</p><a class="underlink" href="https://www.youtube.com/watch?v=IlZNzD0GKhw">Watch on YouTube ${arr}</a></div></div></div><div id="skills" class="skills"><h3>What I work with</h3><dl>${[
  ["Product","Research, discovery, stakeholder communication, prioritisation, delivery, Jira, Confluence."],
  ["Design & data","Figma, wireframes, MySQL, Mixpanel, funnel analysis and instrumentation."],
  ["Software","Python, JavaScript, TypeScript, Next.js, FastAPI, APIs, Supabase, Redis."],
  ["AI systems","Local inference, Vulkan, model evaluation and fine-tuning, agent interfaces and MCP."],
  ["Cloud & ops","Google Cloud Run, AWS EC2, Railway, Proxmox, Twingate and home labs."],
  ["Hardware","3D printing, embedded C, ESP32, Arduino, Raspberry Pi, e-ink and cellular modules."]
].map(([l,t])=>`<div><dt>${l}</dt><dd>${t}</dd></div>`).join("")}</dl></div><div class="creds"><h3>Education & credentials</h3><div><div class="education"><strong>Symbiosis Law School, Pune</strong><small>LLB · Cyber Law &amp; Intellectual Property Law, 2012–2017</small></div>${[
["NextLeap Fellowship","Top Fellow · Product Management","2023","cert1"],
["Generative AI Specialization","IBM · Product managers","2025","cert2"],
["Mixpanel Certification","Product School · Analytics","2023","cert3"]
].map(([n,d,y,id])=>`<button class="credential" data-certificate="${id}" data-title="${n}"><span><strong>${n}</strong><small>${d}</small></span><span>${y} ↗</span></button>`).join("")}</div></div></div></section>`;
const contact = `<section class="wrap contact" id="contact"><div><h2>Let’s talk.</h2><p>If you have a product problem, a technical idea or something you want to build together, get in touch.</p><a class="contact-mail" href="mailto:asharrm18@gmail.com">asharrm18@gmail.com ${arr}</a><div class="contact-other"><a href="tel:+917378666101">Call</a><a href="https://wa.me/917378666101">WhatsApp ↗</a></div></div><form id="contact-form" novalidate><label for="contact-input">Or leave your email or phone number.</label><div class="input-row"><input id="contact-input" name="contact" type="text" autocomplete="email" placeholder="How can I reach you?" required aria-describedby="contact-status"><button class="button primary" type="submit">Send ↗</button></div><p id="contact-status" role="status">I’ll get back to you.</p></form></section>`;
const mediaDialogs = `<dialog id="certificate-dialog" class="media-dialog" aria-labelledby="certificate-title"><header><h2 id="certificate-title">Certificate</h2><button class="icon-button" data-close aria-label="Close certificate">×</button></header><div class="certificate-image"><img id="certificate-image" alt=""></div><div class="dialog-bottom"><button id="certificate-prev">← Previous</button><a id="certificate-download" download>Download ↗</a><button id="certificate-zoom" aria-pressed="false">Zoom</button><button id="certificate-next">Next →</button></div></dialog><dialog id="video-dialog" class="media-dialog" aria-label="NextLeap podcast"><header><h2>NextLeap podcast</h2><button class="icon-button" data-close aria-label="Close video">×</button></header><div id="video-frame"></div><p><a class="underlink" href="https://www.youtube.com/watch?v=IlZNzD0GKhw">Watch on YouTube ${arr}</a></p></dialog>`;
writePage(
  "index.html",
  "Product manager & builder",
  "Ashar Rai Mujeeb, product manager at Fabits and former criminal litigator. Selected product outcomes, AI and hardware projects, and field notes.",
  hero + workHome + benchProject + about + noteHome + contact + mediaDialogs,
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
  `<div class="wrap directory">${innerHero("Project index", "Software, AI systems and hardware I have built to explore product ideas. Browse the working demos, source code and original project presentations.")}<div class="directory-controls"><div class="filters" role="group" aria-label="Filter projects">${["All", "AI", "Tools", "Hardware"].map((f, i) => `<button data-filter="${f}" aria-pressed="${i === 0}">${f}</button>`).join("")}</div><label class="search"><span class="sr-only">Search projects</span><input type="search" id="project-search" placeholder="Search projects"></label></div><p id="project-count" role="status">${projects.length} projects</p><div class="directory-grid">${groups.map(g=>`<section class="directory-group"><h2>${esc(g.name)}</h2><p>${esc(g.description)}</p>${g.slugs.map((slug,i)=>projectRow(getProject(slug),i)).join("")}</section>`).join("")}</div><p id="no-projects" hidden>No projects match. Try another search or filter.</p><p class="legacy-links">Also on this site: <a href="/game.html">Spot the fake CV</a> · <a href="/projects/bored.html">Bored?</a></p></div>`,
);
mkdirSync(new URL("blog/", root), { recursive: true });
writePage(
  "blog.html",
  "Field notes",
  "Experiments, measurements and unfinished questions from Ashar Rai Mujeeb.",
  `<div class="wrap blog-archive">${innerHero("Field notes", "Notes on practical experiments in AI, software and hardware: what I tried, how I measured it and what surprised me.")}<div class="notes-list">${noteRows()}</div><a class="underlink rss" href="/feed.xml">Subscribe via RSS ${arr}</a></div>`,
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
    main = (p.longform || "") + `<h2>From the project deck</h2>${deck}`;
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
  const d=workData[w[0]],n=narratives[w[0]],
       name=(s)=>s.charAt(0)+s.slice(1).toLowerCase();
  const oldDeck = d.slides.map((slide,i)=>`<details class="presentation-slide"><summary>${esc(name(slide.title))}</summary><div class="slide-render"><h3>${esc(slide.content.header)}</h3>${(slide.content.sections||[]).map(x=>`<h4>${esc(name(x.title))}</h4>${cleanLegacy(x.content)}`).join("")}</div></details>`).join("");
  const im=w[5].replace(".png", ['product-launches','user-growth','compliance'].includes(w[0])?"-detail.webp":".webp");
  const proof=w[0]==="ux-enhancement" ? `<div class="case-result-strip"><div><strong>2 days → 3.5 min</strong><span>Average onboarding time</span></div><div><strong>48% → 72%</strong><span>KYC completion</span></div></div>` :
      ['product-launches','user-growth','analytics'].includes(w[0]) ? `<div class="case-result-strip"><div><strong>14% → 29%</strong><span>Activation-to-invest across the four investment launches</span></div></div>` :
      w[0]==="upi-autopay" ? `<div class="case-result-strip"><div><strong>21% → 33%</strong><span>Repeat-investment rate associated with segmentation &amp; nudges</span></div></div>` : "";
  writePage("projects/work-"+w[0]+".html",n.heading,n.intro,
    `<div class="wrap detail case-page">${back("/#work","Selected work")}<header class="article-header"><h1>${esc(n.heading)}<span>.</span></h1><p>${esc(n.intro)}</p></header>${proof}<div class="article-layout"><aside class="contents"><h2>Case study</h2><p>Product Manager<br>Fabits · Bengaluru</p>${n.sections.map((sec,i)=>`<a href="#section-${i}">${esc(sec[0])}</a>`).join("")}<a href="#original-deck">Original project notes</a></aside><article class="prose">${n.sections.map((sec,i)=>`<section id="section-${i}"><h2>${esc(sec[0])}</h2><p>${esc(sec[1])}</p></section>${i===0 && ['product-launches','user-growth','compliance'].includes(w[0])?`<figure class="work-detail-figure"><img class="article-cover landscape" src="/bench/work/${im}" alt="${esc(n.heading)} product interface from the original case study"><figcaption>Interface from the original case study.</figcaption></figure>`:""}`).join("")}<section id="original-deck"><h2>Original project notes</h2><p>The original presentation and supporting detail, preserved for reference.</p><img class="article-cover landscape" loading="lazy" src="/bench/work/${w[5].replace(".png",".webp")}" alt="Original ${esc(n.heading)} presentation cover">${oldDeck}</section><a class="underlink" href="/#work">All product case studies ←</a></article></div></div>`,"article");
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
  '<div class="wrap detail"><header class="inner-hero"><h1>Page not found<span>.</span></h1><p>This page is missing. The project index and field notes are still here.</p></header><a class="button primary" href="/">Back to the portfolio ←</a></div>',
);
writeFileSync(
  new URL("projects.html", root),
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Project index | Ashar Rai Mujeeb</title><link rel="canonical" href="https://www.ashar.site/playground.html"><meta http-equiv="refresh" content="0;url=/playground.html"><a href="/playground.html">Open project index</a></html>\n',
);
const host = "https://www.ashar.site";
writeFileSync(
  new URL("public/feed.xml", root),
  '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Ashar Rai Mujeeb · Field notes</title><description>Notes on experiments in AI, software, hardware and product.</description><link>' +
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
