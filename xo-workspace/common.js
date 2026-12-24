/* Shared helpers for the clickable examples. Everything is made up. Nothing is saved or sent. */
(function () {
  "use strict";
  window.XO = window.XO || {};

  XO.esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  var ticks = 0;
  XO.nowTime = function (peek) {   // peek: the time the next entry will get
    // the example has its own clock: it is just after the last seeded event, and each logged step takes a minute
    var m = 9 * 60 + 30 + (peek ? ticks + 1 : ++ticks);
    return String(Math.floor(m / 60) % 24).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
  };

  XO.modeLabel = function (m) {
    return m === "auto" ? "On its own" : m === "ask" ? "Asks first" : "Not its job";
  };

  function reduced() { return window.XOMotion ? XOMotion.reduced() : false; }
  function ms(name, fallback) { return window.XOMotion ? XOMotion.token(name, fallback) : fallback; }

  /* On a phone the details sit below the list: bring them into view after a choice. */
  XO.reveal = function (id) {
    var el = document.getElementById(id), r = el.getBoundingClientRect();
    if (r.top > innerHeight - 160 || r.bottom < 80) el.scrollIntoView({ block: "start", behavior: reduced() ? "auto" : "smooth" });
  };

  /* ---------- Toast ----------
     Shows, auto-hides after 5 s with an exit transition. If a toast is already
     visible, the text is replaced without replaying the entrance, so the toast
     never dips in opacity (M-2). */
  var toastTimer, toastOutTimer;
  function toastOut(t) {
    if (!t || t.hidden) return;
    clearTimeout(toastOutTimer);
    if (reduced()) { t.hidden = true; return; }
    t.classList.add("mo-toast-out");
    toastOutTimer = setTimeout(function () { t.hidden = true; t.classList.remove("mo-toast-out"); }, ms("--mo-base", 200));
  }
  XO.toast = function (msg) {
    var t = document.getElementById("toast");
    if (!t) return;
    var txt = document.getElementById("toastText");
    var wasVisible = !t.hidden && !t.classList.contains("mo-toast-out");
    clearTimeout(toastTimer);
    clearTimeout(toastOutTimer);
    t.classList.remove("mo-toast-out");
    txt.textContent = msg;
    t.hidden = false;
    if (wasVisible) {
      t.classList.remove("mo-toast-swap"); void t.offsetWidth; t.classList.add("mo-toast-swap");
    } else if (!reduced()) {
      t.classList.add("mo-toast-pre");
      void t.offsetWidth;
      requestAnimationFrame(function () { t.classList.remove("mo-toast-pre"); });
    }
    toastTimer = setTimeout(function () { toastOut(t); }, 5000);
  };
  XO.hideToast = function () { clearTimeout(toastTimer); toastOut(document.getElementById("toast")); };
  XO.showToast = XO.toast;
  window.showToast = XO.toast;
  document.addEventListener("DOMContentLoaded", function () {
    var t = document.getElementById("toast");
    var btn = t && t.querySelector("button");
    if (btn) { btn.removeAttribute("onclick"); btn.addEventListener("click", XO.hideToast); }
  });

})();
