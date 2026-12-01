/* SITE BOYS CLUB — motion layer
   Libraries (loaded from CDN before this file): GSAP + ScrollTrigger + Lenis.
   Progressive enhancement by design:
   - Nothing is hidden in CSS, so if a library fails to load the page stays
     fully visible and usable — animations simply don't run.
   - If the visitor prefers reduced motion, no animation runs at all. */
(function () {
  "use strict";

  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced || !window.gsap) return;

  var hasScrollTrigger = typeof window.ScrollTrigger !== "undefined";
  if (hasScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  /* ---------- Smooth scrolling (Lenis, synced with GSAP) ---------- */
  var lenis = null;
  if (typeof window.Lenis !== "undefined") {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    if (hasScrollTrigger) lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (time) {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }

  /* Anchor links glide instead of jumping */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
      var id = link.getAttribute("href");
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      event.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: -80 });
      else target.scrollIntoView({ behavior: "smooth" });
    });
  });

  /* Nav gains a soft shadow once the page starts moving */
  var nav = document.querySelector(".site-nav");
  if (nav) {
    var onScroll = function () {
      nav.classList.toggle("scrolled", window.scrollY > 24);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  var EASE = "power3.out";

  /* ---------- Entrance: nav + hero / page head ---------- */
  var intro = gsap.timeline({ defaults: { ease: EASE } });
  intro.from(".site-nav", { y: -18, opacity: 0, duration: 0.7 });

  var heroBits = document.querySelectorAll(
    ".hero h1, .page-head h1, .hero .arabic, .page-head .subtitle, .hero .subtitle, .hero-actions, .hero .join-form"
  );
  if (heroBits.length) {
    intro.from(
      heroBits,
      { y: 36, opacity: 0, duration: 0.9, stagger: 0.09 },
      "-=0.35"
    );
  }

  if (!hasScrollTrigger) return;

  /* ---------- Scroll reveals ---------- */
  var candidates = Array.prototype.slice.call(
    document.querySelectorAll(
      ".section-head, .card, .project, .step, .member, .faq-item, .faq-join, .join-band, .form-card, .next-steps"
    )
  );
  /* Skip anything inside the hero (handled by the intro) or nested inside
     another reveal target, so nothing animates twice. */
  var targets = candidates.filter(function (el, i) {
    if (el.closest(".hero")) return false;
    return !candidates.some(function (other, j) {
      return i !== j && other.contains(el);
    });
  });

  targets.forEach(function (el) {
    gsap.from(el, {
      y: 28,
      opacity: 0,
      duration: 0.9,
      ease: EASE,
      scrollTrigger: { trigger: el, start: "top 88%", once: true }
    });
  });

  /* ---------- Gentle parallax on the Work showcase browsers ---------- */
  document.querySelectorAll(".showcase .browser").forEach(function (card, i) {
    gsap.fromTo(
      card,
      { y: i % 2 ? 14 : -10 },
      {
        y: i % 2 ? -14 : 10,
        ease: "none",
        scrollTrigger: {
          trigger: card.closest(".showcase") || card,
          start: "top bottom",
          end: "bottom top",
          scrub: 1.2
        }
      }
    );
  });

  /* Refresh triggers once fonts/images settle, so positions stay exact */
  window.addEventListener("load", function () {
    ScrollTrigger.refresh();
  });
})();
