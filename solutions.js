/* Agents to start with: pick an agent on the left, see its steps and change the numbers on the right. Nothing is sent or saved. */
(function () {
  var D = JSON.parse(document.getElementById('sol-data').textContent), P = document.getElementById('solpanel'), L = P.previousElementSibling;
  var WEEKS = 44, cur = 0;
  function n(v) { return Math.round(v).toLocaleString('en-GB'); }
  function calc(x) {
    var done = x.week * x.minutes * x.share / 100 * WEEKS / 60, checked = x.all ? x.week : x.week * (1 - x.share / 100);
    return { gross: done, check: checked * x.check * WEEKS / 60, checked: checked };
  }
  function field(id, label, v, min, max, unit) {
    return '<label for="c-' + id + '">' + label + '<span><input id="c-' + id + '" data-k="' + id + '" type="number" inputmode="numeric" min="' + min + '" max="' + max + '" value="' + v + '"><em>' + unit + '</em></span></label>';
  }
  function show(i) {
    cur = i; var x = Object.assign({}, D[i]);
    L.querySelectorAll('[role=tab]').forEach(function (b, j) { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; });
    P.setAttribute('aria-labelledby', 'sol-' + x.id);
    P.innerHTML = '<h2>' + x.name + '</h2><p class="lead">' + x.line + '</p>' +
      '<ol class="solflow">' + x.flow.map(function (f) { var p = f[0] === '*'; return '<li' + (p ? ' class="person"' : '') + '><i></i><span>' + (p ? '<b>A person</b> ' + f.slice(1, 2).toLowerCase() + f.slice(2) : f) + '</span></li>'; }).join('') + '</ol>' +
      '<dl class="solrole"><div><dt>On its own</dt><dd>' + x.alone + '</dd></div><div><dt>A person decides</dt><dd>' + x.person + '</dd></div><div><dt>Never</dt><dd>' + x.never + '</dd></div><div><dt>Works with</dt><dd>' + x.works + '</dd></div></dl>' +
      '<div class="solcalc"><h3>What could it free for you?</h3><p>Example numbers. Put in your own.</p><div class="solfields">' +
      field('week', x.unit[0].toUpperCase() + x.unit.slice(1) + ' a week', x.week, 0, 100000, '') + field('minutes', 'Time for each today', x.minutes, 0, 600, 'min') +
      field('share', x.all ? 'Work the agent takes over' : 'Share it finishes alone', x.share, 0, 100, '%') + field('check', 'Time to check one', x.check, 0, 600, 'min') + '</div><div class="solsum" id="solsum" aria-live="polite"></div></div>' +
      '<div class="actions"><a class="btn" __BOOK__>Talk to us about this agent</a></div>';
    function sum() {
      var c = calc(x), net = c.gross - c.check;
      document.getElementById('solsum').innerHTML = net > 0
        ? '<p class="solnet"><strong>' + n(net) + '</strong> hours a year, after checking</p><p>The agent takes over ' + n(c.gross) + ' hours. People spend ' + n(c.check) + ' of them checking ' + (x.all ? 'every case' : 'what it cannot finish alone') + '.</p>'
        : '<p class="solnet none">No hours saved</p><p>Checking would take as long as the work itself. We would advise against this agent.</p>';
    }
    P.querySelectorAll('input').forEach(function (el) {
      el.addEventListener('input', function () { x[el.dataset.k] = Math.min(+el.max, Math.max(0, parseFloat(el.value) || 0)); sum(); });
    });
    sum();
  }
  L.addEventListener('click', function (e) { var b = e.target.closest('[role=tab]'); if (!b) return; show(+b.dataset.i); if (P.getBoundingClientRect().top > innerHeight * .7) P.scrollIntoView({ block: 'start' }); });
  L.addEventListener('keydown', function (e) {
    var d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return;
    e.preventDefault(); show((cur + d + D.length) % D.length); L.querySelector('[aria-selected=true]').focus();
  });
  document.addEventListener('click', function (e) { var a = e.target.closest('[data-sol]'); if (a) { var i = D.findIndex(function (x) { return x.id === a.dataset.sol; }); try { sessionStorage.setItem('sol', i); } catch (_) {} show(i); } });
  var first = 0; try { first = +sessionStorage.getItem('sol') || 0; sessionStorage.removeItem('sol'); } catch (_) {}
  show(first);
})();
