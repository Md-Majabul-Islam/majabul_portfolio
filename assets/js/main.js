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


// Dashboard gallery viewer (lightbox)
const galleryLinks = $$("a[data-gallery]");
if (galleryLinks.length) {
  const box = document.createElement("div");
  box.className = "lightbox";
  box.hidden = true;
  box.innerHTML = `
    <div class="lightbox__dialog" role="dialog" aria-modal="true" aria-labelledby="lightboxTitle">
      <div class="lightbox__bar">
        <p class="lightbox__title" id="lightboxTitle"></p>
        <span class="lightbox__count" aria-live="polite"></span>
        <button class="lightbox__btn lightbox__close" type="button" aria-label="Close viewer">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.3 5.7 13.4 10.6 12 12l6.3 6.3-1.4 1.4L12 14.8l-4.9 4.9-1.4-1.4L10.6 13.4 12 12 5.7 5.7l1.4-1.4L12 9.2l4.9-4.9z"/></svg>
        </button>
      </div>
      <figure class="lightbox__stage">
        <button class="lightbox__btn lightbox__nav lightbox__prev" type="button" aria-label="Previous picture">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.4 7.4 14 6l-6 6 6 6 1.4-1.4L10.8 12z"/></svg>
        </button>
        <img class="lightbox__img" alt="" />
        <button class="lightbox__btn lightbox__nav lightbox__next" type="button" aria-label="Next picture">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.6 16.6 10 18l6-6-6-6-1.4 1.4 4.6 4.6z"/></svg>
        </button>
        <figcaption class="lightbox__caption"></figcaption>
      </figure>
    </div>`;
  document.body.appendChild(box);

  const img = $(".lightbox__img", box), cap = $(".lightbox__caption", box),
    count = $(".lightbox__count", box), title = $(".lightbox__title", box),
    prev = $(".lightbox__prev", box), next = $(".lightbox__next", box), close = $(".lightbox__close", box);
  let items = [], idx = 0, opener = null;

  const show = (i) => {
    idx = (i + items.length) % items.length;
    const it = items[idx];
    img.src = it.src;
    img.alt = `${title.textContent}, ${it.caption}`;
    cap.textContent = it.caption;
    count.textContent = `${idx + 1} / ${items.length}`;
  };
  const open = (link) => {
    try { items = JSON.parse(link.dataset.gallery); } catch (err) { return false; }
    if (!items.length) return false;
    opener = link;
    const card = link.closest(".project");
    title.textContent = card ? $("h3", card).textContent : "Dashboard";
    box.classList.toggle("is-single", items.length < 2);
    show(0);
    box.hidden = false;
    document.documentElement.classList.add("lightbox-open");
    requestAnimationFrame(() => box.classList.add("is-open"));
    close.focus();
    return true;
  };
  const shut = () => {
    box.classList.remove("is-open");
    box.hidden = true;
    document.documentElement.classList.remove("lightbox-open");
    img.removeAttribute("src");
    if (opener) opener.focus();
  };

  galleryLinks.forEach((a) => a.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    if (open(a)) e.preventDefault();
  }));
  prev.addEventListener("click", () => show(idx - 1));
  next.addEventListener("click", () => show(idx + 1));
  close.addEventListener("click", shut);
  box.addEventListener("click", (e) => {
    if (e.target === box || e.target.classList.contains("lightbox__stage") || e.target.classList.contains("lightbox__dialog")) shut();
  });
  document.addEventListener("keydown", (e) => {
    if (box.hidden) return;
    if (e.key === "Escape") shut();
    else if (e.key === "ArrowLeft" && items.length > 1) show(idx - 1);
    else if (e.key === "ArrowRight" && items.length > 1) show(idx + 1);
    else if (e.key === "Tab") {
      const f = $$("button", box).filter((b) => b.offsetParent !== null);
      const first = f[0], last = f[f.length - 1];
      if (!box.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  let sx = null, sy = null;
  box.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  box.addEventListener("touchend", (e) => {
    if (sx === null || items.length < 2) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(idx + (dx < 0 ? 1 : -1));
    sx = sy = null;
  });
}
