/* Industry picker: turns the list of cases into tabs. Every case has its own address, such as /industries/#energy. */
(function () {
  var box = document.querySelector('.cases'), nav = box.querySelector('.picker');
  var tabs = [].slice.call(nav.children), cases = [].slice.call(box.querySelectorAll('.case'));
  box.classList.add('on'); nav.setAttribute('role', 'tablist');
  function pick(i, how) {
    tabs.forEach(function (t, j) { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; cases[j].hidden = j !== i; });
    if (!how) return;
    cases[i].classList.remove('play'); void cases[i].offsetWidth; cases[i].classList.add('play');
    tabs[i].focus({ preventScroll: true });
    history.replaceState(null, '', '#' + cases[i].id);
    if (window.gtag) gtag('event', 'industry_case_open', { industry: cases[i].id });
  }
  tabs.forEach(function (t, i) {
    t.setAttribute('role', 'tab'); t.setAttribute('aria-controls', cases[i].id);
    cases[i].setAttribute('role', 'tabpanel'); cases[i].setAttribute('aria-labelledby', t.id);
    t.addEventListener('click', function (e) { e.preventDefault(); pick(i, true); });
    t.addEventListener('keydown', function (e) {
      var n = tabs.length, to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: n - 1 }[e.key];
      if (e.key === ' ') to = i;
      if (to === undefined) return;
      e.preventDefault(); pick((to + n) % n, true);
    });
  });
  function fromHash() { return cases.map(function (c) { return '#' + c.id; }).indexOf(location.hash); }
  addEventListener('hashchange', function () { if (fromHash() >= 0) pick(fromHash()); });
  pick(Math.max(0, fromHash()));
})();
