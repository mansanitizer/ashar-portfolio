document.documentElement.classList.add("js");
const $ = (s) => document.querySelector(s),
  menu = $("#menu-switch"),
  nav = $("#site-nav");
function closeMenu() {
  nav?.classList.remove("is-open");
  menu?.setAttribute("aria-expanded", "false");
  if (menu) menu.textContent = "Menu";
}
menu?.addEventListener("click", () => {
  const b = menu.getAttribute("aria-expanded") !== "true";
  menu.setAttribute("aria-expanded", String(b));
  nav.classList.toggle("is-open", b);
  menu.textContent = b ? "Close" : "Menu";
});
nav?.addEventListener("click", closeMenu);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu?.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menu.focus();
  }
});
const instrument = $("#instrument"),
  motion = matchMedia("(prefers-reduced-motion: reduce)");
const reduced = () => motion.matches;
if ("IntersectionObserver" in window && !reduced()) {
  const observer = new IntersectionObserver(
    (entries) =>
      entries
        .filter((x) => x.isIntersecting)
        .forEach((x) => {
          x.target.classList.add("entered");
          observer.unobserve(x.target);
        }),
    { threshold: 0.07 },
  );
  document.querySelectorAll(".section-head,.note-row,.podcast").forEach((n) => {
    n.classList.add("reveal");
    observer.observe(n);
  });
}
if (instrument) {
  const button = $("#inspect-button"),
    stage = $("#model-stage"),
    controls = $("#model-tools"),
    caption = $("#figure-state"),
    status = $("#model-status"),
    assembly = $("#assemble"),
    poster = $("#model-poster");
  let viewer = null,
    assembled = false,
    fallback = false,
    loading = false,
    session = 0;
  button.hidden = false;
  function set(v) {
    assembled = v;
    assembly.textContent = v ? "Explode" : "Assemble";
    assembly.setAttribute("aria-pressed", String(v));
    caption.textContent =
      "Concept study · " + (v ? "Assembled" : "Exploded view");
    poster.src = v
      ? "/bench/pocket-assembled.webp"
      : "/bench/pocket-render.webp";
    poster.alt = v
      ? "Assembled pocket terminal concept with an e-ink screen, rotary control and orange housing."
      : "Exploded concept rendering of the pocket terminal, circuit board and orange enclosure.";
    viewer?.assemble(v);
  }
  function still() {
    viewer?.dispose();
    viewer = null;
    fallback = true;
    instrument.classList.remove("is-live");
    $("#rotate-l").hidden = $("#rotate-r").hidden = true;
    controls.hidden = false;
    caption.textContent = "Concept study · Studio views";
    status.textContent =
      "Interactive 3D is unavailable. Switch between the two rendered assembly views.";
    button.querySelector("span").textContent = "Studio views";
  }
  async function inspect() {
    if (loading) return;
    if (!controls.hidden) {
      assembly.focus();
      return;
    }
    loading = true;
    const n = ++session;
    button.disabled = true;
    button.querySelector("span").textContent = "Opening…";
    try {
      if (fallback) {
        still();
        return;
      }
      const { makeViewer } = await import("./viewer.js");
      const v = await makeViewer($("#model-canvas"), reduced, still);
      if (n !== session) {
        v.dispose();
        return;
      }
      viewer = v;
      instrument.classList.add("is-live");
      controls.hidden = false;
      button.querySelector("span").textContent = "Inspecting";
      status.textContent =
        "Drag to rotate or use the rotation buttons. Choose Assemble to fit the parts together.";
      assembly.focus();
    } catch {
      still();
      assembly.focus();
    } finally {
      loading = false;
      button.disabled = false;
    }
  }
  function exit() {
    session++;
    viewer?.dispose();
    viewer = null;
    instrument.classList.remove("is-live");
    controls.hidden = true;
    set(false);
    button.querySelector("span").textContent = fallback
      ? "Studio views"
      : "Inspect in 3D";
    status.textContent = "Back to exploded studio render.";
    button.focus();
  }
  button.addEventListener("click", inspect);
  assembly.addEventListener("click", () => set(!assembled));
  $("#rotate-l").addEventListener("click", () => viewer?.rotate(-1));
  $("#rotate-r").addEventListener("click", () => viewer?.rotate(1));
  $("#model-exit").addEventListener("click", exit);
  instrument.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !controls.hidden) {
      e.preventDefault();
      exit();
    }
  });
  let inView = true,
    frame = 0;
  function move() {
    frame = 0;
    if (reduced() || !inView || viewer || !controls.hidden) return;
    const offset = Math.min(
      6,
      Math.max(
        -6,
        (innerHeight * 0.37 - stage.getBoundingClientRect().top) * 0.017,
      ),
    );
    poster.style.setProperty("--drift", offset + "px");
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((es) => {
      inView = es[0].isIntersecting;
      if (inView) move();
    }).observe(stage);
    window.addEventListener(
      "scroll",
      () => {
        if (inView && !frame && !reduced()) frame = requestAnimationFrame(move);
      },
      { passive: true },
    );
  }
}
