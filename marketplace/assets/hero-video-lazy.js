(function () {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  function activateVisibleHeroVideo() {
    var isDark = document.documentElement.classList.contains("dark");
    var activeId = isDark ? "heroCinemaPlayerDark" : "heroCinemaPlayerLight";
    var video = document.getElementById(activeId);
    if (!video || video.dataset.z7Loaded) return;
    var source = video.querySelector("source[data-src]");
    if (!source) return;
    source.src = source.dataset.src;
    video.dataset.z7Loaded = "1";
    video.preload = "metadata";
    video.load();
    var p = video.play();
    if (p && typeof p.catch === "function") p.catch(function () {});
  }
  if (document.readyState === "complete") {
    setTimeout(activateVisibleHeroVideo, 150);
  } else {
    window.addEventListener("load", function () {
      setTimeout(activateVisibleHeroVideo, 150);
    }, { once: true });
  }
  var observer = new MutationObserver(function () {
    activateVisibleHeroVideo();
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
})();
