// SITE BOYS CLUB — small client-side helpers.
// Forms post to Supabase (insert-only public key; RLS blocks all reads).
(function () {
  "use strict";

  var SB_URL = "https://medgfmhredpgevyyheer.supabase.co";
  var SB_KEY = "sb_publishable_4UGdVXBJPUjH0eq13Wh-UQ_MBg0BBDJ";

  function sbInsert(table, payload) {
    return fetch(SB_URL + "/rest/v1/" + table, {
      method: "POST",
      headers: {
        "apikey": SB_KEY,
        "Authorization": "Bearer " + SB_KEY,
        "Content-Type": "application/json",
        "Prefer": "return=minimal"
      },
      body: JSON.stringify(payload)
    }).then(function (r) {
      if (!r.ok) throw new Error("Supabase insert failed: " + r.status);
      return r;
    });
  }

  // Mobile menu: the hamburger toggles the stacked nav panel.
  // (The button is CSS-hidden on desktop, so this only matters on phones.)
  var siteNav = document.querySelector(".site-nav");
  var navToggle = document.querySelector(".nav-toggle");
  if (siteNav && navToggle) {
    navToggle.addEventListener("click", function () {
      var open = siteNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    siteNav.querySelectorAll(".nav-links a").forEach(function (link) {
      link.addEventListener("click", function () {
        siteNav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Open menu");
      });
    });
  }

  var emailOk = function (v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || "").trim());
  };

  // Join-the-club email bands (index.html, about.html)
  document.querySelectorAll(".join-form").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = form.querySelector('input[type="email"]');
      var note = form.parentElement.querySelector(".form-note");
      var btn = form.querySelector('button[type="submit"]');
      if (!input || !emailOk(input.value)) {
        if (note) note.textContent = "Please enter a valid email address.";
        if (input) input.focus();
        return;
      }
      if (btn) btn.disabled = true;
      if (note) note.textContent = "JOINING THE CLUB…";
      sbInsert("join_subscribers", { email: input.value.trim() }).then(function () {
        if (note) note.textContent = "YOU'RE ON THE LIST. Welcome to the club.";
        form.reset();
        if (btn) btn.disabled = false;
      }).catch(function () {
        if (note) note.textContent = "That didn't go through — check your connection and try again.";
        if (btn) btn.disabled = false;
      });
    });
  });

  // Application form (contact.html)
  var form = document.getElementById("apply-form");
  if (!form) return;

  var success = document.getElementById("apply-success");

  function setValidity(field, ok) {
    var wrap = field.closest(".field");
    if (wrap) wrap.classList.toggle("invalid", !ok);
    return ok;
  }

  function check(field) {
    if (field.type === "email") return setValidity(field, emailOk(field.value));
    if (field.required) return setValidity(field, field.value.trim().length > 0);
    return setValidity(field, true);
  }

  form.querySelectorAll("input, textarea").forEach(function (field) {
    field.addEventListener("blur", function () { check(field); });
    field.addEventListener("input", function () {
      var wrap = field.closest(".field");
      if (wrap && wrap.classList.contains("invalid")) check(field);
    });
  });

  // Keep-warm ping: any contact-page visit counts as project activity,
  // so the free Supabase project does not fall asleep.
  fetch(SB_URL + "/rest/v1/", { headers: { "apikey": SB_KEY } }).catch(function () {});

  var note = document.getElementById("apply-note");
  var submitBtn = form.querySelector(".submit-btn");

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var allOk = true;
    var firstBad = null;
    form.querySelectorAll("[required]").forEach(function (field) {
      var ok = check(field);
      if (!ok) { allOk = false; firstBad = firstBad || field; }
    });
    if (!allOk) {
      if (firstBad) firstBad.focus();
      return;
    }
    var needField = form.querySelector('input[name="need"]:checked');
    var launchVal = document.getElementById("launch").value;
    var data = {
      brand: document.getElementById("brand").value.trim(),
      name: document.getElementById("name").value.trim(),
      email: document.getElementById("email").value.trim(),
      link: document.getElementById("link").value.trim(),
      need: needField ? needField.value : "Website Drop",
      launch: launchVal ? launchVal : null,
      project: document.getElementById("project").value.trim()
    };
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "SENDING…"; }
    if (note) note.textContent = "";
    sbInsert("applications", data).then(function () {
      form.style.display = "none";
      if (success) {
        success.classList.add("show");
        success.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }).catch(function () {
      if (note) note.textContent = "That didn't go through — check your connection and try again.";
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "Apply for the drop"; }
    });
  });
})();
