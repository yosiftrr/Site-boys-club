/* SITE BOYS CLUB — motion layer v2
   Libraries (vendored locally in libs/, loaded before this file): GSAP + ScrollTrigger + Lenis.
   Signature move (per the client's BRGR reference): an exploded product
   assembly — the hero "website stack" flies in layer by layer, bobs at idle,
   reacts to the mouse, and explodes open again as you scroll away.
   Progressive enhancement by design:
   - Nothing is hidden in CSS. Every initial/hidden state is set from JS, so
     if a library fails to load the page stays fully visible and static.
   - If the visitor prefers reduced motion, a gentle mode runs instead:
     short assembly + soft fades, no Lenis, no idle float, no parallax,
     no scroll explosion. The page is never left fully static.
   - On mobile the stage keeps only the assembly — no float, no mouse
     parallax, no scroll explosion. */
(function () {
  "use strict";

  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Failsafe: never leave content invisible ----------
     If the entrance or a scroll reveal stalls on a slow phone (paused
     ticker, late library, interrupted tween), detect elements that are
     stuck near opacity 0 and force them to their natural visible state.
     A healthy animation is always changing opacity, so this only fires
     when something is genuinely stuck. */
  var introDone = false;
  function forceShow(el) {
    if (!el) return;
    if (window.gsap) gsap.killTweensOf(el);
    el.style.opacity = "";
    el.style.transform = "";
    el.style.clipPath = "";
  }
  function stuckAndHidden(el) {
    if (!el || el.dataset.rescued) return false;
    var r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return false;
    return parseFloat(window.getComputedStyle(el).opacity) < 0.05;
  }
  function rescuePass(selector) {
    document.querySelectorAll(selector).forEach(function (el) {
      if (!stuckAndHidden(el)) return;
      var before = window.getComputedStyle(el).opacity;
      setTimeout(function () {
        if (window.getComputedStyle(el).opacity === before && stuckAndHidden(el)) {
          el.dataset.rescued = "1";
          forceShow(el);
        }
      }, 650);
    });
  }
  var HERO_SEL =
    ".site-nav, .hero h1, .page-head h1, .hero .arabic, .page-head .subtitle, .hero .subtitle, .hero-actions, .hero .join-form, .stage .layer, .hero-ghost";
  var REVEAL_SEL =
    ".section-head h2, .card, .project, .step, .member, .faq-item, .faq-join, .join-band, .form-card, .next-steps";
  setTimeout(function () { if (!introDone) rescuePass(HERO_SEL); }, 2600);
  setTimeout(function () { rescuePass(REVEAL_SEL); }, 4500);
  setTimeout(function () { rescuePass(REVEAL_SEL); }, 9000);

  if (!window.gsap) return;

  var hasScrollTrigger = typeof window.ScrollTrigger !== "undefined";
  if (hasScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  var isMobile = window.matchMedia("(max-width: 760px)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ---------- Smooth scrolling (Lenis, synced with GSAP) ---------- */
  var lenis = null;
  if (!prefersReduced && !isMobile && typeof window.Lenis !== "undefined") {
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
  intro.eventCallback("onComplete", function () { introDone = true; });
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

  /* ---------- HERO STAGE: exploded website stack ---------- */
  var hero = document.querySelector(".hero");
  var stage = document.querySelector(".stage");
  var ghost = document.querySelector(".hero-ghost");
  var layers = stage
    ? Array.prototype.slice.call(stage.querySelectorAll(".layer"))
    : [];

  function layerOffset(layer, key) {
    return parseFloat(layer.getAttribute("data-" + key)) || 0;
  }

  /* Idle float — each layer's inner card bobs on its own rhythm, like the
     floating burger layers. Desktop only; mobile keeps the stack calm. */
  var FLOAT_Y = [8, -7, 10, -6, 9];
  var FLOAT_R = [1, -1, 0.8, -0.9, 1];
  var FLOAT_D = [2.6, 3.2, 2.4, 3.6, 2.9];
  function startFloat() {
    if (isMobile || prefersReduced) return;
    layers.forEach(function (layer, i) {
      var inner = layer.querySelector(".layer-inner");
      if (!inner) return;
      gsap.to(inner, {
        y: FLOAT_Y[i % FLOAT_Y.length],
        rotation: FLOAT_R[i % FLOAT_R.length],
        duration: FLOAT_D[i % FLOAT_D.length],
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1
      });
    });
  }

  /* Scroll explosion — as the hero leaves, the stack opens back up and the
     ghost drifts away slower. Built only after assembly lands, so the scrub
     records the assembled state as its start. Desktop only. */
  function armExplosion() {
    if (!hasScrollTrigger || isMobile || prefersReduced || !hero) return;
    var boom = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: "bottom 30%",
        scrub: 0.6
      }
    });
    layers.forEach(function (layer) {
      boom.to(
        layer,
        {
          x: layerOffset(layer, "dx") * 0.75,
          y: layerOffset(layer, "dy") * 0.75,
          rotation: layerOffset(layer, "rot")
        },
        0
      );
    });
    if (ghost) boom.to(ghost, { yPercent: -16 }, 0);
  }

  if (layers.length) {
    /* Exploded start state — set from JS only, never from CSS. */
    var asmScale = prefersReduced ? 0.3 : 1;
    layers.forEach(function (layer) {
      gsap.set(layer, {
        x: layerOffset(layer, "dx") * asmScale,
        y: layerOffset(layer, "dy") * asmScale,
        rotation: layerOffset(layer, "rot") * asmScale,
        opacity: 0
      });
    });
    if (ghost) gsap.set(ghost, { opacity: 0 });

    /* Assembly: layers drop in one by one and stack up. */
    intro.to(
      layers,
      {
        x: 0,
        y: 0,
        rotation: 0,
        opacity: 1,
        duration: prefersReduced ? 0.45 : 0.95,
        ease: prefersReduced ? "power2.out" : "back.out(1.6)",
        stagger: prefersReduced ? 0.05 : 0.09,
        onComplete: function () {
          startFloat();
          armExplosion();
        }
      },
      "-=0.3"
    );
    if (ghost) {
      intro.to(ghost, { opacity: 1, duration: 1.4, ease: "power2.out" }, "<");
    }

    /* Mouse parallax — layers drift at different depths, ghost least and
       opposite. Parallax writes the inners' x; the float owns their y, so
       the two never fight. Desktop + fine pointer only. */
    if (!isMobile && !prefersReduced && finePointer && hero) {
      var setters = layers.map(function (layer) {
        var inner = layer.querySelector(".layer-inner");
        return {
          depth: layerOffset(layer, "depth") || 12,
          xTo: gsap.quickTo(inner, "x", { duration: 0.7, ease: "power3" })
        };
      });
      var ghostX = ghost
        ? gsap.quickTo(ghost, "x", { duration: 1.1, ease: "power3" })
        : null;
      var ghostY = ghost
        ? gsap.quickTo(ghost, "y", { duration: 1.1, ease: "power3" })
        : null;
      hero.addEventListener("mousemove", function (e) {
        var rx = e.clientX / window.innerWidth - 0.5;
        var ry = e.clientY / window.innerHeight - 0.5;
        setters.forEach(function (s) {
          s.xTo(rx * s.depth * 1.6);
        });
        if (ghostX) ghostX(rx * -22);
        if (ghostY) ghostY(ry * -12);
      });
    }
  }

  if (!hasScrollTrigger) return;

  /* Mobile stops here: no scroll-driven reveals at all. Content is simply
     visible (nothing ever gets hidden), so scrolling stays at native
     speed with zero animation work. Desktop keeps the full show below. */
  ScrollTrigger.config({ ignoreMobileResize: true });
  if (isMobile) return;

  /* ---------- Bold section headings: masked slide-up ---------- */
  document.querySelectorAll(".section-head").forEach(function (head) {
    var h = head.querySelector("h2");
    var link = head.querySelector("a");
    var tl = gsap.timeline({
      scrollTrigger: { trigger: head, start: "top 88%", once: true }
    });
    if (h) {
      tl.fromTo(
        h,
        { y: prefersReduced ? 16 : 48, opacity: 0, clipPath: "inset(0 0 100% 0)" },
        {
          y: 0,
          opacity: 1,
          clipPath: "inset(0 0 0% 0)",
          duration: prefersReduced ? 0.5 : 0.9,
          ease: EASE
        },
        0
      );
    }
    if (link) {
      tl.from(link, { y: 24, opacity: 0, duration: 0.7, ease: EASE }, 0.15);
    }
  });

  /* ---------- Bold reveals: rise + scale + a tilt, staggered per group --- */
  var candidates = Array.prototype.slice.call(
    document.querySelectorAll(
      ".card, .project, .step, .member, .faq-item, .faq-join, .join-band, .form-card, .next-steps"
    )
  );
  /* Skip anything inside the hero (handled by the intro/stage) or nested
     inside another reveal target, so nothing animates twice. */
  var targets = candidates.filter(function (el, i) {
    if (el.closest(".hero")) return false;
    return !candidates.some(function (other, j) {
      return i !== j && other.contains(el);
    });
  });

  var groups = new Map();
  targets.forEach(function (el) {
    var key = el.parentNode;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(el);
  });

  groups.forEach(function (group, parent) {
    gsap.from(group, {
      y: prefersReduced ? 14 : 56,
      opacity: 0,
      scale: prefersReduced ? 1 : 0.94,
      transformOrigin: "center bottom",
      rotation: function (i) {
        return prefersReduced ? 0 : i % 2 ? 1 : -1;
      },
      duration: prefersReduced ? 0.5 : 1,
      ease: EASE,
      stagger: 0.09,
      scrollTrigger: { trigger: parent, start: "top 86%", once: true }
    });
  });

  /* ---------- Work browsers: frame drift + inner slot parallax ---------- */
  if (!prefersReduced && !isMobile) document.querySelectorAll(".showcase .browser").forEach(function (card, i) {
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

  if (!prefersReduced && !isMobile) document.querySelectorAll(".browser .placeholder-slot").forEach(function (slot) {
    gsap.fromTo(
      slot,
      { y: -10 },
      {
        y: 10,
        ease: "none",
        scrollTrigger: {
          trigger: slot.closest(".browser") || slot,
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
