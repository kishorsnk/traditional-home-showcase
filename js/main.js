
(() => {
  const gallery = window.HOME_GALLERY || [];

  const configs = [
    {
      key: "ground",
      grid: "groundGallery",
      filters: "groundFilters",
      rooms: [
        "All", "Front", "Parking", "Hall", "Kitchen",
        "Bedroom 1", "Bedroom 2", "Pooja Room",
        "Bathroom", "Attached Bathroom", "Utility", "Staircase"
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
        "All", "Front Elevation", "Side View",
        "Rear View", "Night View"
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
      btn.addEventListener("click", () => {
        openItem(btn.dataset.id);
      });
    });
  }

  // Initial gallery rendering
  configs.forEach((config) => render(config));

  // =====================================
  // GALLERY COUNTS
  // =====================================

  const updateCount = (id, text) => {
    const element = document.getElementById(id);
    if (element) element.textContent = text;
  };

  updateCount(
    "groundCount",
    `${gallery.filter(i => i.floor === "ground").length} spaces`
  );

  updateCount(
    "firstCount",
    `${gallery.filter(i => i.floor === "first").length} spaces`
  );

  updateCount(
    "exteriorCount",
    `${gallery.filter(i => i.floor === "exterior").length} views`
  );

  updateCount("allCount", `${gallery.length} images`);

  // =====================================
  // IMAGE PREVIEW ELEMENTS
  // =====================================

  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightboxImage");
  const lbCaption = document.getElementById("lightboxCaption");

  if (!lightbox || !lbImg || !lbCaption) return;

  const zoomLabel = document.getElementById("zoomLabel");

  // =====================================
  // OPEN IMAGE
  // =====================================

  function openItem(id) {
    activeItems = gallery;

    activeIndex = activeItems.findIndex(
      item => String(item.id) === String(id)
    );

    if (activeIndex < 0) return;

    showItem();

    lightbox.classList.add("open");

    lightbox.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";
  }

  // =====================================
  // UPDATE IMAGE TRANSFORM
  // =====================================

  function updateImageTransform() {
    lbImg.style.transform =
      `rotate(${rotation}deg) scale(${zoom})`;

    if (zoomLabel) {
      zoomLabel.textContent = `${Math.round(zoom * 100)}%`;
    }
  }

  // =====================================
  // SHOW CURRENT IMAGE
  // =====================================

  function showItem() {
    const item = activeItems[activeIndex];

    if (!item) return;

    // Reset zoom and rotation for every image
    zoom = 1;
    rotation = 0;

    lightbox.classList.remove("rotated");

    lbImg.src = item.image;
    lbImg.alt = item.title;

    lbCaption.textContent = item.title;

    updateImageTransform();
  }

  // =====================================
  // CLOSE IMAGE PREVIEW
  // =====================================

  function close() {
    lightbox.classList.remove("open", "rotated");

    lightbox.setAttribute("aria-hidden", "true");

    document.body.style.overflow = "";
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
  // ZOOM IN
  // =====================================

  const zoomIn = document.getElementById("zoomIn");

  if (zoomIn) {
    zoomIn.addEventListener("click", () => {
      zoom = Math.min(zoom + 0.2, 3);

      updateImageTransform();
    });
  }

  // =====================================
  // ZOOM OUT
  // =====================================

  const zoomOut = document.getElementById("zoomOut");

  if (zoomOut) {
    zoomOut.addEventListener("click", () => {
      zoom = Math.max(zoom - 0.2, 1);

      updateImageTransform();
    });
  }

  // =====================================
  // ROTATE IMAGE - 90 DEGREE STEPS
  // =====================================

  const rotateButton = document.getElementById("rotateImage");

  if (rotateButton) {
    rotateButton.addEventListener("click", () => {

      // Rotate clockwise by 90 degrees
      rotation = (rotation + 90) % 360;

      // Update rotated image layout
      lightbox.classList.toggle(
        "rotated",
        rotation === 90 || rotation === 270
      );

      // Preserve current zoom level
      updateImageTransform();

    });
  }

  // =====================================
  // PREVIEW NAVIGATION EVENTS
  // =====================================

  const closeButton = document.getElementById("lightboxClose");
  const prevButton = document.getElementById("lightboxPrev");
  const nextButton = document.getElementById("lightboxNext");

  if (closeButton) {
    closeButton.addEventListener("click", close);
  }

  if (prevButton) {
    prevButton.addEventListener("click", () => move(-1));
  }

  if (nextButton) {
    nextButton.addEventListener("click", () => move(1));
  }

  // Close preview when clicking outside the image
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      close();
    }
  });

  // =====================================
  // KEYBOARD NAVIGATION
  // =====================================

  document.addEventListener("keydown", (event) => {

    if (!lightbox.classList.contains("open")) return;

    if (event.key === "Escape") {
      close();
    }

    if (event.key === "ArrowRight") {
      move(1);
    }

    if (event.key === "ArrowLeft") {
      move(-1);
    }

  });

  // =====================================
  // MOBILE MENU
  // =====================================

  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("mainNav");

  if (toggle && nav) {

    toggle.addEventListener("click", () => {

      const isOpen = nav.classList.toggle("open");

      toggle.setAttribute(
        "aria-expanded",
        String(isOpen)
      );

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
