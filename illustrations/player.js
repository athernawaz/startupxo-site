(function () {
  if (window.sxoMotion) { window.sxoMotion.scan(); return; }          // safe to paste more than once
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var M = window.sxoMotion = { loop: false, rate: 1.2, all: [] };
  function anims(el) { return el.getAnimations ? el.getAnimations({ subtree: true }).filter(function (a) { return a.animationName; }) : []; }
  function speed(el) { anims(el).forEach(function (a) { a.playbackRate = M.rate; }); }
  function rest(el) { el.classList.remove('is-run', 'is-armed'); }     // no classes = resolved frame
  function start(s) {
    var el = s.el, id = ++s.run;
    el.classList.remove('is-armed'); el.classList.add('is-run'); s.busy = true; s.played = true; speed(el);
    Promise.all(anims(el).map(function (a) { return a.finished; })).then(function () {
      if (id !== s.run) return;                                        // the 1.0 s hold is inside the keyframes
      s.busy = false; rest(el);
      if (M.loop && s.seen) M.play(el);
    }, function () {});
  }
  M.play = function (el) {
    var s = el._sxo; if (!s) return;
    if (calm.matches || !el.animate) { s.run++; s.busy = false; rest(el); return; }
    if (el.classList.contains('is-armed')) { start(s); return; }
    var id = ++s.run, svg = el.querySelector('svg'); s.busy = true;    // replay: soft dip, then restart
    svg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: 'ease-out' }).finished.then(function () {
      if (id !== s.run) return;
      rest(el); void el.offsetWidth; start(s);
      svg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
    }, function () {});
  };
  M.setRate = function (r) { M.rate = r; M.all.forEach(function (s) { speed(s.el); }); };
  M.setLoop = function (on) { M.loop = on; if (on) M.all.forEach(function (s) { if (s.seen && !s.busy) M.play(s.el); }); };
  var io = 'IntersectionObserver' in window && new IntersectionObserver(function (list) {
    list.forEach(function (e) {
      var s = e.target._sxo; s.seen = e.isIntersecting;
      if (s.seen && !s.busy && (!s.played || M.loop)) M.play(s.el);
    });
  }, { threshold: 0.6 });
  M.scan = function () {
    document.querySelectorAll('.sxo-icon').forEach(function (el) {
      if (el._sxo) return;
      var s = el._sxo = { el: el, run: 0, busy: false, played: false, seen: false }; M.all.push(s);
      if (io && !calm.matches && el.animate) el.classList.add('is-run', 'is-armed');   // wait on the first frame
      el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !s.busy && s.played) M.play(el); });
      el.addEventListener('click', function () { M.play(el); });
      if (io) io.observe(el);
    });
  };
  M.scan();
})();
