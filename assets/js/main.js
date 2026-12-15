const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Mobile menu
const toggle = $("#navToggle"), links = $("#navLinks");
toggle.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  toggle.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
});
$$("a", links).forEach((a) => a.addEventListener("click", () => {
  links.classList.remove("open"); toggle.classList.remove("open"); toggle.setAttribute("aria-expanded", "false");
}));

// Theme toggle (remembers choice)
$("#themeToggle").addEventListener("click", () => {
  const dark = document.documentElement.getAttribute("data-theme") === "dark";
  const next = dark ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  try { localStorage.setItem("theme", next); } catch (e) {}
});

// Scroll: nav shadow, progress bar, back-to-top, timeline fill
const nav = $(".nav"), progress = $("#progress"), toTop = $("#toTop");
const timeline = $("#timeline"), fill = $("#timelineFill");
const onScroll = () => {
  const y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
  nav.classList.toggle("scrolled", y > 10);
  progress.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
  toTop.classList.toggle("show", y > 700);
  if (timeline) {
    const r = timeline.getBoundingClientRect();
    const p = Math.min(Math.max((innerHeight * 0.6 - r.top) / r.height, 0), 1);
    fill.style.height = p * (r.height - 16) + "px";
  }
};
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();
toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// Reveal on scroll, with a small stagger inside grids
$$(".cards, .timeline").forEach((group) =>
  $$(":scope > .reveal", group).forEach((el, i) => el.style.setProperty("--d", (i % 6) * 0.08 + "s")));
const revealObs = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add("visible"); revealObs.unobserve(e.target); }
}), { threshold: 0.12 });
$$(".reveal").forEach((el) => revealObs.observe(el));

// Active nav link (multi-page: highlight the current page)
const here = (location.pathname.split("/").pop() || "index.html").toLowerCase();
$$("a", links).forEach((a) => {
  if ((a.getAttribute("href") || "").toLowerCase() === here) { a.classList.add("active"); a.setAttribute("aria-current", "page"); }
});

// Count-up stats
const countObs = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (!e.isIntersecting) return;
  const el = e.target, target = parseFloat(el.dataset.count), suffix = el.dataset.suffix || "";
  const dec = el.dataset.count.includes(".") ? 1 : 0, start = performance.now(), dur = 1400;
  const step = (now) => {
    const p = Math.min((now - start) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
    el.textContent = (target * eased).toFixed(dec) + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  countObs.unobserve(el);
}), { threshold: 0.6 });
if (!reduceMotion) $$("[data-count]").forEach((c) => countObs.observe(c));

// Typing headline
const typed = $("#typed");
if (typed && !reduceMotion) {
  const words = typed.dataset.words.split("|");
  let w = 0, c = words[0].length, deleting = true;
  const tick = () => {
    const word = words[w];
    c += deleting ? -1 : 1;
    typed.textContent = word.slice(0, c);
    let delay = deleting ? 45 : 85;
    if (!deleting && c === word.length) { deleting = true; delay = 1800; }
    else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = 300; }
    setTimeout(tick, delay);
  };
  setTimeout(tick, 2000);
}

// Project filters
const filters = $$(".filter"), projects = $$("#projectGrid .project");
filters.forEach((btn) => btn.addEventListener("click", () => {
  filters.forEach((b) => b.classList.toggle("active", b === btn));
  const f = btn.dataset.filter;
  projects.forEach((p) => {
    const cats = p.dataset.cat.split(" ");
    const show = f === "all" || cats.includes(f) || cats.includes("all");
    p.classList.toggle("is-hidden", !show);
    if (show) { p.classList.remove("pop"); void p.offsetWidth; p.classList.add("pop", "visible"); }
  });
}));

// Footer year
$("#year").textContent = new Date().getFullYear();


// Expertise proficiency rings
const C = 2 * Math.PI * 26;
const ringObs = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (!e.isIntersecting) return;
  const ring = e.target, lvl = +ring.dataset.level, label = $(".ring__pct", ring);
  $(".ring__fg", ring).style.strokeDashoffset = C * (1 - lvl / 100);
  if (reduceMotion) { label.textContent = lvl + "%"; }
  else {
    const start = performance.now(), dur = 1400;
    const step = (now) => {
      const p = Math.min((now - start) / dur, 1);
      label.textContent = Math.round(lvl * (1 - Math.pow(1 - p, 3))) + "%";
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  ringObs.unobserve(ring);
}), { threshold: 0.5 });
$$(".ring").forEach((r) => ringObs.observe(r));
