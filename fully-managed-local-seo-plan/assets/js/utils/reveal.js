/* Reveal script for Fully Managed Local SEO Plan */
(function () {
  function revealAll() {
    var reveals = document.querySelectorAll(".reveal");
    reveals.forEach(function (el) {
      el.classList.add("is-in", "revealed");
    });

    var counters = document.querySelectorAll("[data-count]");
    counters.forEach(function (el) {
      var target = parseFloat(el.getAttribute("data-count"));
      var suffix = el.getAttribute("data-suffix") || "";
      if (!isNaN(target)) {
        el.textContent = target.toLocaleString("en-IN") + suffix;
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", revealAll);
  } else {
    revealAll();
  }
  setTimeout(revealAll, 100);
})();
