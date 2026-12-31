// The XO board on /games/: three in a row. The player is O (the owner) and moves first; X is the computer and can be beaten.
(function () {
  var root = document.querySelector(".xo-board"), say = root.querySelector(".xo-say"), again = root.querySelector(".xo-again");
  var tiles = [].slice.call(root.querySelectorAll(".xo-tile")), score = { O: 0, X: 0 }, b, busy, timer;
  var LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  var SHAPE = {
    O: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="12"/></svg>',
    X: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 8 32 32M8 32 32 8"/></svg>'
  };
  function free() { return b.map(function (v, i) { return v ? -1 : i; }).filter(function (i) { return i >= 0; }); }
  function won(p) { return LINES.filter(function (l) { return l.every(function (i) { return b[i] === p; }); })[0]; }
  function label(i) { tiles[i].setAttribute("aria-label", "Row " + (Math.floor(i / 3) + 1) + ", column " + (i % 3 + 1) + ", " + (b[i] || "empty")); }
  function put(i, p) { b[i] = p; tiles[i].innerHTML = SHAPE[p]; tiles[i].classList.add("is-" + p.toLowerCase()); tiles[i].setAttribute("aria-disabled", "true"); label(i); }
  function finishing(p) { return free().filter(function (i) { b[i] = p; var w = won(p); b[i] = ""; return w; })[0]; }
  function pick() {
    var i = finishing("X"), f = free();
    if (i === undefined && Math.random() < .65) i = finishing("O"); // now and then it misses, so you can win
    return i === undefined ? f[Math.floor(Math.random() * f.length)] : i;
  }
  function over(p) {
    var line = won(p);
    if (!line && free().length) return false;
    busy = true;
    if (line) {
      score[p]++;
      root.querySelector(".xo-n-" + p.toLowerCase()).textContent = score[p];
      line.forEach(function (i) { tiles[i].classList.add("is-win"); });
    }
    say.textContent = line ? (p === "O" ? "Three in a row. You win!" : "X got you this time.") : "Nobody wins. Try again?";
    tiles.forEach(function (t) { t.setAttribute("aria-disabled", "true"); });
    again.textContent = "Play again";
    return true;
  }
  function start() {
    clearTimeout(timer);
    b = ["", "", "", "", "", "", "", "", ""]; busy = false;
    tiles.forEach(function (t, i) { t.innerHTML = ""; t.className = "xo-tile"; t.removeAttribute("aria-disabled"); label(i); });
    say.textContent = "You are O. Your move."; again.textContent = "Start over";
  }
  tiles.forEach(function (t, i) {
    t.addEventListener("click", function () {
      if (busy || b[i]) return;
      put(i, "O");
      if (over("O")) return;
      busy = true; say.textContent = "X is thinking.";
      timer = setTimeout(function () { busy = false; put(pick(), "X"); if (!over("X")) say.textContent = "Your move."; }, 450);
    });
  });
  again.addEventListener("click", start);
  start();
  root.hidden = false;
})();
