(function () {
  var header = document.querySelector("[data-site-header]");
  var toggle = document.querySelector("[data-nav-toggle]");
  var panel = document.querySelector("[data-nav-panel]");
  if (!header || !toggle || !panel) return;

  function closeNav() {
    toggle.setAttribute("aria-expanded", "false");
    toggle.classList.remove("is-active");
    panel.classList.remove("is-open");
    document.body.classList.remove("nav-open");
  }

  toggle.addEventListener("click", function () {
    var open = toggle.getAttribute("aria-expanded") === "true";
    var nextOpen = !open;
    toggle.setAttribute("aria-expanded", nextOpen ? "true" : "false");
    toggle.classList.toggle("is-active", nextOpen);
    panel.classList.toggle("is-open", nextOpen);
    document.body.classList.toggle("nav-open", nextOpen);
  });

  panel.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", closeNav);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeNav();
  });

  /* Optional live podcast refresh when build data is stale */
  var ep = document.querySelector("[data-podcast-episode]");
  if (!ep || ep.dataset.live === "off") return;
  fetch("/caffeinatedClaw/podcast.xml")
    .then(function (r) {
      return r.ok ? r.text() : null;
    })
    .then(function (xml) {
      if (!xml) return;
      var doc = new DOMParser().parseFromString(xml, "text/xml");
      var item = doc.querySelector("item");
      if (!item) return;
      var title = item.querySelector("title");
      if (title && title.textContent) {
        var t = ep.querySelector("[data-ep-title]") || ep.querySelector("h3");
        if (t) t.textContent = title.textContent.trim();
      }
    })
    .catch(function () {});
})();