// ─────────────────────────────────────────────────────────────────────
// gallery.js — auto-loads whatever the admin drops into
// /gallery/photos and /gallery/videos via GET /api/gallery
// ─────────────────────────────────────────────────────────────────────

let allPhotos = [];
let allVideos = [];
let activeCategory = "all";
let activeSearch = "";

document.addEventListener("DOMContentLoaded", () => {
  loadGallery();
  setupFilters();
  setupSearch();
  setupLightbox();
});

async function loadGallery() {
  const grid = document.getElementById("photo-grid");
  const videoGrid = document.getElementById("video-grid");
  try {
    const res = await fetch("/api/gallery");
    const data = await res.json();
    allPhotos = data.photos || [];
    allVideos = data.videos || [];
  } catch (err) {
    console.error("Could not load gallery:", err);
    allPhotos = [];
    allVideos = [];
  }
  renderPhotos();
  renderVideos();
}

function renderPhotos() {
  const grid = document.getElementById("photo-grid");
  const empty = document.getElementById("photo-empty");
  if (!grid) return;

  const filtered = allPhotos.filter((p) => {
    const matchesCategory = activeCategory === "all" || p.category === activeCategory;
    const matchesSearch = p.file.toLowerCase().includes(activeSearch.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  grid.innerHTML = "";

  if (!filtered.length) {
    if (empty) empty.style.display = "block";
    return;
  }
  if (empty) empty.style.display = "none";

  filtered.forEach((photo) => {
    const item = document.createElement("div");
    item.className = "masonry-item reveal in";
    item.innerHTML = `
      <span class="tag">${photo.category}</span>
      <img src="${photo.url}" alt="${photo.category === 'together' ? 'Kenny and Cosmo' : photo.category} photo" loading="lazy" />
    `;
    item.addEventListener("click", () => openLightbox(photo.url));
    grid.appendChild(item);
  });
}

function renderVideos() {
  const grid = document.getElementById("video-grid");
  const section = document.getElementById("video-section");
  if (!grid) return;

  grid.innerHTML = "";

  if (!allVideos.length) {
    if (section) section.style.display = "none";
    return;
  }
  if (section) section.style.display = "block";

  allVideos.forEach((vid) => {
    const card = document.createElement("div");
    card.className = "video-card reveal in";
    card.innerHTML = `
      <video src="${vid.url}" controls preload="metadata" playsinline></video>
      <div class="video-name">${vid.file}</div>
    `;
    grid.appendChild(card);
  });
}

/* ── Filters ─────────────────────────────────────────────────────── */
function setupFilters() {
  const chips = document.querySelectorAll(".filter-chip");
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      activeCategory = chip.dataset.filter;
      renderPhotos();
    });
  });
}

/* ── Search ──────────────────────────────────────────────────────── */
function setupSearch() {
  const input = document.getElementById("gallery-search");
  if (!input) return;
  input.addEventListener("input", (e) => {
    activeSearch = e.target.value;
    renderPhotos();
  });
}

/* ── Lightbox ────────────────────────────────────────────────────── */
function setupLightbox() {
  const closeBtn = document.querySelector(".lightbox-close");
  const box = document.getElementById("lightbox");
  if (!box) return;
  closeBtn.addEventListener("click", closeLightbox);
  box.addEventListener("click", (e) => {
    if (e.target === box) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });
}

function openLightbox(src) {
  const box = document.getElementById("lightbox");
  const img = document.getElementById("lightbox-img");
  if (!box || !img) return;
  img.src = src;
  box.classList.add("open");
}

function closeLightbox() {
  const box = document.getElementById("lightbox");
  if (box) box.classList.remove("open");
}
