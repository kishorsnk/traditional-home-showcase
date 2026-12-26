(() => {
  const gallery = window.HOME_GALLERY || [];

  const configs = [
    {
      key: "plan",
      grid: "planGallery",
      filters: "planFilters",
      rooms: [
        "All",
      ]
    },
    {
      key: "ground",
      grid: "groundGallery",
      filters: "groundFilters",
      rooms: [
        "All", "Parking", "Hall", "Kitchen",
        "Bedroom 1", "Bedroom 2", "Pooja Room",
        "Bathroom", "Utility", "Staircase", "Flooring", "Ceiling"
      ]
    },
    {
      key: "first",
      grid: "firstGallery",
      filters: "firstFilters",
      rooms: [
        "All", "Family Lounge", "Bedroom 1", "Bedroom 2",
        "Bathroom", "Balcony", "Terrace", "Staircase"
      ]
    },
    {
      key: "exterior",
      grid: "exteriorGallery",
      filters: "exteriorFilters",
      rooms: [
        "All", "Front Elevation", "Night View"
      ]
    },
    {
      key: "common",
      grid: "commonGallery",
      filters: "commonFilters",
      rooms: [
        "Common"
      ]
    },
    {
      key: "all",
      grid: "allGallery",
      filters: "allFilters",
      rooms: [
        "All", "Ground Floor", "First Floor", "Exterior"
      ]
    }
  ];

  let activeItems = [];
  let activeIndex = 0;
  let zoom = 1;
  let rotation = 0;
  let landscapeMode = false;

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));

  // =====================================
  // GALLERY CARD
  // =====================================

  function card(item) {
    return `
      <button
        class="gallery-card"
        type="button"
        data-id="${esc(item.id)}"
        aria-label="Open ${esc(item.title)}"
      >
        <img
          src="${esc(item.image)}"
          alt="${esc(item.title)}"
          loading="lazy"
          onerror="this.closest('button').classList.add('image-missing');this.style.display='none';this.parentElement.insertAdjacentHTML('afterbegin','<span class=&quot;missing-label&quot;>Add image: ${esc(item.title)}</span>')"
        >
        <span class="card-caption">
          <small>${esc(item.room)}</small>
          ${esc(item.title)}
        </span>
      </button>
    `;
  }

  // =====================================
  // RENDER GALLERY AND FILTERS
  // =====================================

  function render(config, selected = "All") {
    const grid = document.getElementById(config.grid);
    const filters = document.getElementById(config.filters);

    if (!grid || !filters) return;

    const items = config.key === "all"
      ? gallery.filter((i) =>
          selected === "All" ||
          (selected === "Ground Floor" && i.floor === "ground") ||
          (selected === "First Floor" && i.floor === "first") ||
          (selected === "Exterior" && i.floor === "exterior")
        )
      : gallery.filter((i) =>
          i.floor === config.key &&
          (selected === "All" || i.room === selected)
        );

    grid.innerHTML = items.length
      ? items.map(card).join("")
      : '<div class="empty-state">No images in this category yet.</div>';

    filters.innerHTML = config.rooms.map((room) => `
      <button
        class="filter-btn ${room === selected ? "active" : ""}"
        type="button"
        data-filter="${esc(room)}"
      >
        ${esc(room)}
      </button>
    `).join("");

    filters.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        render(config, btn.dataset.filter);
      });
    });

    grid.querySelectorAll(".gallery-card").forEach((btn) => {
      btn.addEventListener("click", () => openItem(btn.dataset.id));
    });
  }

  configs.forEach((config) => render(config));

  // =====================================
  // GALLERY COUNTS
  // =====================================

  const updateCount = (id, text) => {
    const element = document.getElementById(id);
    if (element) element.textContent = text;
  };

  updateCount("groundCount", `${gallery.filter(i => i.floor === "ground").length} spaces`);
  updateCount("firstCount", `${gallery.filter(i => i.floor === "first").length} spaces`);
  updateCount("exteriorCount", `${gallery.filter(i => i.floor === "exterior").length} views`);
  updateCount("allCount", `${gallery.length} images`);

  // =====================================
  // LIGHTBOX ELEMENTS
  // =====================================

  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightboxImage");
  const lbCaption = document.getElementById("lightboxCaption");
  const zoomLabel = document.getElementById("zoomLabel");
  const rotateButton = document.getElementById("rotateImage");

  if (!lightbox || !lbImg || !lbCaption) return;

  const isMobilePortrait = () =>
    window.matchMedia("(max-width: 600px) and (orientation: portrait)").matches;

  // =====================================
  // UPDATE IMAGE TRANSFORM
  // =====================================

  function updateImageTransform() {
    lbImg.style.transform = `rotate(${rotation}deg) scale(${zoom})`;

    if (zoomLabel) {
      zoomLabel.textContent = `${Math.round(zoom * 100)}%`;
    }
  }

  // =====================================
  // UPDATE VIEWING MODE
  // =====================================

  function updateViewingMode() {
    lightbox.classList.toggle("landscape-mode", landscapeMode);

    if (rotateButton) {
      const label = rotateButton.querySelector("span");

      if (label) {
        label.textContent = landscapeMode ? "Portrait" : "Landscape";
      }

      rotateButton.setAttribute(
        "aria-label",
        landscapeMode ? "Return to portrait view" : "Switch to landscape view"
      );

      rotateButton.setAttribute(
        "title",
        landscapeMode ? "Return to portrait view" : "Switch to landscape view"
      );
    }
  }

  // =====================================
  // OPEN IMAGE
  // =====================================

  function openItem(id) {
    activeItems = gallery;

    activeIndex = activeItems.findIndex(
      item => String(item.id) === String(id)
    );

    if (activeIndex < 0) return;

    zoom = 1;
    rotation = 0;
    landscapeMode = false;

    updateViewingMode();
    showItem();

    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  // =====================================
  // SHOW CURRENT IMAGE
  // =====================================

  function showItem() {
    const item = activeItems[activeIndex];

    if (!item) return;

    zoom = 1;
    rotation = 0;

    lbImg.src = item.image;
    lbImg.alt = item.title;
    lbCaption.textContent = item.title;

    updateImageTransform();

    // Do not reset landscapeMode here.
    // It must remain active when navigating images.
  }

  // =====================================
  // CLOSE IMAGE PREVIEW
  // =====================================

  function close() {
    lightbox.classList.remove("open", "landscape-mode");

    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";

    landscapeMode = false;
    rotation = 0;
    zoom = 1;

    updateViewingMode();
  }

  // =====================================
  // PREVIOUS / NEXT IMAGE
  // =====================================

  function move(direction) {
    if (!activeItems.length) return;

    activeIndex =
      (activeIndex + direction + activeItems.length) %
      activeItems.length;

    showItem();
  }

  // =====================================
  // ZOOM IN / OUT
  // =====================================

  const zoomIn = document.getElementById("zoomIn");
  const zoomOut = document.getElementById("zoomOut");

  if (zoomIn) {
    zoomIn.addEventListener("click", () => {
      zoom = Math.min(zoom + 0.2, 3);
      updateImageTransform();
    });
  }

  if (zoomOut) {
    zoomOut.addEventListener("click", () => {
      zoom = Math.max(zoom - 0.2, 1);
      updateImageTransform();
    });
  }

  // =====================================
  // LANDSCAPE / IMAGE ROTATION
  // =====================================

  if (rotateButton) {
    rotateButton.addEventListener("click", () => {
      if (isMobilePortrait()) {
        // Mobile: rotate the complete viewer.
        landscapeMode = !landscapeMode;
        rotation = 0;
        zoom = 1;

        updateViewingMode();
        updateImageTransform();
      } else {
        // Desktop or an already-landscape phone:
        // retain the original image rotation behaviour.
        rotation = (rotation + 90) % 360;
        updateImageTransform();
      }
    });
  }

  // =====================================
  // PREVIEW NAVIGATION EVENTS
  // =====================================

  const closeButton = document.getElementById("lightboxClose");
  const prevButton = document.getElementById("lightboxPrev");
  const nextButton = document.getElementById("lightboxNext");

  if (closeButton) closeButton.addEventListener("click", close);
  if (prevButton) prevButton.addEventListener("click", () => move(-1));
  if (nextButton) nextButton.addEventListener("click", () => move(1));

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) close();
  });

  // =====================================
  // KEYBOARD NAVIGATION
  // =====================================

  document.addEventListener("keydown", (event) => {
    if (!lightbox.classList.contains("open")) return;

    if (event.key === "Escape") close();
    if (event.key === "ArrowRight") move(1);
    if (event.key === "ArrowLeft") move(-1);
  });

  // =====================================
  // MOBILE MENU
  // =====================================

  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("mainNav");

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");

        nav.querySelectorAll("a").forEach((item) => {
          item.classList.remove("active");
        });

        link.classList.add("active");
      });
    });
  }
})();