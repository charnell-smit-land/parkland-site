/* Back to top: a round button with a lime ring that fills as you scroll */
(function () {
  var R = 21, C = 2 * Math.PI * R;
  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "to-top";
  btn.setAttribute("aria-label", "Back to top");
  btn.innerHTML =
    '<svg viewBox="0 0 52 52" aria-hidden="true">' +
    '<circle class="ring-bg" cx="26" cy="26" r="' + R + '"/>' +
    '<circle class="ring" cx="26" cy="26" r="' + R + '" stroke-dasharray="' + C + '" stroke-dashoffset="' + C + '"/>' +
    '<path class="arrow" d="M26 33V19m0 0-6 6m6-6 6 6"/></svg>';
  document.body.appendChild(btn);
  var ring = btn.querySelector(".ring"), ticking = false;
  function update() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var y = window.scrollY || window.pageYOffset;
    var p = h > 0 ? Math.min(1, y / h) : 0;
    ring.style.strokeDashoffset = String(C * (1 - p));
    btn.classList.toggle("show", y > 500);
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener("resize", update);
  btn.addEventListener("click", function (e) {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    btn.blur();
    /* Keyboard users only: move focus to the top of the page without showing anything */
    if (e.detail === 0) {
      var main = document.getElementById("main");
      if (main) { main.setAttribute("tabindex", "-1"); main.style.outline = "none"; main.focus({ preventScroll: true }); }
    }
  });
  update();
})();
