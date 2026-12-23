/* XO Watch example. Everything happens in this page: nothing is saved or sent. */
(function () {
  const D = window.XW_DATA, root = document.getElementById('xw') || document.getElementById('main');
  const STEP = ['On its own', 'Asks first', 'Never'];
  let S;
  const fresh = () => ({ tab: 'today', open: 'd1', agent: 'order', who: 'all', logAgent: 'all', logPeople: false, signed: false, stopping: null, change: null, bad: 0, clock: 40,
    q: D.decisions.map(d => ({ ...d })), log: D.log.map(l => [...l]), last: null,
    ag: D.agents.map(a => ({ ...a, trend: [...a.trend], steps: a.steps.map(s => [...s]), stopped: false, note: '' })) });
  const A = id => S.ag.find(a => a.id === id), P = id => D.people[id], own = d => A(d.agent).owner, mins = d => d.min || A(d.agent).check;
  const first = id => P(id).name.split(' ')[0];
  const sum = (l, f) => l.reduce((t, x) => t + f(x), 0), nf = (v, d = 0) => v.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  const pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const time = () => '10:' + String(S.clock).padStart(2, '0');
  const mistakes = a => a.trend[a.trend.length - 1];
  const say = (agent, person, text) => S.log.unshift([time(), agent, person, text]);
  const state = a => a.stopped ? 'Stopped' : mistakes(a) >= a.limit ? 'At its limit' : mistakes(a) === a.limit - 1 ? 'Close to its limit' : 'Within its limit';
  const btn = (act, id, label, cls = '') => `<button type="button" class="xb ${cls}" data-act="${act}" data-id="${id}">${label}</button>`;

  function decision(d) {
    const o = S.open === d.id, a = A(d.agent);
    return `<li class="xq ${o ? 'open' : ''} ${d.id === 'bad' ? 'alarm' : ''}"><button type="button" class="xq-h" data-act="open" data-id="${d.id}" aria-expanded="${o}"><span class="xq-t">${d.title}</span><span class="xq-m">${a.name} asks ${first(own(d))} · ${mins(d)} min</span></button>
    ${o ? `<div class="xq-b"><p>${d.why}</p><dl>${d.facts.map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('')}</dl><div class="xacts">${btn('a', d.id, d.a[0])}${btn('b', d.id, d.b[0], 'ghost')}</div><p class="xsmall">The agent suggests the first one. It has waited since ${d.at}.</p></div>` : ''}</li>`;
  }
  function today() {
    const alone = sum(S.ag, a => a.alone), person = sum(S.ag, a => a.person), wait = S.q.length, tot = alone + person + wait;
    const list = S.q.filter(d => S.who === 'all' || own(d) === S.who), m = sum(list, mins);
    const h = wait ? `${pl(list.length, 'decision')} ${list.length === 1 ? 'waits' : 'wait'} for ${S.who === 'all' ? 'a person' : first(S.who)}` : 'Nothing waits for a person';
    const seg = (n, c, l) => n ? `<div class="${c}" style="flex:${n} 1 0"><b>${n}</b></div>` : '';
    return `<header class="xh"><h1 tabindex="-1">${h}</h1><p>${list.length ? `About ${m} minutes of work. ` : ''}The agents finished ${alone} of today's ${tot} tasks alone.</p></header>
    <div class="xday" role="img" aria-label="Today: ${alone} tasks done alone, ${person} decided by a person, ${wait} waiting">${seg(alone, 'al')}${seg(person, 'pe')}${seg(wait, 'wa')}</div>
    <ul class="xkey"><li><i class="al"></i>Done alone</li><li><i class="pe"></i>Decided by a person</li><li><i class="wa"></i>Waiting</li></ul>
    ${S.last ? `<p class="xdone" role="status"><span><i class="dot"></i>${S.last.text}</span>${S.last.undo ? btn('undo', '', 'Undo', 'text') : ''}</p>` : ''}
    <div class="xcols"><div><div class="xrow"><h2>Waiting now</h2><label class="xsel" for="xw-who">Show <select id="xw-who" data-set="who"><option value="all">everyone</option>${Object.keys(D.people).map(k => `<option value="${k}" ${S.who === k ? 'selected' : ''}>${P(k).name}</option>`).join('')}</select></label></div>
      ${list.length ? `<ul class="xqs">${list.map(decision).join('')}</ul>` : '<p class="xempty">All decided. New questions show up here when an agent needs a person.</p>'}</div>
    <aside><h2>Time to check</h2><ul class="xtime">${Object.keys(D.people).map(k => { const p = P(k), used = sum(S.ag.filter(a => a.owner === k), a => a.person * a.check) + (S.extra && S.extra[k] || 0), w = sum(S.q.filter(d => own(d) === k), mins), over = used + w > p.minutes;
        return `<li><div><b>${p.name}</b><span>${over ? `${used + w - p.minutes} min too much` : `${p.minutes - used - w} of ${p.minutes} min left`}</span></div><div class="xbar" role="img" aria-label="${used} minutes used, ${w} waiting, ${p.minutes} in all"><i class="pe" style="width:${Math.min(100, used / p.minutes * 100)}%"></i><i class="wa" style="width:${Math.min(100 - Math.min(100, used / p.minutes * 100), w / p.minutes * 100)}%"></i></div></li>`; }).join('')}</ul>
      <h2>Agents</h2><ul class="xag">${S.ag.map(a => `<li><button type="button" data-act="agent" data-id="${a.id}"><b>${a.name}</b><span class="${a.stopped ? 'bad' : ''}">${state(a)}</span></button></li>`).join('')}</ul></aside></div>
    ${badDay()}`;
  }
  function badDay() {
    if (!S.bad) return `<section class="xbad"><div><h2>What if an agent goes wrong?</h2><p>A customer changes its order form, and the order agent starts to make mistakes.</p></div>${btn('bad', '', 'Play the bad day', 'light')}</section>`;
    return `<section class="xbad play" id="xw-bad"><div><h2>${S.bad < D.bad.length ? 'Something is wrong' : 'The agent has stopped itself'}</h2><ol aria-live="polite">${D.bad.slice(0, S.bad).map(b => `<li><time>${b[0]}</time><span>${b[1]}</span></li>`).join('')}</ol></div>${S.bad >= D.bad.length ? (S.q.some(d => d.id === 'bad') ? btn('gobad', '', 'Decide what happens now', 'light') : btn('reset', '', 'Start the day again', 'light')) : ''}</section>`;
  }
  function agents() {
    const a = A(S.agent), p = P(a.owner), n = mistakes(a);
    return `<header class="xh"><h1 tabindex="-1">Every agent has a person who answers for it</h1><p>Choose an agent to see its job, its limits and how it is doing.</p></header>
    <div class="xpick" role="group" aria-label="Choose an agent">${S.ag.map(x => `<button type="button" data-act="agent" data-id="${x.id}" aria-pressed="${x.id === a.id}"><b>${x.name}</b><span>${P(x.owner).name}</span><span class="${x.stopped ? 'bad' : ''}">${state(x)}</span></button>`).join('')}</div>
    <article class="xcard"><div class="xrow"><div><h2>${a.name}</h2><p>${a.job}</p></div>${a.stopped ? btn('start', a.id, 'Start again') : btn('stop', a.id, 'Stop this agent', 'danger')}</div>
    ${S.stopping === a.id ? `<div class="xconfirm" role="group" aria-label="Confirm"><p><b>${a.stopped ? 'Start' : 'Stop'} the ${a.name.toLowerCase()} now?</b> ${a.stopped ? `${p.name} signs for it.` : `Until it starts again, ${a.fallback}.`}</p><div class="xacts">${btn('confirm', a.id, (a.stopped ? 'Start and sign as ' : 'Stop as ') + p.name)}${btn('cancel', '', 'Cancel', 'ghost')}</div></div>` : ''}
    ${a.note ? `<p class="xdone"><span><i class="dot"></i>${a.note}</span></p>` : ''}
    <div class="xtwo"><div><h3>${n} ${n === 1 ? 'mistake' : 'mistakes'} in the last ${a.window} ${a.unit}</h3><p>It stops itself if there are more than ${a.limit}.</p><div class="xchart" id="xw-chart"></div></div>
    <dl class="xfacts"><div><dt>Answers for it</dt><dd>${p.name}, ${p.role.toLowerCase()}</dd></div><div><dt>Stand-in</dt><dd>${p.standin}</dd></div><div><dt>May work until</dt><dd>${a.until}, then it is reviewed</dd></div><div><dt>Last stop test</dt><dd>${a.drill}</dd></div></dl></div>
    <h3>What it may do</h3><p>Only ${p.name} can change this, and each change is signed.</p>
    <ul class="xsteps">${a.steps.map((s, i) => { const v = S.change && S.change.i === i ? S.change.v : s[1]; return `<li><span id="st${i}">${s[0]}</span><div role="radiogroup" aria-labelledby="st${i}">${STEP.map((t, j) => `<label class="${j === v ? 'on' : ''}"><input type="radio" name="xs${i}" value="${j}" data-step="${i}" ${j === v ? 'checked' : ''}>${t}</label>`).join('')}</div></li>`; }).join('')}</ul>
    ${S.change ? `<div class="xconfirm" role="status"><p><b>Not in force yet.</b> “${a.steps[S.change.i][0]}” changes from ${STEP[a.steps[S.change.i][1]].toLowerCase()} to ${STEP[S.change.v].toLowerCase()}.</p><div class="xacts">${btn('sign', a.id, 'Sign as ' + p.name)}${btn('drop', '', 'Cancel', 'ghost')}</div></div>` : ''}</article>`;
  }
  function log() {
    const l = S.log.filter(x => (S.logAgent === 'all' || x[1] === S.logAgent) && (!S.logPeople || x[2]));
    return `<header class="xh"><h1 tabindex="-1">What happened, and who decided</h1><p>The latest events today. A light blue dot marks a choice made by a person.</p></header>
    <div class="xrow left"><label class="xsel" for="xw-la">Agent <select id="xw-la" data-set="logAgent"><option value="all">All agents</option>${S.ag.map(a => `<option value="${a.id}" ${S.logAgent === a.id ? 'selected' : ''}>${a.name}</option>`).join('')}</select></label>
    <label class="xtick" for="xw-lp"><input type="checkbox" id="xw-lp" data-set="logPeople" ${S.logPeople ? 'checked' : ''}> Only choices made by people</label></div>
    <ol class="xlog">${l.map(x => `<li><time>${x[0]}</time><i class="${x[2] ? 'dot' : ''}"></i><div><b>${x[2] ? P(x[2]).name : A(x[1]).name}</b> <span>${x[3]}${x[2] ? ` (${A(x[1]).name.toLowerCase()})` : ''}</span></div></li>`).join('') || '<li>Nothing matches.</li>'}</ol>`;
  }
  function report() {
    const r = S.ag.map(a => { const g = a.nov.alone * a.nov.min / 60, c = (a.nov.tasks - a.nov.alone) * a.check / 60; return { a, g, c }; });
    const G = sum(r, x => x.g), C = sum(r, x => x.c), W = 100 / G;
    return `<header class="xh"><h1 tabindex="-1">November: ${nf(G - C)} hours saved, after checking</h1><p>The agents took over ${nf(G, 1)} hours of work. People spent ${nf(C, 1)} hours checking.</p></header>
    <div class="xnet" role="img" aria-label="${nf(G)} hours taken over, of which ${nf(C)} went to checking">${r.map(x => `<div style="flex:${x.g - x.c} 1 0"><b>${nf(x.g - x.c)}</b><span>${x.a.name}</span></div>`).join('')}<div class="ck" style="flex:${C} 1 0"><b>${nf(C, 1)}</b><span>Checking</span></div></div>
    <div class="xscroll"><table><thead><tr><th scope="col">Agent</th><th scope="col">Tasks</th><th scope="col">Done alone</th><th scope="col">Mistakes</th><th scope="col">Hours taken over</th><th scope="col">Hours checking</th><th scope="col">Saved</th></tr></thead><tbody>${r.map(x => `<tr><th scope="row">${x.a.name}</th><td data-l="Tasks">${nf(x.a.nov.tasks)}</td><td data-l="Done alone">${nf(x.a.nov.alone)} (${nf(x.a.nov.alone / x.a.nov.tasks * 100)}%)</td><td data-l="Mistakes">${x.a.nov.mistakes} (${nf(x.a.nov.mistakes / x.a.nov.alone * 100, 1)}%)</td><td data-l="Hours taken over">${nf(x.g, 1)}</td><td data-l="Hours checking">${nf(x.c, 1)}</td><td data-l="Saved"><b>${nf(x.g - x.c, 1)}</b></td></tr>`).join('')}</tbody></table></div>
    <p class="xsmall">Time taken over = tasks done alone × minutes per task before the agent (order ${S.ag[0].nov.min}, invoice ${S.ag[1].nov.min}, question ${S.ag[2].nov.min}). Checking = tasks for a person × minutes per check (${S.ag.map(a => a.check).join(', ')}).</p>
    <div class="xtwo"><div><h2>What to fix in December</h2><ol class="xfix"><li><b>Service manual agent</b> has moved closer to its limit. Add the manuals for models before 2012.</li><li><b>Order agent</b> asks about new addresses every day. Let customers keep their address list up to date.</li><li><b>Invoice agent</b> needs a rule for freight. It causes most of the small differences.</li></ol></div>
    <div class="xsign"><h2>${S.signed ? 'Signed' : 'Waiting for a signature'}</h2><p>${S.signed ? `<i class="dot"></i>Karen Dahl, 23 December, ${S.signed}. The report is locked.` : 'When it is signed, the report is locked and kept with the log.'}</p>${S.signed ? '' : btn('signrep', '', 'Sign as Karen Dahl', 'light')}</div></div>`;
  }
  function chart() {
    const el = document.getElementById('xw-chart'); if (!el) return;
    const a = A(S.agent), w = Math.max(260, el.clientWidth), h = 190, l = 4, r = 34, t = 26, b = 26, top = Math.max(a.limit + 1, ...a.trend) + .4;
    const x = i => l + i * (w - l - r) / (a.trend.length - 1), y = v => h - b - v * (h - t - b) / top, last = a.trend.length - 1;
    el.innerHTML = `<svg width="${w}" height="${h}" role="img" aria-label="Mistakes over the last 14 working days: ${a.trend.join(', ')}. Limit ${a.limit}."><line class="ax" x1="${l}" x2="${w - r}" y1="${y(0)}" y2="${y(0)}"/><line class="lim" x1="${l}" x2="${w - r}" y1="${y(a.limit)}" y2="${y(a.limit)}"/><text x="${l}" y="${y(a.limit) - 7}">Limit: ${a.limit}</text><polyline points="${a.trend.map((v, i) => x(i) + ',' + y(v)).join(' ')}"/><circle cx="${x(last)}" cy="${y(a.trend[last])}" r="5"/><text class="v" x="${x(last) + 11}" y="${y(a.trend[last]) + 6}">${a.trend[last]}</text><text x="${l}" y="${h - 6}">14 working days ago</text><text x="${w - r}" y="${h - 6}" text-anchor="end">Today</text></svg>`;
  }
  const VIEW = { today, agents, log, report }, TABS = [['today', 'Today'], ['agents', 'Agents'], ['log', 'Log'], ['report', 'Monthly report']];
  function draw(focus) {
    const act = document.activeElement, key = act && root.contains(act) && act.dataset.act ? `[data-act="${act.dataset.act}"][data-id="${act.dataset.id || ''}"]` : act && act.id && root.contains(act) ? '#' + act.id : null;
    root.innerHTML = `<div class="xw"><div class="xbarTop"><div class="xin"><p><b>${D.company}</b><span>Example, case company · today at ${time()}</span></p><nav aria-label="XO Watch"><ul>${TABS.map(t => `<li><button type="button" data-act="tab" data-id="${t[0]}" ${S.tab === t[0] ? 'aria-current="page"' : ''}>${t[1]}${t[0] === 'today' && S.q.length ? ` <span class="xn">${S.q.length}</span>` : ''}</button></li>`).join('')}</ul></nav></div></div><div class="xin xmain">${VIEW[S.tab]()}</div></div>`;
    chart();
    const f = focus === 'h1' ? root.querySelector('h1') : focus ? root.querySelector(focus) : key && root.querySelector(key);
    if (f) f.focus({ preventScroll: focus !== 'show' });
  }
  function decide(id, k) {
    const d = S.q.find(x => x.id === id), a = A(d.agent), o = own(d); const before = snap();
    S.q = S.q.filter(x => x !== d); S.clock = Math.min(59, S.clock + 1);
    if (id !== 'bad') a.person++; else { S.extra = { [o]: (S.extra && S.extra[o] || 0) + mins(d) }; if (k === 'a') { a.stopped = false; a.trend[a.trend.length - 1] = 0; a.note = 'Started again by ' + P(o).name + '. Orders from customer 231 go to a person. The mistakes stay in the log, and the count starts again.'; } else a.note = P(o).name + ' keeps it stopped until the new form is tested.'; }
    say(d.agent, o, d[k][1][0].toUpperCase() + d[k][1].slice(1));
    S.last = { text: `${P(o).name} ${d[k][1]}.`, undo: before };
    const n = S.q.find(x => S.who === 'all' || own(x) === S.who); S.open = n ? n.id : null; draw('h1');
  }
  const snap = () => JSON.stringify({ ...S, last: null });
  let timer;
  function playBad() {
    S.bad++; S.clock = [41, 42, 43, 43, 43][S.bad - 1]; const a = A('order');
    if (S.bad <= 3) a.trend[a.trend.length - 1]++;
    if (S.bad === 3) a.stopped = true;
    say('order', null, D.bad[S.bad - 1][1]);
    if (S.bad >= D.bad.length) S.q.unshift({ ...D.badDecision });
    if (S.tab === 'today') draw(); 
    if (S.bad < D.bad.length) timer = setTimeout(playBad, 1500);
  }
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return; const { act, id } = b.dataset;
    if (act === 'tab') { S.tab = id; S.stopping = S.change = null; draw('h1'); scrollTo(0, 0); }
    else if (act === 'open') { S.open = S.open === id ? null : id; draw(); }
    else if (act === 'a' || act === 'b') decide(id, act);
    else if (act === 'undo') { S = JSON.parse(S.last.undo); draw('h1'); }
    else if (act === 'agent') { const j = S.tab !== 'agents'; S.tab = 'agents'; S.agent = id; S.stopping = S.change = null; draw(j ? 'h1' : null); if (j) scrollTo(0, 0); }
    else if (act === 'stop' || act === 'start') { S.stopping = id; draw('[data-act=confirm]'); }
    else if (act === 'cancel') { S.stopping = null; draw('[data-act=stop],[data-act=start]'); }
    else if (act === 'confirm') { const a = A(id), o = a.owner; a.stopped = !a.stopped; S.clock = Math.min(59, S.clock + 1); a.note = `${a.stopped ? 'Stopped' : 'Started again'} by ${P(o).name} at ${time()}.`; say(id, o, a.stopped ? 'Stopped the agent' : 'Started the agent again');
      if (!a.stopped && mistakes(a) > a.limit) { S.q = S.q.filter(d => d.id !== 'bad'); a.trend[a.trend.length - 1] = 0; } S.stopping = null; S.last = null; draw('[data-act=stop],[data-act=start]'); }
    else if (act === 'drop') { S.change = null; draw(); }
    else if (act === 'sign') { const a = A(id), c = S.change, st = a.steps[c.i]; S.clock = Math.min(59, S.clock + 1); a.note = `“${st[0]}” is now: ${STEP[c.v].toLowerCase()}. Signed by ${P(a.owner).name} at ${time()}.`; say(id, a.owner, `Changed “${st[0]}” from ${STEP[st[1]].toLowerCase()} to ${STEP[c.v].toLowerCase()}`); st[1] = c.v; S.change = null; draw(); }
    else if (act === 'signrep') { S.signed = time(); say('order', 'karen', 'Signed the report for November'); draw('h1'); }
    else if (act === 'bad') { S.last = null; playBad(); document.getElementById('xw-bad')?.scrollIntoView({ block: 'center' }); }
    else if (act === 'gobad') { S.who = 'all'; S.open = 'bad'; draw(); const q = root.querySelector('.xq.alarm'); q.scrollIntoView({ block: 'center' }); q.querySelector('button').focus({ preventScroll: true }); }
    else if (act === 'reset') { clearTimeout(timer); S = fresh(); draw('h1'); scrollTo(0, 0); }
  });
  root.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.set) { S[t.dataset.set] = t.type === 'checkbox' ? t.checked : t.value; if (t.dataset.set === 'who') { const n = S.q.find(x => S.who === 'all' || own(x) === S.who); S.open = n ? n.id : null; } draw(); }
    if (t.dataset.step) { const i = +t.dataset.step, v = +t.value; S.change = A(S.agent).steps[i][1] === v ? null : { i, v }; draw(`[name=xs${i}]:checked`); }
  });
  new ResizeObserver(chart).observe(root);
  S = fresh(); draw();
})();
