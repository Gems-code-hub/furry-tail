// ─────────────────────────────────────────────────────────────────────
// main.js — shared behaviour across every page
// ─────────────────────────────────────────────────────────────────────

document.addEventListener("DOMContentLoaded", () => {
  hideLoadingScreen();
  setupNavToggle();
  markActiveNavLink();
  setupScrollReveal();
  setupBackToTop();
  setupPawTrail();
  setupThemeSwitcher();
  setupMusicToggle();
  animateCounters();
});

/* ── Loading screen ─────────────────────────────────────────────── */
function hideLoadingScreen() {
  const screen = document.getElementById("loading-screen");
  if (!screen) return;
  window.addEventListener("load", () => {
    setTimeout(() => screen.classList.add("hidden"), 350);
  });
  // Safety net in case 'load' already fired
  if (document.readyState === "complete") {
    setTimeout(() => screen.classList.add("hidden"), 350);
  }
}

/* ── Mobile nav toggle ───────────────────────────────────────────── */
function setupNavToggle() {
  const toggle = document.getElementById("nav-toggle");
  const links = document.getElementById("nav-links");
  if (!toggle || !links) return;
  toggle.addEventListener("click", () => {
    links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", links.classList.contains("open"));
  });
  links.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => links.classList.remove("open"))
  );
}

/* ── Highlight the current page in the nav ──────────────────────── */
function markActiveNavLink() {
  const current = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a[href]").forEach((a) => {
    const href = a.getAttribute("href");
    if (href === current) a.classList.add("active");
  });
}

/* ── Scroll-triggered reveal animation ──────────────────────────── */
function setupScrollReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  items.forEach((item) => observer.observe(item));
}

/* ── Back-to-top button ──────────────────────────────────────────── */
function setupBackToTop() {
  const btn = document.getElementById("back-to-top");
  if (!btn) return;
  window.addEventListener("scroll", () => {
    btn.classList.toggle("show", window.scrollY > 500);
  });
  btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

/* ── Floating paw-print cursor trail (desktop only, respects reduced motion) ── */
function setupPawTrail() {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = window.matchMedia("(pointer: coarse)").matches;
  if (prefersReducedMotion || isTouch) return;

  let lastSpawn = 0;
  const pawSVG = `<svg viewBox="0 0 64 64" class="paw-trail"><path d="M20 40c8-4 16-4 24 0 6 3 8 10 4 15-4 4-10 4-16 2-6-2-12-2-18 0-6 2-12 0-14-6-2-6 2-11 8-13 4-1 8-1 12 2z"/><circle cx="14" cy="24" r="6"/><circle cx="28" cy="14" r="6"/><circle cx="44" cy="14" r="6"/><circle cx="56" cy="26" r="6"/></svg>`;

  document.addEventListener("mousemove", (e) => {
    const now = Date.now();
    if (now - lastSpawn < 180) return;
    lastSpawn = now;
    const paw = document.createElement("div");
    paw.innerHTML = pawSVG;
    const el = paw.firstElementChild;
    el.style.left = `${e.clientX - 7}px`;
    el.style.top = `${e.clientY - 7}px`;
    el.style.setProperty("--r", `${Math.random() * 40 - 20}deg`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 900);
  });
}

/* ── Theme switcher (dark default, "dusk" alt for those who want it lighter) ── */
function setupThemeSwitcher() {
  const btn = document.getElementById("theme-toggle");
  if (!btn) return;
  const saved = localStorage.getItem("furrytail-theme");
  if (saved === "dusk") document.body.classList.add("theme-dusk");

  btn.addEventListener("click", () => {
    document.body.classList.toggle("theme-dusk");
    localStorage.setItem(
      "furrytail-theme",
      document.body.classList.contains("theme-dusk") ? "dusk" : "dark"
    );
  });
}

/* ── Ambient music toggle (uses a user-supplied /assets/purring.mp3 if present) ── */
function setupMusicToggle() {
  const btn = document.getElementById("music-toggle");
  if (!btn) return;
  const audio = new Audio("/assets/purring.mp3");
  audio.loop = true;
  audio.volume = 0.35;
  let playing = false;

  btn.addEventListener("click", () => {
    playing = !playing;
    if (playing) {
      audio.play().catch(() => {
        // No audio file provided yet — fail silently in demo mode
        playing = false;
      });
    } else {
      audio.pause();
    }
    btn.classList.toggle("active", playing);
    btn.setAttribute("aria-pressed", String(playing));
  });
}

/* ── Animated counters (data-target="123") ──────────────────────── */
function animateCounters() {
  const counters = document.querySelectorAll("[data-count]");
  if (!counters.length) return;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        const target = parseInt(entry.target.dataset.count, 10);
        const duration = 1400;
        const start = performance.now();
        function tick(now) {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          entry.target.textContent = Math.round(eased * target).toLocaleString();
          if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    },
    { threshold: 0.4 }
  );
  counters.forEach((c) => observer.observe(c));
}
