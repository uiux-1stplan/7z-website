(function () {
  "use strict";
  var PIXEL_ID = "1530713572314975";
  if (window.__7zMetaPixelLoaded) return;
  window.__7zMetaPixelLoaded = true;

  if (!window.fbq) {
    var n = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!window._fbq) window._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = "2.0";
    n.queue = [];
    window.fbq = n;
  }

  var script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);

  window.fbq("init", PIXEL_ID);
  window.fbq("track", "PageView");

  document.addEventListener("click", function (e) {
    var link = e.target && e.target.closest ? e.target.closest("a") : null;
    if (!link) return;
    var href = (link.getAttribute("href") || "").toLowerCase();
    if (href.indexOf("wa.me") !== -1 || href.indexOf("api.whatsapp.com") !== -1 || href.indexOf("mailto:") === 0) {
      window.fbq("track", "Contact", { content_name: href.indexOf("mailto:") === 0 ? "email" : "whatsapp" });
    }
  });

  document.addEventListener("submit", function (e) {
    var form = e.target;
    if (!form || form.tagName !== "FORM") return;
    var id = (form.id || "").toLowerCase();
    var cls = (form.className || "").toLowerCase();
    if (id.indexOf("contact") !== -1 || cls.indexOf("contact") !== -1 || form.hasAttribute("data-contact-form")) {
      window.fbq("track", "Lead", { content_name: "contact_form" });
    }
  });
})();
