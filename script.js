/* =========================================================
   Echo Sight landing page scripts
   1. Image fallback
   2. Carousel (swipe, dots, arrows, keyboard, auto-advance)
   3. Buy Now modal
   (Speech features, FAQ and scroll effects come in Phase 4.)
   ========================================================= */
(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- 1. Missing image fallback ----------
     Hide a broken <img> so the slide's gradient placeholder shows. */
  document.querySelectorAll(".slide img").forEach(function (img) {
    function fallback() { img.style.visibility = "hidden"; }
    if (img.complete && img.naturalWidth === 0) fallback();
    img.addEventListener("error", fallback);
  });

  /* ---------- 2. Carousel ---------- */
  var carousel = document.getElementById("carousel");
  if (carousel) initCarousel(carousel);

  function initCarousel(root) {
    var track = document.getElementById("carousel-track");
    var slides = Array.prototype.slice.call(track.children);
    var dotsWrap = document.getElementById("carousel-dots");
    var status = document.getElementById("carousel-status");
    var viewport = root.querySelector(".carousel-viewport");
    var INTERVAL = 4000;
    var current = 0;
    var timer = null;
    var pausedByUser = false; // stays paused after touch or a manual change

    // Build one dot button per slide
    var dots = slides.map(function (_, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "Show slide " + (i + 1) + " of " + slides.length);
      b.addEventListener("click", function () { userGo(i); });
      dotsWrap.appendChild(b);
      return b;
    });

    /* Move to slide i. `announce` is true only for user actions, so
       auto-advance doesn't keep interrupting screen readers. */
    function goTo(i, announce) {
      current = (i + slides.length) % slides.length;
      track.style.transform = "translateX(-" + current * 100 + "%)";
      slides.forEach(function (s, idx) {
        var active = idx === current;
        s.setAttribute("aria-hidden", active ? "false" : "true");
        dots[idx].setAttribute("aria-current", active ? "true" : "false");
      });
      if (announce) {
        var img = slides[current].querySelector("img");
        status.textContent = "Slide " + (current + 1) + " of " + slides.length + ": " + (img ? img.alt : "");
      }
    }

    function userGo(i) { pausedByUser = true; stop(); goTo(i, true); }

    // Auto-advance: off when the user prefers reduced motion
    function start() {
      stop();
      if (reducedMotion.matches || pausedByUser) return;
      timer = setInterval(function () { goTo(current + 1, false); }, INTERVAL);
    }
    function stop() { clearInterval(timer); timer = null; }

    document.getElementById("carousel-prev").addEventListener("click", function () { userGo(current - 1); });
    document.getElementById("carousel-next").addEventListener("click", function () { userGo(current + 1); });

    // Keyboard: left/right arrows when focus is inside the carousel
    root.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); userGo(current - 1); }
      if (e.key === "ArrowRight") { e.preventDefault(); userGo(current + 1); }
    });

    // Pause while hovered or focused (resumes unless the user took control)
    root.addEventListener("mouseenter", stop);
    root.addEventListener("mouseleave", start);
    root.addEventListener("focusin", stop);
    root.addEventListener("focusout", function (e) {
      if (!root.contains(e.relatedTarget)) start();
    });

    // Touch swipe: pause on touch, change slide on a horizontal swipe
    var startX = 0, startY = 0;
    viewport.addEventListener("touchstart", function (e) {
      pausedByUser = true; stop();
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    }, { passive: true });
    viewport.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - startX;
      var dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        userGo(dx < 0 ? current + 1 : current - 1);
      }
    }, { passive: true });

    // Don't run in a hidden tab
    document.addEventListener("visibilitychange", function () {
      document.hidden ? stop() : start();
    });
    reducedMotion.addEventListener("change", start);

    goTo(0, false);
    start();
  }

  /* ---------- 3. Buy Now modal ----------
     Demo only: the email is never stored or sent anywhere. */
  var modal = document.getElementById("buy-modal");
  var form = document.getElementById("early-access-form");
  var email = document.getElementById("email");
  var emailError = document.getElementById("email-error");
  var formView = document.getElementById("modal-form-view");
  var successView = document.getElementById("modal-success-view");

  function openModal() {
    // Reset to the form view each time
    form.reset();
    email.removeAttribute("aria-invalid");
    emailError.textContent = "";
    formView.hidden = false;
    successView.hidden = true;
    if (typeof modal.showModal === "function") modal.showModal();
    else modal.setAttribute("open", ""); // very old browsers
    document.body.classList.add("modal-open");
    email.focus();
  }

  function closeModal() {
    if (typeof modal.close === "function") modal.close();
    else modal.removeAttribute("open");
  }

  // <dialog> returns focus to the opener automatically; tidy up body state
  modal.addEventListener("close", function () { document.body.classList.remove("modal-open"); });

  // Any element with .js-buy opens the modal (sticky bar, final CTA, ...)
  document.addEventListener("click", function (e) {
    if (e.target.closest(".js-buy")) openModal();
  });

  document.getElementById("modal-close").addEventListener("click", closeModal);
  document.getElementById("modal-done").addEventListener("click", closeModal);

  // Click on the dimmed backdrop closes the modal
  modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!email.value.trim() || !email.checkValidity()) {
      email.setAttribute("aria-invalid", "true");
      emailError.textContent = "Please enter a valid email address, like name@example.com.";
      email.focus();
      return;
    }
    // Success: show the message only. Nothing is stored or sent.
    formView.hidden = true;
    successView.hidden = false;
    document.getElementById("modal-success-title").focus();
  });
})();
