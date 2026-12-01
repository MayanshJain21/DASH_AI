/* =========================================================
   Echo Sight landing page scripts
   1. Image fallback
   2. Carousel (swipe, dots, arrows, keyboard, auto-advance)
   3. Buy Now modal
   4. Speech: "Hear it" buttons + "Listen to this page"
   5. FAQ accordion
   6. Fade-in on scroll
   ========================================================= */
(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- 0. Sound-wave bars ----------
     Fill every <span class="wave"> with bars of varied heights.
     data-bars sets the count (default 7). CSS animates them. */
  document.querySelectorAll(".wave").forEach(function (wave) {
    var n = parseInt(wave.dataset.bars, 10) || 7;
    for (var i = 0; i < n; i++) {
      var bar = document.createElement("i");
      // Taller in the middle, with a little variation
      var h = 35 + Math.round(65 * Math.sin(Math.PI * (i + 0.5) / n)) - (i % 2) * 15;
      bar.style.setProperty("--h", h + "%");
      bar.style.setProperty("--d", (-(i * 0.13)).toFixed(2) + "s");
      wave.appendChild(bar);
    }
  });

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
        s.classList.toggle("is-active", active); // its caption wave "speaks"
        dots[idx].setAttribute("aria-current", active ? "true" : "false");
      });
      if (announce) {
        var img = slides[current].querySelector("img");
        var cap = slides[current].querySelector(".slide-caption");
        status.textContent = "Slide " + (current + 1) + " of " + slides.length + ": " +
          (img ? img.alt : "") + " " + (cap ? cap.textContent.replace(/\s+/g, " ").trim() : "");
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

  /* ---------- 4. Speech (Web Speech API) ----------
     Powers the "▶ Hear it" buttons and "Listen to this page".
     Only one thing speaks at a time. */
  var synth = window.speechSynthesis;
  var hasSpeech = !!(synth && window.SpeechSynthesisUtterance);
  var listenBtn = document.getElementById("listen-btn");
  var hearBtns = Array.prototype.slice.call(document.querySelectorAll(".js-hear"));
  var activeHearBtn = null;
  var speakToken = 0; // invalidates callbacks from cancelled speech

  // Pick an Indian English voice if the device has one
  function pickVoice() {
    var voices = synth.getVoices();
    return voices.find(function (v) { return v.lang === "en-IN"; }) ||
           voices.find(function (v) { return /^en/i.test(v.lang); }) || null;
  }

  /* Speak a list of text chunks in order. Long text is queued as
     several short utterances because some browsers cut off long ones. */
  function speakChunks(chunks, onDone) {
    stopSpeaking();
    var token = ++speakToken;
    var voice = pickVoice();
    chunks.forEach(function (text, i) {
      var u = new SpeechSynthesisUtterance(text);
      u.lang = "en-IN";
      if (voice) u.voice = voice;
      u.rate = 1;
      if (i === chunks.length - 1) {
        u.onend = u.onerror = function () { if (token === speakToken) onDone(); };
      }
      synth.speak(u);
    });
  }

  // Stop all speech and reset every button
  function stopSpeaking() {
    speakToken++;
    synth.cancel();
    resetHearBtn();
    setListening(false);
  }

  function resetHearBtn() {
    if (!activeHearBtn) return;
    setHearState(activeHearBtn, false);
    activeHearBtn = null;
  }

  // Toggle a "Hear it" button and its transcript turn (which moves the wave)
  function setHearState(btn, on) {
    btn.querySelector(".hear-label").textContent = on ? "Stop" : "Hear it";
    btn.setAttribute("aria-label", on ? "Stop " + btn.dataset.label.replace(/^Hear /, "") : btn.dataset.label);
    btn.classList.toggle("is-speaking", on);
    btn.closest(".turn").classList.toggle("is-speaking", on);
  }

  function setListening(on) {
    if (!listenBtn) return;
    listenBtn.classList.toggle("is-speaking", on);
    listenBtn.setAttribute("aria-pressed", on ? "true" : "false");
    listenBtn.querySelector(".listen-label").textContent = on ? "Stop" : "Listen to this page";
  }

  /* Gather readable text from <main>: headings, paragraphs, list
     items and quotes, skipping hidden helper text and the carousel
     (its alt texts would be read out of context). */
  function getPageChunks() {
    var main = document.getElementById("main");
    var nodes = main.querySelectorAll("h1, h2, h3, p, li, figcaption");
    var chunks = [];
    nodes.forEach(function (el) {
      if (el.closest(".carousel, .sr-only")) return;
      // Skip list items that only wrap paragraphs (avoid reading twice)
      if (el.tagName === "LI" && el.querySelector("p, h3")) return;
      var text = el.innerText.replace(/\s+/g, " ").trim();
      if (text) chunks.push(text);
    });
    return chunks;
  }

  if (hasSpeech) {
    // Voices load asynchronously in Chrome; warm the list up
    synth.getVoices();

    // "Hear it" on each transcript turn: toggles to "Stop" and moves the wave
    hearBtns.forEach(function (btn) {
      btn.dataset.label = btn.getAttribute("aria-label");
      btn.addEventListener("click", function () {
        if (activeHearBtn === btn) { stopSpeaking(); return; }
        var reply = btn.closest(".turn").querySelector(".reply").textContent;
        speakChunks([reply], resetHearBtn);
        activeHearBtn = btn;
        setHearState(btn, true);
      });
    });

    // Floating "Listen to this page" button: toggles to "Stop"
    listenBtn.hidden = false;
    listenBtn.addEventListener("click", function () {
      if (listenBtn.getAttribute("aria-pressed") === "true") { stopSpeaking(); return; }
      speakChunks(getPageChunks(), function () { setListening(false); });
      setListening(true);
    });

    // Don't keep talking after the page is left
    window.addEventListener("pagehide", function () { synth.cancel(); });
  } else {
    // No speech support: hide the buttons rather than show dead controls
    hearBtns.forEach(function (btn) { btn.hidden = true; });
  }

  /* ---------- 5. FAQ accordion ----------
     Answers are visible in the HTML (works without JS); here we
     collapse them and wire up the toggle buttons. */
  document.querySelectorAll(".faq-q").forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute("aria-controls"));
    btn.setAttribute("aria-expanded", "false");
    panel.hidden = true;
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", open ? "false" : "true");
      panel.hidden = open;
    });
  });

  /* ---------- 6. Fade-in on scroll ----------
     CSS only hides .reveal elements when <html> has .js and motion is
     allowed, so content is never lost if this fails. */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reducedMotion.matches) {
    document.documentElement.classList.add("js");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.1 });
    reveals.forEach(function (el) { io.observe(el); });
  }
})();
