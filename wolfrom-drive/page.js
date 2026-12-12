(function () {
  "use strict";

  var MODEL_SRC = "assets/wolfrom-drive.glb";
  var MODEL_VIEWER_CDN =
    "https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js";

  /** @type {Array<{src: string, alt: string, caption: string}>} */
  var GALLERY = [
    {
      src: "assets/photos/placeholder-01.jpg",
      alt: "TODO: Photo 1 alt text for Wolfrom Drive build",
      caption: "TODO: Caption for photo 1 (lorem placeholder).",
    },
    {
      src: "assets/photos/placeholder-02.jpg",
      alt: "TODO: Photo 2 alt text for Wolfrom Drive build",
      caption: "TODO: Caption for photo 2 (lorem placeholder).",
    },
    {
      src: "assets/photos/placeholder-03.jpg",
      alt: "TODO: Photo 3 alt text for Wolfrom Drive build",
      caption: "TODO: Caption for photo 3 (lorem placeholder).",
    },
    {
      src: "assets/photos/placeholder-04.jpg",
      alt: "TODO: Photo 4 alt text for Wolfrom Drive build",
      caption: "TODO: Caption for photo 4 (lorem placeholder).",
    },
    {
      src: "assets/photos/placeholder-05.jpg",
      alt: "TODO: Photo 5 alt text for Wolfrom Drive build",
      caption: "TODO: Caption for photo 5 (lorem placeholder).",
    },
    {
      src: "assets/photos/placeholder-06.jpg",
      alt: "TODO: Photo 6 alt text for Wolfrom Drive build",
      caption: "TODO: Caption for photo 6 (lorem placeholder).",
    },
  ];

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      if (document.querySelector('script[src="' + src + '"]')) {
        resolve();
        return;
      }
      var s = document.createElement("script");
      s.type = "module";
      s.src = src;
      s.onload = function () {
        resolve();
      };
      s.onerror = function () {
        reject(new Error("Failed to load " + src));
      };
      document.head.appendChild(s);
    });
  }

  function initViewer() {
    var slot = document.getElementById("viewer-slot");
    if (!slot || slot.dataset.loaded === "true") return;

    var observer = new IntersectionObserver(
      function (entries) {
        var hit = entries.some(function (e) {
          return e.isIntersecting;
        });
        if (!hit) return;
        observer.disconnect();
        slot.dataset.loaded = "true";
        bootViewer(slot);
      },
      { rootMargin: "120px 0px", threshold: 0.01 }
    );
    observer.observe(slot);
  }

  function bootViewer(slot) {
    var fallback = slot.querySelector(".viewer-fallback");
    loadScript(MODEL_VIEWER_CDN)
      .then(function () {
        var mv = document.createElement("model-viewer");
        mv.setAttribute("src", MODEL_SRC);
        mv.setAttribute("alt", "TODO: 3D model of the Wolfrom Drive assembly (placeholder box)");
        mv.setAttribute("camera-controls", "");
        mv.setAttribute("touch-action", "pan-y");
        mv.setAttribute("shadow-intensity", "0.85");
        mv.setAttribute("environment-image", "neutral");
        mv.setAttribute("exposure", "1.05");
        mv.setAttribute("loading", "lazy");
        mv.setAttribute(
          "aria-label",
          "Interactive 3D view of the Wolfrom Drive assembly. Drag to rotate, pinch or scroll to zoom."
        );
        if (fallback) fallback.remove();
        slot.appendChild(mv);
      })
      .catch(function () {
        if (fallback) {
          fallback.textContent =
            "TODO: 3D viewer could not load. Check network or replace placeholder GLB.";
        }
      });
  }

  function renderGallery() {
    var root = document.getElementById("gallery");
    if (!root) return;

    GALLERY.forEach(function (item, index) {
      var fig = document.createElement("figure");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("aria-haspopup", "dialog");
      btn.dataset.index = String(index);

      var img = document.createElement("img");
      img.src = item.src;
      img.alt = item.alt;
      img.width = 800;
      img.height = 600;
      img.loading = "lazy";
      img.decoding = "async";

      var cap = document.createElement("figcaption");
      cap.textContent = item.caption;

      btn.appendChild(img);
      fig.appendChild(btn);
      fig.appendChild(cap);
      root.appendChild(fig);
    });
  }

  function initLightbox() {
    var lb = document.getElementById("lightbox");
    var dialog = lb && lb.querySelector(".lightbox__dialog");
    var img = document.getElementById("lightbox-img");
    var cap = document.getElementById("lightbox-cap");
    var closeBtn = document.getElementById("lightbox-close");
    var gallery = document.getElementById("gallery");
    var lastFocus = null;

    if (!lb || !dialog || !img || !cap || !closeBtn || !gallery) return;

    function openAt(index) {
      var item = GALLERY[index];
      if (!item) return;
      lastFocus = document.activeElement;
      img.src = item.src;
      img.alt = item.alt;
      cap.textContent = item.caption;
      lb.hidden = false;
      document.body.style.overflow = "hidden";
      closeBtn.focus();
    }

    function close() {
      lb.hidden = true;
      img.removeAttribute("src");
      document.body.style.overflow = "";
      if (lastFocus && typeof lastFocus.focus === "function") {
        lastFocus.focus();
      }
    }

    gallery.addEventListener("click", function (ev) {
      var btn = ev.target.closest("button[data-index]");
      if (!btn) return;
      openAt(Number(btn.dataset.index));
    });

    closeBtn.addEventListener("click", close);
    lb.addEventListener("click", function (ev) {
      if (ev.target === lb) close();
    });

    document.addEventListener("keydown", function (ev) {
      if (lb.hidden) return;
      if (ev.key === "Escape") {
        ev.preventDefault();
        close();
      }
      if (ev.key === "Tab") {
        var focusable = [closeBtn];
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (ev.shiftKey && document.activeElement === first) {
          ev.preventDefault();
          last.focus();
        } else if (!ev.shiftKey && document.activeElement === last) {
          ev.preventDefault();
          first.focus();
        }
      }
    });
  }

  function initRotation() {
    var video = document.getElementById("rotation-video");
    var gif = document.getElementById("rotation-gif");
    if (!video || !gif) return;

    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      video.style.display = "none";
      gif.hidden = false;
      return;
    }

    video.addEventListener("error", function () {
      video.style.display = "none";
      gif.hidden = false;
    });

    video.addEventListener("loadeddata", function () {
      gif.hidden = true;
    });
  }

  renderGallery();
  initViewer();
  initLightbox();
  initRotation();
})();