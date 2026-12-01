// SITE BOYS CLUB — small client-side helpers. No backend, no dependencies.
(function () {
  "use strict";

  var emailOk = function (v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || "").trim());
  };

  // Join-the-club email bands (index.html, about.html)
  document.querySelectorAll(".join-form").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = form.querySelector('input[type="email"]');
      var note = form.parentElement.querySelector(".form-note");
      if (!input || !emailOk(input.value)) {
        if (note) note.textContent = "Please enter a valid email address.";
        if (input) input.focus();
        return;
      }
      if (note) note.textContent = "YOU'RE ON THE LIST. Welcome to the club.";
      form.reset();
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
    // No backend: show the success card and hide the form.
    form.style.display = "none";
    if (success) {
      success.classList.add("show");
      success.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });
})();
