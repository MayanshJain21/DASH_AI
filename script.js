/* =========================================================
   Echo Sight landing page scripts
   (Carousel, modal and speech features are added in later phases.)
   ========================================================= */
(function () {
  "use strict";

  /* Missing image fallback: hide broken <img> so the slide's
     gradient placeholder shows. Alt text stays on the slide label. */
  document.querySelectorAll(".slide img").forEach(function (img) {
    function fallback() { img.style.visibility = "hidden"; }
    if (img.complete && img.naturalWidth === 0) fallback();
    img.addEventListener("error", fallback);
  });
})();
