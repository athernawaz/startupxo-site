/* =====================================================================
   Motion helpers, used directly by the page components
   (app.js of each example). There is no MutationObserver
   and no DOM diffing: each component records its state before a change,
   renders, and then asks for the animation that belongs to that state
   change (previous status -> next status). Temporary classes are removed
   on animationend and never trigger anything else, which avoids the
   replay jumps seen in the draft layer (H-1).
   ===================================================================== */
(function () {
  "use strict";
  window.XO = window.XO || {};
  var M = window.XOMotion = {};

  var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var forced = /[?&]motion=reduced/.test(location.search);
  if (forced) document.documentElement.classList.add("mo-reduced");
  M.reduced = function () { return mq.matches || forced; };

  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  M.$$ = $$;
  function token(name, fallback) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    var n = parseFloat(v);
    if (isNaN(n)) return fallback;
    return /ms$/.test(v) ? n : /s$/.test(v) ? n * 1000 : n;
  }
  M.token = token;

  /* ---------- Input modality (F1) ----------
     pointer: mouse / touch / pen. keyboard: Enter, Space or a keyboard-triggered click. */
  var modality = "pointer";
  document.addEventListener("pointerdown", function () { modality = "pointer"; }, true);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") modality = "keyboard";
    else if (e.key === "Tab" || e.key.indexOf("Arrow") === 0) modality = "keyboard";
  }, true);
  M.modality = function () { return modality; };
  M.isKeyboard = function () { return modality === "keyboard"; };

  /* ---------- Temporary animation classes ---------- */
  M.animateClass = function (el, cls) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    var done = function (e) { if (e.target === el) { el.classList.remove(cls); el.removeEventListener("animationend", done); } };
    el.addEventListener("animationend", done);
  };

  M.tick = function (badge) {
    if (!badge || badge.querySelector(".mo-tick")) return;
    var t = document.createElement("span");
    t.className = "mo-tick"; t.setAttribute("aria-hidden", "true");
    badge.insertBefore(t, badge.firstChild);
  };

  /* ---------- FLIP for lists ----------
     capture(): call before the render. play(): call after the render.
     key: attribute that identifies an item (e.g. data-item). */
  M.capture = function (container, keyAttr) {
    if (!container) return null;
    var map = { order: [] };
    $$("[" + keyAttr + "]", container).forEach(function (el) {
      if (el.parentNode !== container && el.closest("[" + keyAttr + "]") !== el) return;
      var k = el.getAttribute(keyAttr);
      map[k] = { top: el.getBoundingClientRect().top, status: el.getAttribute("data-status") };
      map.order.push(k);
    });
    return map;
  };

  var OPEN = { waiting: 1, blocked: 1, ask: 1, open: 1 };
  /* opts.change(prevStatus, nextStatus, el) may override; default:
     open -> decided = confirm, decided -> open = return, other change = badge pop. */
  M.play = function (container, keyAttr, before, opts) {
    if (!container || !before) return;
    opts = opts || {};
    var items = $$("[" + keyAttr + "]", container).filter(function (el) { return el.parentNode === container; });
    items.forEach(function (el, i) {
      var k = el.getAttribute(keyAttr);
      var p = before[k];
      var r = el.getBoundingClientRect();
      if (!p) {
        if (opts.enterNew !== false && before.order.length) {
          if (opts.log) M.animateClass(el, "mo-enter-log");
          else { el.style.animationDelay = ""; M.animateClass(el, "mo-enter"); }
        }
        return;
      }
      var dy = p.top - r.top;
      if (Math.abs(dy) > 1 && !M.reduced() && el.animate) {
        el.animate([{ transform: "translateY(" + dy + "px)" }, { transform: "translateY(0)" }],
          { duration: token("--mo-slower", 360), easing: "cubic-bezier(.2,.8,.2,1)" });
      }
      var now = el.getAttribute("data-status");
      if (p.status != null && now != null && p.status !== now && !opts.noStateAnim) {
        var kind = opts.change ? opts.change(p.status, now, el) : null;
        if (!kind) {
          var wasOpen = !!OPEN[p.status], nowOpen = !!OPEN[now];
          kind = wasOpen && !nowOpen ? "confirm" : !wasOpen && nowOpen ? "return" : "pop";
        }
        if (kind === "confirm") M.animateClass(el, "mo-confirm");
        else if (kind === "return") M.animateClass(el, "mo-return");
        var badge = opts.badge ? opts.badge(el) : el.querySelector(".badge");
        if (badge && kind !== "none") {
          M.animateClass(badge, "mo-badge-pop");
          if (kind === "confirm" && /approved|auto|signed|ok/.test(now)) M.tick(badge);
        }
      }
    });
  };

  /* Logs: entries carry data-log-id. New top entry slides in; older entries slide down (FLIP). */
  M.captureLog = function (container) { return M.capture(container, "data-log-id"); };
  M.playLog = function (container, before) { M.play(container, "data-log-id", before, { log: true, noStateAnim: true }); };

  /* ---------- Focus after a re-render (F1, M-1) ----------
     Call with the element that should hold focus for keyboard users (the decided
     card/row, or the next logical control). Rules:
     - keyboard action: focus the target.
     - pointer click: do not move focus, unless the re-render dropped focus to <body>;
       then put it on the target so it never lands on Undo and is not lost. */
  M.focusAfter = function (target, opts) {
    opts = opts || {};
    if (!target) return;
    var a = document.activeElement;
    var lost = !a || a === document.body || a === document.documentElement || !document.contains(a);
    if (opts.force || M.isKeyboard() || lost) {
      if (!target.hasAttribute("tabindex") && !/^(BUTTON|A|INPUT|SELECT|TEXTAREA)$/.test(target.tagName)) target.setAttribute("tabindex", "-1");
      if (target.hasAttribute("data-focus-host") === false && target.getAttribute("tabindex") === "-1") target.setAttribute("data-focus-host", "");
      try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
    }
  };
  /* Keep focus on the same control after a re-render that recreates it
     (e.g. a limit-switch button). selector identifies the replacement. */
  M.refocus = function (selector) {
    var a = document.activeElement;
    if (a && a !== document.body && a !== document.documentElement) return;
    var el = typeof selector === "string" ? document.querySelector(selector) : selector;
    if (el) { try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } }
  };

  /* ---------- Limit switch thumb ----------
     The thumb is part of the switch markup. Before re-render, remember where
     each thumb is; after re-render, place the new thumb there without a
     transition, then move it to its new position so the CSS transition slides it. */
  M.captureSwitches = function () {
    var map = {};
    $$(".limit-switch").forEach(function (sw) {
      var row = sw.closest("[data-rule]"); var th = sw.querySelector(".mo-thumb");
      if (row && th) map[row.getAttribute("data-rule")] = th.style.getPropertyValue("--i");
    });
    return map;
  };
  M.syncSwitches = function (before) {
    $$(".limit-switch").forEach(function (sw) {
      var row = sw.closest("[data-rule]");
      var th = sw.querySelector(".mo-thumb"); if (!th) return;
      var target = th.style.getPropertyValue("--i");
      var prev = before && row ? before[row.getAttribute("data-rule")] : undefined;
      if (prev !== undefined && prev !== "" && prev !== target && !M.reduced()) {
        sw.classList.remove("mo-ready");
        th.style.setProperty("--i", prev);
        void th.offsetWidth;
        sw.classList.add("mo-ready");
        th.style.setProperty("--i", target);
      } else {
        sw.classList.add("mo-ready");
      }
    });
  };
  M.modeIndex = function (m) { return m === "auto" ? 0 : m === "ask" ? 1 : 2; };

  /* ---------- Count-ups (H-2, F5) ----------
     Elements carry data-count-to with the authoritative target. A running
     count-up is cancelled before a new one starts, and the element always
     ends on its target, never on text read mid-animation. */
  var running = [];
  M.cancelCounts = function () {
    running.forEach(function (r) { cancelAnimationFrame(r.id); r.el.textContent = r.final; });
    running = [];
  };
  M.countUp = function (root) {
    M.cancelCounts();
    if (M.reduced()) return;
    $$("[data-count-to]", root || document).forEach(function (el) {
      var target = parseFloat(el.getAttribute("data-count-to"));
      if (isNaN(target)) return;
      var suffix = el.getAttribute("data-count-suffix") || "";
      var decimals = parseInt(el.getAttribute("data-count-decimals") || "0", 10);
      var final = target.toFixed(decimals) + suffix;
      var rec = { el: el, final: final, id: 0 };
      var start = performance.now(), dur = token("--mo-count", 700);
      function frame(t) {
        var p = Math.min(1, (t - start) / dur);
        var e = 1 - Math.pow(1 - p, 3);
        if (p < 1) { el.textContent = (target * e).toFixed(decimals) + suffix; rec.id = requestAnimationFrame(frame); }
        else { el.textContent = final; running = running.filter(function (x) { return x !== rec; }); }
      }
      el.textContent = (0).toFixed(decimals) + suffix;
      rec.id = requestAnimationFrame(frame);
      running.push(rec);
    });
  };

  /* ---------- Views & tabs ---------- */
  M.viewIn = function (el) { if (el && !M.reduced()) M.animateClass(el, "mo-view-in"); };
  M.moveTabIndicator = function () {
    $$(".tabs").forEach(function (tabs) {
      var ind = tabs.querySelector(".mo-tab-ind");
      if (!ind) { ind = document.createElement("span"); ind.className = "mo-tab-ind"; ind.setAttribute("aria-hidden", "true"); tabs.appendChild(ind); tabs.classList.add("mo-has-ind"); }
      var act = tabs.querySelector("button.active"); if (!act) { ind.style.opacity = 0; return; }
      ind.style.opacity = 1;
      ind.style.setProperty("--x", act.offsetLeft + "px");
      ind.style.setProperty("--w", act.offsetWidth + "px");
    });
  };
  M.bump = function (el) { if (el) M.animateClass(el, "mo-bump"); };

  /* ---------- KPI change ---------- */
  M.kpiWatch = function (selectors) {
    var prev = {};
    function read() { var v = {}; selectors.forEach(function (s) { var el = document.querySelector(s); if (el) v[s] = el.textContent.trim(); }); return v; }
    prev = read();
    return function () {
      var now = read();
      selectors.forEach(function (s) {
        if (prev[s] !== undefined && now[s] !== undefined && prev[s] !== now[s]) {
          var el = document.querySelector(s);
          if (/^\d+$/.test(now[s])) M.animateClass(el, "mo-bump"); else if (el.classList.contains("kpi-val")) M.animateClass(el, "mo-kpi-change");
        }
      });
      prev = now;
    };
  };

  window.addEventListener("resize", function () { M.moveTabIndicator(); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { M.moveTabIndicator(); });
  else M.moveTabIndicator();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { M.moveTabIndicator(); });
})();
