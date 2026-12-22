(function () {   // runs the XO product loop only while it is in view; the button pauses it. Without JavaScript the finished sheet is shown.
  var f = document.currentScript.parentNode, el = f.querySelector('.xop'), b = f.querySelector('.vbtn');
  var on = !matchMedia('(prefers-reduced-motion: reduce)').matches, seen = false;
  function set() {
    if (on && seen) el.classList.add('is-run');
    el.classList.toggle('is-still', !(on && seen));
    b.classList.toggle('on', on);
    b.setAttribute('aria-label', on ? 'Pause animation' : 'Play animation');
  }
  b.hidden = false;
  b.addEventListener('click', function () { on = !on; set(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (l) { seen = l[l.length - 1].isIntersecting; set(); }, { threshold: .35 }).observe(el);
  else seen = true;
  set();
})();
