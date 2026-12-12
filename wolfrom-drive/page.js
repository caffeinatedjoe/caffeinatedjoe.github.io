(function () {
  "use strict";

  var MODEL_SRC = "assets/wolfrom-drive.glb";
  var POSTER_SRC = "assets/wolfrom-drive-glb-preview.png";
  var MODEL_VIEWER_CDN =
    "https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js";

  /** @type {Array<{src: string, alt: string, caption: string}>} */
  var GALLERY = [
    {
      src: "assets/photos/01-gears-printing-early.jpg",
      alt: "Bambu Lab 3D printer printing white planetary gears and a crescent gear on a black textured bed",
      caption: "The gear set taking shape on the printer bed.",
    },
    {
      src: "assets/photos/02-gears-printing-ring.jpg",
      alt: "White 3D-printed gears on a printer bed surrounded by the completed outline of a ring gear",
      caption: "A few layers later, the ring gear outline appears.",
    },
    {
      src: "assets/photos/03-assembled-on-printer-bed.jpg",
      alt: "Assembled white 3D-printed Wolfrom drive with a red crank handle, sitting on the printer bed",
      caption: "Assembled on the printer: the red crank handle drives the center gear.",
    },
    {
      src: "assets/photos/04-handle-closeup.jpg",
      alt: "Close-up of the red crank handle and meshing white planet gears inside the ring of the 3D-printed drive",
      caption: "Close-up of the handle, the part that went through the most revisions.",
    },
    {
      src: "assets/photos/05-final-build-on-table.jpg",
      alt: "Finished white and red 3D-printed Wolfrom drive gear set with a red crank handle on a white table",
      caption: "The finished Wolfrom drive.",
    },
  ];

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      if (customElements.get("model-viewer")) {
        resolve();
        return;
      }
      if (document.querySelector('script[src="' + src + '"]')) {
        customElements.whenDefined("model-viewer").then(resolve).catch(reject);
        return;
      }
      var s = document.createElement("script");
      s.type = "module";
      s.src = src;
      s.onload = function () {
        customElements.whenDefined("model-viewer").then(resolve).catch(reject);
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
      { rootMargin: "160px 0px", threshold: 0.01 }
    );
    observer.observe(slot);
  }

  function bootViewer(slot) {
    loadScript(MODEL_VIEWER_CDN)
      .then(function () {
        var mv = document.createElement("model-viewer");
        mv.setAttribute("src", MODEL_SRC);
        mv.setAttribute("poster", POSTER_SRC);
        mv.setAttribute(
          "alt",
          "3D model of the Wolfrom drive assembly: white gears and ring with a red crank, matching the printed colors"
        );
        mv.setAttribute("camera-controls", "");
        mv.setAttribute("touch-action", "pan-y");
        mv.setAttribute("shadow-intensity", "0.9");
        mv.setAttribute("environment-image", "neutral");
        mv.setAttribute("exposure", "1");
        /* Rev C GLB: ~Ø0.1 × 0.0784 m, base at y=0, centered on origin. */
        mv.setAttribute("camera-target", "0m 0.039m 0m");
        mv.setAttribute("camera-orbit", "32deg 52deg 0.34m");
        mv.setAttribute("min-camera-orbit", "auto 22deg 0.22m");
        mv.setAttribute("max-camera-orbit", "auto 78deg 0.55m");
        mv.setAttribute("field-of-view", "36deg");
        mv.setAttribute("interaction-prompt", "none");
        mv.setAttribute(
          "aria-label",
          "Interactive 3D view of the Wolfrom drive assembly. Drag to rotate, pinch or scroll to zoom."
        );
        slot.querySelectorAll(".viewer-fallback, .viewer-fallback-label").forEach(function (el) {
          el.remove();
        });
        slot.appendChild(mv);
        mv.addEventListener("load", function () {
          mv.cameraTarget = "0m 0.039m 0m";
          mv.cameraOrbit = "32deg 52deg 0.34m";
          mv.fieldOfView = "36deg";
          mv.minCameraOrbit = "auto 22deg 0.22m";
          mv.maxCameraOrbit = "auto 78deg 0.55m";
          if (typeof mv.jumpCameraToGoal === "function") {
            mv.jumpCameraToGoal(0);
          }
          mv.setAttribute("data-ready", "true");
        });
      })
      .catch(function () {
        var label = slot.querySelector(".viewer-fallback-label");
        if (label) {
          label.classList.remove("sr-only");
          label.textContent = "3D viewer could not load. Try refreshing the page.";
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
      img.width = 1200;
      img.height = 900;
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