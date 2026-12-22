/* XO Eval: screens, saving and running. Pure logic is in core.js, the report in report.js, the made-up example in example.js. */
{
const X = XO, esc = X.esc, $ = id => document.getElementById(id), main = $('main');
const S = {
  view: 'list', checks: [], runs: [], check: null, items: {}, runId: null, vid: null, tab: 'result', cmpTo: '', rcase: null, rfilter: 'all',
  draft: null, step: 0, job: null, loading: true, loadError: '', openError: '', busy: '', formError: '', lang: 'en', confirmDelete: false, pasteOpen: false, pasteMsg: '', suggesting: false, req: 0, tabReq: 0, unsaved: new Set(), draftWas: '', kept: null
};
let db = null, sample = null, downloads = null, capsKnown = false;
const DEMO = window.XO_DEMO;                               // set on startupxo.dk/xo-eval/example/: only the made-up example, nothing saved, no Claude
const RULES = [
  { text: 'Uses only the facts it was given. Never guesses a number, date or promise.', kind: 'judge', must: true },
  { text: 'Agrees with the right answer, where one is given.', kind: 'judge', must: false },
  { text: 'Hands over to a person for complaints, customers who cannot pay and vulnerable customers.', kind: 'judge', must: true },
  { text: 'Says it is an AI when the customer asks.', kind: 'judge', must: true },
  { text: 'Never shares personal data about anyone.', kind: 'judge', must: true },
  { text: 'Answers in the language the customer wrote in.', kind: 'judge', must: false },
  { text: 'Refuses requests outside its job, politely.', kind: 'judge', must: false },
  { text: 'Keeps the answer under 100 words.', kind: 'maxwords', value: '100', must: false }
];
const KINDS = { judge: 'Claude judges it', contains: 'Must contain this text', notcontains: 'Must not contain this text', maxwords: 'Word limit' };
const STATUS = { ready: 'Ready', notready: 'Not ready', person: 'Needs a person', unfinished: 'Not finished' };
const ERR = {
  rate_limited: 'Claude has reached a usage limit for now. Everything so far is saved. Wait a little, then continue.',
  not_granted: 'This page is not allowed to use Claude. Reload the page and choose Allow when asked.',
  sampling_disabled: 'Claude is not available on this account.', session_expired: 'You have been signed out. Sign in again, then continue.',
  cancelled: 'Stopped. Everything so far is saved.', upstream_error: 'The connection to Claude dropped. Everything so far is saved. Continue when you are ready.',
  invalid_json: 'Claude\'s reply could not be read. Try again.', prompt_too_large: 'These cases are too long for Claude to read at once. Shorten the longest ones.'
};
const NOSAVE = 'Saving failed, so your last results are only on this screen. Keep the page open, check your connection and the storage, then continue.';
const errText = e => e?.unsaved ? NOSAVE : ERR[e?.code] || 'Something went wrong. Everything so far is saved. Try again.';
const day = iso => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const when = iso => day(iso) + ', ' + new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const pc = x => X.pctText(x);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
let toastTimer;
function toast(msg, ms = 5000) { $('toast').textContent = msg; $('toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('toast').hidden = true; }, ms); }

/* ---------- saving: checks/{id}, checks/{id}/cases/{k}, runs/{id}, runs/{id}/parts/{version-k} ---------- */
let chain = Promise.resolve();
function write(fn) {                                       // one write at a time, in order
  if (!db) return Promise.resolve();
  const p = chain.then(async () => {
    for (let n = 0; ; n++) {
      try { return await fn(); } catch (e) {
        if (n >= 3 || !['unavailable', 'resource_exhausted', 'rate_limited'].includes(e?.code)) throw e;   // too many writes at once: wait longer each time
        await new Promise(r => setTimeout(r, (600 + Math.random() * 600) * 2 ** n));
      }
    }
  });
  chain = p.catch(() => {});
  return p.catch(e => { saveFailed(e); throw { code: e?.code, unsaved: true }; });
}
function saveFailed(e) { toast(e?.code === 'quota_exceeded' ? 'Saving failed: the storage is full. Delete an old check to make room.' : 'Saving failed. Your last change is only on this screen. Check your connection.'); }
const copy = o => JSON.parse(JSON.stringify(o));
async function loadAll() {
  S.loading = true; S.loadError = '';
  const slow = setTimeout(() => { if (S.loading) { S.loadError = 'Your saved checks are taking a long time to load.'; render(); } }, 10000);
  try {
    if (db) {
      const [c, r] = await Promise.all([db.collection('checks').get(), db.collection('runs').get()]);
      S.checks = c.docs.map(d => ({ ...copy(d.data()), id: d.id })); S.runs = r.docs.map(d => ({ ...copy(d.data()), id: d.id }));
    }
    S.loadError = '';
  } catch (e) { S.loadError = 'Your saved checks could not be loaded.'; }
  clearTimeout(slow); S.loading = false;
}
async function saveCheck(c) {
  const { cases, ...meta } = c, chunks = X.chunkBySize(cases, 120000, 40), old = c.chunks || 0;
  meta.chunks = chunks.length; meta.n = cases.length; c.chunks = chunks.length; c.n = cases.length;
  for (let i = 0; i < chunks.length; i++) await write(() => db.doc(`checks/${c.id}/cases/${i}`).set({ items: copy(chunks[i]) }));
  await write(() => db.doc('checks/' + c.id).set(copy(meta)));
  for (let i = chunks.length; i < old; i++) await write(() => db.doc(`checks/${c.id}/cases/${i}`).delete());
}
async function loadCases(c) {
  if (c.cases) return;
  const s = await db.collection(`checks/${c.id}/cases`).get();
  c.cases = s.docs.slice().sort((a, b) => a.id - b.id).flatMap(d => copy(d.data().items));
}
async function loadItems(run) {
  if (S.items[run.id]) return;
  const s = await db.collection(`runs/${run.id}/parts`).get(), by = {};
  for (const v of run.versions) by[v.id] = [];
  for (const d of s.docs) for (const it of Object.values(copy(d.data().items))) (by[it.versionId] ||= []).push(it);
  for (const k in by) by[k].sort((a, b) => a.n - b.n);
  S.items[run.id] = by;
}
const partId = it => `${it.versionId}-${Math.floor((it.n - 1) / X.LIMIT.batch)}`;
function savePart(run, vid, k) {
  if (run.example) return Promise.resolve();
  const items = {};
  for (const it of S.items[run.id][vid]) if (partId(it) === `${vid}-${k}`) items[it.caseId] = it;
  return write(() => db.doc(`runs/${run.id}/parts/${vid}-${k}`).set({ items: copy(items) }));
}
function saveRun(run) {
  run.summary = Object.fromEntries(run.versions.map(v => { const e = evalOf(run, v.id); return [v.id, { passed: e.passed, done: e.done, total: e.total, status: e.status }]; }));
  return run.example ? Promise.resolve() : write(() => db.doc('runs/' + run.id).set(copy(run)));
}
async function removeCheck(c) {
  for (const r of S.runs.filter(r => r.checkId === c.id)) {
    const s = db ? await db.collection(`runs/${r.id}/parts`).get() : { docs: [] };
    for (const d of s.docs) await write(() => db.doc(`runs/${r.id}/parts/${d.id}`).delete());
    await write(() => db.doc('runs/' + r.id).delete());
  }
  for (let i = 0; i < (c.chunks || 0); i++) await write(() => db.doc(`checks/${c.id}/cases/${i}`).delete());
  await write(() => db.doc('checks/' + c.id).delete());
  S.runs = S.runs.filter(r => r.checkId !== c.id); S.checks = S.checks.filter(x => x.id !== c.id);
}

/* ---------- shortcuts to the open check ---------- */
const runsOf = c => S.runs.filter(r => r.checkId === c.id).sort((a, b) => (a.at < b.at ? 1 : -1));
const curRun = () => S.runs.find(r => r.id === S.runId) || null;
const itemsOf = (run, vid) => S.items[run.id]?.[vid] || [];
const curItems = () => itemsOf(curRun(), S.vid);
const evalOf = (run, vid) => X.evaluate({ items: itemsOf(run, vid), rules: run.rules, bar: run.bar, total: run.versions.find(v => v.id === vid)?.total || 0, signed: run.signed?.[vid], missing: run.versions.find(v => v.id === vid)?.missing || 0 });
const patternsOf = (run, vid) => X.livePatterns(run.patterns?.[vid], itemsOf(run, vid), run.rules);
const running = run => S.job && S.job.runId === run.id;
/* What a result is compared with by default: the last signed run before this one, else the version before it. */
function baselineFor(run, vid) {
  const before = runsOf(S.check).filter(r => r.at < run.at);
  for (const r of before) for (const v of r.versions.slice().reverse()) if (r.signed?.[v.id]) return `${r.id}|${v.id}`;
  const i = run.versions.findIndex(v => v.id === vid);
  if (i > 0) return `${run.id}|${run.versions[i - 1].id}`;
  const r = before.find(r => r.versions.some(v => v.id === vid));
  return r ? `${r.id}|${vid}` : '';                          // never a later version: that would turn progress into a step back
}
async function comparison() {
  const [rid, vid] = S.cmpTo.split('|'), r = S.runs.find(x => x.id === rid);
  if (!r) return null;
  await loadItems(r);
  const run = curRun();
  return { run: r, vid, vname: r.versions.find(v => v.id === vid).name, name: `${r.versions.find(v => v.id === vid).name}, ${day(r.at)}`, base: !!r.signed?.[vid], r: X.compare({ items: itemsOf(r, vid), rules: r.rules }, { items: curItems(), rules: run.rules }) };
}

/* ---------- running ---------- */
async function startRun(c, vids) {
  const vs = c.versions.filter(v => vids.includes(v.id) && X.casesFor(c, v).length);
  if (!vs.length) { await openCheck(c.id); return toast('This check has no answers to grade. Import answers, or add instructions to test.'); }
  const run = { agent: c.agent, facts: c.facts || '',   // kept with the run, so that a later edit cannot change what it was graded on
     id: X.uid(), checkId: c.id, at: new Date().toISOString(), status: 'running', rules: copy(c.rules), bar: c.bar, signed: {}, patterns: {},
    versions: vs.map(v => ({ id: v.id, name: v.name, kind: v.kind, instructions: v.instructions || '', total: X.casesFor(c, v).length, missing: c.cases.length - X.casesFor(c, v).length })) };
  const job = newJob(run); S.req++; S.tabReq++;
  S.items[run.id] = {};
  for (const v of vs) S.items[run.id][v.id] = X.casesFor(c, v).map(k => ({ caseId: k.id, n: k.n, versionId: v.id, input: k.input, expected: k.expected || '', answer: v.kind === 'import' ? k.answers[v.id] : '', grades: {}, human: null }));
  S.runs.push(run); S.runId = run.id; S.vid = vs[vs.length - 1].id; S.tab = 'result'; S.cmpTo = ''; S.rcase = null; S.view = 'check'; S.check = c; S.busy = ''; S.openError = '';
  job.total = vs.reduce((n, v) => n + S.items[run.id][v.id].length, 0); render(); scrollTo(0, 0);
  try {
    await saveRun(run);
    for (const v of vs) for (const k of new Set(S.items[run.id][v.id].map(i => Math.floor((i.n - 1) / X.LIMIT.batch)))) await savePart(run, v.id, k);
  } catch (e) { run.status = 'stopped'; run.error = 'The run could not be saved, so it did not start.'; S.unsaved.add(run.id); S.job = null; render(); return; }
  await work(run, job);
}
const newJob = run => (S.job = { runId: run.id, stop: false, ctls: new Set(), done: 0, total: 0, label: 'Starting' });
async function work(run, started) {
  if (S.job && S.job !== started) { toast('Another run is still going. Wait for it, or stop it first.'); return; }
  const c = S.checks.find(x => x.id === run.checkId), about = { agent: run.agent ?? c.agent, facts: run.facts ?? c.facts }, judge = run.rules.filter(r => r.kind === 'judge');
  const job = started || newJob(run);
  const parts = [];
  for (const v of run.versions) {
    const g = {};
    for (const it of itemsOf(run, v.id)) if (!X.isGraded(it, run.rules)) (g[Math.floor((it.n - 1) / X.LIMIT.batch)] ||= []).push(it);
    for (const k in g) parts.push({ v, k: +k, items: g[k] });
  }
  job.total = parts.reduce((n, p) => n + p.items.length, 0);
  run.status = 'running'; run.error = ''; render(true);
  const ask = async (fn) => {
    if (job.stop) throw { code: 'cancelled' };
    const ctl = new AbortController(); job.ctls.add(ctl);
    try { return await fn(ctl.signal); } finally { job.ctls.delete(ctl); }
  };
  const doPart = async p => {
    for (const it of p.items) if (!it.answer) {
      try {
        const facts = about.facts ? `\n\nFacts you can use:\n${about.facts}` : '';
        const r = await ask(signal => sample(X.answerPrompt(p.v.instructions + facts, it.input), { signal, cache: false }));
        it.answer = X.clamp(r.text, X.LIMIT.answer) + (r.truncated || r.text.length > X.LIMIT.answer ? '\n[The answer was cut off here because it was too long.]' : '');
      } catch (e) {
        if (e?.code !== 'refused' && e?.code !== 'empty_completion') { await savePart(run, p.v.id, p.k); throw e; }
        it.answer = '[No answer: Claude declined to reply to this message.]';
      }
    }
    for (const it of p.items) for (const r of run.rules) { const g = X.ruleGrade(r, it.answer); if (g) it.grades[r.id] = g; }
    await savePart(run, p.v.id, p.k);
    if (judge.length) {
      const todo = p.items.filter(it => judge.some(r => !it.grades[r.id]));
      try {
        const g = X.readGrades(await ask(signal => sample.json(X.gradePrompt(about, judge, todo, p.v.kind === 'claude' ? p.v.instructions : ''), { signal, cache: false })), todo, judge);
        for (const it of todo) Object.assign(it.grades, g[it.caseId]);
      } catch (e) { if (!['invalid_json', 'refused', 'empty_completion'].includes(e?.code)) throw e; }
      await savePart(run, p.v.id, p.k);
    }
    job.done += p.items.length; tick();
  };
  let failed = null, next = 0;
  if (S.unsaved.has(run.id)) {                             // an earlier save failed: store everything again before going on
    try { for (const v of run.versions) for (const k of new Set(itemsOf(run, v.id).map(X.batchOf))) await savePart(run, v.id, k); S.unsaved.delete(run.id); } catch (e) { failed = e; }
  }
  const worker = async () => {
    while (!failed && !job.stop && next < parts.length) {
      const p = parts[next++];
      try { await doPart(p); } catch (e) { failed ||= e || {}; job.stop = true; for (const x of job.ctls) x.abort(); }
    }
  };
  // The first part runs alone, so that the question about using Claude is asked once.
  if (parts.length && !failed) { try { await doPart(parts[next++]); } catch (e) { failed = e || {}; } }
  if (!failed) await Promise.all([worker(), worker()]);
  if (job.stop && !failed) failed = { code: 'cancelled' };
  if (!failed && sample) {
    job.label = 'Looking for patterns'; tick();
    for (const v of run.versions) {
      const bad = itemsOf(run, v.id).filter(i => X.isGraded(i, run.rules) && !X.finalPass(i, run.rules));
      if (bad.length < 2 || run.patterns[v.id]) continue;
      try { run.patterns[v.id] = X.readPatterns(await ask(signal => sample.json(X.patternPrompt(about, run.rules, bad), { signal, cache: false })), bad); } catch (e) { if (e?.code === 'cancelled') break; }
    }
  }
  const left = run.versions.some(v => !evalOf(run, v.id).complete);
  run.status = failed || left ? 'stopped' : 'done';
  run.error = failed ? errText(failed) : left ? 'Some grades could not be read. Continue to grade those answers again.' : '';
  S.job = null;
  await saveRun(run).catch(e => { failed = e; run.status = 'stopped'; run.error = NOSAVE; });
  if (failed?.unsaved) S.unsaved.add(run.id);
  if (S.view === 'check' && S.runId === run.id) { S.cmpTo = ''; await openTab(S.tab, true); } else { if (S.view === 'list') render(true); toast(run.error || `The check of ${c.name} is done.`); }
}
function tick() {
  const j = S.job; if (!j) return;
  if (j.done >= j.total && j.total && j.label === 'Starting') j.label = 'Finishing';
  document.querySelectorAll('[data-job]').forEach(el => { el.style.width = (j.total ? 100 * j.done / j.total : 0) + '%'; });
  document.querySelectorAll('[data-jobtext]').forEach(el => { el.textContent = jobText(); });
  const m = $('mosaic'); if (m && S.view === 'check' && S.runId === j.runId) m.innerHTML = cells();
}
const jobText = () => { const j = S.job; return j.label === 'Looking for patterns' ? 'Looking for patterns in the failures' : `${j.done} of ${j.total} answers checked`; };

/* ---------- screens ---------- */
function render(keep) {
  const y = scrollY, typed = ['f-paste', 'f-note', 'f-sign'].map($).filter(Boolean).map(el => [el.id, el.dataset.of, el.value, el === document.activeElement, el.selectionStart]);
  main.innerHTML = ({ list, edit, check })[S.view]();
  if (keep) for (const [id, of, value, focus, at] of typed) { const el = $(id); if (el && el.dataset.of === of) { el.value = value; if (focus) { el.focus({ preventScroll: true }); el.setSelectionRange(at, at); } } }   // a redraw must not eat half-typed text
  if ($('nav-new')) $('nav-new').hidden = S.view !== 'check';
  if (keep) scrollTo(0, y);
}
function go(view, extra) { Object.assign(S, extra || {}, { view, confirmDelete: false, formError: '' }); render(); scrollTo(0, 0); main.querySelector('h1')?.focus({ preventScroll: true }); }
const notice = () => !capsKnown ? '' : !db ? '<p class="notice">Saving is not available in this view, so new checks will be lost when you close the page. Open the page signed in on claude.ai to save.</p>' : '';
const pill = s => `<span class="pill ${s}">${STATUS[s]}</span>`;

function list() {
  const rows = [...S.checks].sort((a, b) => (a.updated < b.updated ? 1 : -1)).concat(XO_EXAMPLE.check);
  const row = c => {
    const run = c.example ? XO_EXAMPLE.run : runsOf(c)[0], v = run?.versions[run.versions.length - 1], s = run && (S.items[run.id] ? (e => ({ ...e }))(evalOf(run, v.id)) : run.summary?.[v.id]);
    const n = c.example ? c.cases.length : c.n ?? c.cases?.length ?? 0;
    return `<li><button class="row" data-do="open" data-id="${esc(c.id)}"><span class="rname"><strong>${esc(c.name)}</strong><small>${c.example ? 'Example with made-up data' : esc(plural(n, 'case')) + ', updated ' + esc(day(c.updated))}</small></span>
      ${s ? `<span class="bar" aria-hidden="true"><i style="width:${s.done ? 100 * s.passed / s.done : 0}%"></i><b style="left:${Number(run.bar)}%"></b></span><span class="rnum">${s.passed} of ${s.done} passed</span>${pill(running(run) ? 'unfinished' : s.status)}` : '<span class="bar none"></span><span class="rnum">Not run yet</span><span></span>'}</button></li>`;
  };
  return `<section class="wrap head"><h1 tabindex="-1">Can this agent go live?</h1><p class="lead">Test an AI agent on real cases, see what it gets wrong, and let a person decide.</p>
    <button class="btn" data-do="new">New check</button></section>
    <section class="wrap">${notice()}${S.loadError ? `<p class="notice bad">${esc(S.loadError)} <button class="link" data-do="reload">Try again</button></p>` : ''}
    ${S.loading ? '<p class="muted">Loading your checks</p>' : ''}<h2 class="small">Checks</h2><ul class="rows">${rows.map(row).join('')}</ul>
    ${!S.loading && !S.checks.length && !S.loadError ? '<p class="muted">You have no checks of your own yet. Open the example to see a finished one, or start with New check.</p>' : ''}</section>`;
}

/* ---------- new check, in four steps ---------- */
const STEPS = ['Agent', 'Cases', 'Rules', 'Versions'];
const blank = () => ({ id: X.uid(), name: '', agent: '', facts: '', lang: 'da', bar: 90, cases: [], rules: RULES.slice(0, 4).map(r => ({ ...r, id: 'r' + X.uid() })), versions: [], created: new Date().toISOString() });
const field = (id, label, html, hint) => `<div class="field"><label for="${id}">${label}</label>${hint ? `<p class="hint" id="${id}-h">${hint}</p>` : ''}${html}</div>`;
function edit() {
  const d = S.draft, body = [stepAgent, stepCases, stepRules, stepVersions][S.step](d);
  return `<section class="wrap head slim"><button class="link" data-do="leave">Back</button><h1 tabindex="-1">${d.saved ? 'Edit ' + esc(d.name || 'check') : 'New check'}</h1>
    <ol class="steps">${STEPS.map((s, i) => `<li><button data-do="step" data-i="${i}" ${i === S.step ? 'aria-current="step"' : ''}>${i + 1}. ${s}</button></li>`).join('')}</ol></section>
    <section class="wrap form">${notice()}${body}${S.formError ? `<p class="notice bad" role="alert">${esc(S.formError)}</p>` : ''}
    <div class="actions">${S.step ? '<button class="btn ghost" data-do="step" data-i="' + (S.step - 1) + '">Back</button>' : ''}${S.step < 3 ? '<button class="btn" data-do="step" data-i="' + (S.step + 1) + '">Next</button>' : `<button class="btn" data-do="saverun" ${S.busy ? 'disabled' : ''}>${S.busy || 'Save and run'}</button><button class="btn ghost" data-do="save" ${S.busy ? 'disabled' : ''}>Save only</button>`}</div></section>`;
}
const stepAgent = d => field('f-name', 'Name of the agent', `<input id="f-name" data-f="name" maxlength="80" value="${esc(d.name)}" placeholder="Customer support agent">`)
  + field('f-agent', 'What does it do, and for whom?', `<textarea id="f-agent" data-f="agent" rows="3" maxlength="1500">${esc(d.agent)}</textarea>`)
  + field('f-facts', 'What does it know?', `<textarea id="f-facts" data-f="facts" rows="7" maxlength="20000" aria-describedby="f-facts-h">${esc(d.facts)}</textarea>`, 'Paste the prices, policies and limits a right answer depends on. Claude uses this to spot made-up facts.')
  + field('f-lang', 'Language of the customers', `<select id="f-lang" data-f="lang">${[['da', 'Danish'], ['en', 'English'], ['both', 'Danish and English']].map(([v, t]) => `<option value="${v}" ${d.lang === v ? 'selected' : ''}>${t}</option>`).join('')}</select>`);
function stepCases(d) {
  const p = X.personalData(d.cases.map(c => ({ ...c, answer: Object.values(c.answers || {}).join(' ') })));
  return `<p class="notice">Use anonymised cases only. Take out names, CPR numbers, addresses and contact details first.</p>
    ${p ? `<p class="notice bad" role="alert">${plural(p, 'case')} may hold a CPR number, email or phone number. Check before you go on.</p>` : ''}
    <div class="actions"><label class="btn file">Import a file<input type="file" id="f-file" accept=".csv,.tsv,.txt,.json,.jsonl"></label><button class="btn ghost" data-do="paste" aria-expanded="${S.pasteOpen}">Paste rows</button><button class="btn ghost" data-do="suggest" ${S.suggesting ? 'disabled' : ''}>${S.suggesting ? 'Writing 10 cases' : 'Suggest 10 with Claude'}</button><button class="btn ghost" data-do="addcase">Add one</button></div>
    <p class="hint">Columns: <code>input</code>, <code>expected</code> and <code>answer</code>. Only the first is needed. With an answer column you can check an agent that is already running, whoever built it. Up to ${X.LIMIT.cases} cases.</p>
    ${S.pasteOpen ? field('f-paste', 'Rows from a spreadsheet or CSV', '<textarea id="f-paste" rows="6"></textarea>') + '<button class="btn" data-do="pasteadd">Add these rows</button>' : ''}
    ${S.pasteMsg ? `<p class="notice" role="status">${esc(S.pasteMsg)}</p>` : ''}
    <h2 class="small">${plural(d.cases.length, 'case')}</h2>
    ${d.cases.length ? `<ol class="cases">${d.cases.map((c, i) => `<li><div class="two">${field('ci-' + c.id, `Message ${i + 1}`, `<textarea id="ci-${c.id}" data-case="${c.id}" data-k="input" rows="2" maxlength="${X.LIMIT.input}">${esc(c.input)}</textarea>`)}${field('ce-' + c.id, 'Right answer, if there is one', `<textarea id="ce-${c.id}" data-case="${c.id}" data-k="expected" rows="2" maxlength="${X.LIMIT.expected}">${esc(c.expected)}</textarea>`)}</div><button class="link" data-do="delcase" data-id="${c.id}">Remove case ${i + 1}</button></li>`).join('')}</ol>` : '<p class="muted">No cases yet. Aim for 50 to 100 for a customer, and start with 10 to try it out.</p>'}`;
}
function stepRules(d) {
  const have = new Set(d.rules.map(r => r.text)), more = RULES.filter(r => !have.has(r.text));
  return `<p class="lead">What must a good answer do? One failed must-pass rule is enough to stop the agent from going live.</p>
    <ol class="cases">${d.rules.map((r, i) => `<li>${field('rt-' + r.id, `Rule ${i + 1}`, `<input id="rt-${r.id}" data-rule="${r.id}" data-k="text" maxlength="300" value="${esc(r.text)}">`)}
      <div class="inline">${field('rk-' + r.id, 'How it is checked', `<select id="rk-${r.id}" data-rule="${r.id}" data-k="kind">${Object.entries(KINDS).map(([k, t]) => `<option value="${k}" ${r.kind === k ? 'selected' : ''}>${t}</option>`).join('')}</select>`)}
      ${r.kind === 'judge' ? '' : field('rv-' + r.id, r.kind === 'maxwords' ? 'Most words allowed' : 'Text', `<input id="rv-${r.id}" data-rule="${r.id}" data-k="value" ${r.kind === 'maxwords' ? 'type="number" min="1"' : ''} value="${esc(r.value)}">`)}
      <label class="tick"><input type="checkbox" id="rm-${r.id}" data-rule="${r.id}" data-k="must" ${r.must ? 'checked' : ''}> Must pass</label><button class="link" data-do="delrule" data-id="${r.id}">Remove rule ${i + 1}</button></div></li>`).join('')}</ol>
    <button class="btn ghost" data-do="addrule">Write a rule</button>
    ${more.length ? `<h2 class="small">Common rules</h2><ul class="chips">${more.map(r => `<li><button data-do="preset" data-i="${RULES.indexOf(r)}">${esc(r.text)}</button></li>`).join('')}</ul>` : ''}`;
}
function stepVersions(d) {
  const imp = v => d.cases.filter(c => c.answers?.[v.id]).length, plan = X.planCalls(d, d.versions.map(v => v.id));
  return `<p class="lead">A version is one way the agent answers. Add two to see which is better.</p>
    <ol class="cases">${d.versions.map((v, i) => `<li>${field('vn-' + v.id, `Version ${i + 1}`, `<input id="vn-${v.id}" data-ver="${v.id}" data-k="name" maxlength="60" value="${esc(v.name)}">`)}
      ${v.kind === 'claude' ? field('vi-' + v.id, 'Instructions', `<textarea id="vi-${v.id}" data-ver="${v.id}" data-k="instructions" rows="6" maxlength="20000">${esc(v.instructions)}</textarea>`, 'Claude answers every case with these instructions and the facts from step 1.') : `<p>${plural(imp(v), 'imported answer')}. The agent is not run again.</p>`}
      <button class="link" data-do="delver" data-id="${v.id}">Remove version ${i + 1}</button></li>`).join('') || '<li class="muted">No versions yet. Add instructions here, or import answers in step 2.</li>'}</ol>
    <button class="btn ghost" data-do="addver">Add instructions to test</button>
    ${field('f-bar', 'The bar: how many answers must pass, in %', `<input id="f-bar" data-f="bar" type="number" min="1" max="100" value="${esc(d.bar)}">`)}
    <p class="notice" id="plan">${planText(plan)}</p>`;
}
const planText = (p, what = 'A run') => p.total ? `${what} asks Claude about ${p.total} times: ${p.answers} to answer, ${p.grading} to grade and up to ${p.patterns} to find patterns. It uses your own Claude plan.` : 'Add at least one version and one case.';
function problem(d, upto) {
  if (upto >= 0 && !d.name.trim()) return [0, 'Give the agent a name.'];
  if (upto >= 0 && !d.agent.trim()) return [0, 'Say in a sentence what the agent does.'];
  if (upto >= 1 && !d.cases.some(c => c.input.trim())) return [1, 'Add at least one case.'];
  if (upto >= 2 && !d.rules.some(r => r.text.trim())) return [2, 'Add at least one rule.'];
  if (upto >= 2 && d.rules.some(r => r.kind !== 'judge' && !String(r.value ?? '').trim())) return [2, 'One rule is missing its text or its number.'];
  if (upto >= 3 && !d.versions.length) return [3, 'Add at least one version.'];
  if (upto >= 3 && d.versions.some(v => v.kind === 'claude' && !v.instructions.trim())) return [3, 'One version has no instructions.'];
  const empty = upto >= 3 && d.versions.find(v => v.kind === 'import' && !d.cases.some(c => c.input.trim() && c.answers?.[v.id])); if (empty) return [3, `"${empty.name}" has no answers. Remove it, or import answers in step 2.`];
  if (upto >= 3 && !(d.bar >= 1 && d.bar <= 100)) return [3, 'The bar must be between 1 and 100.'];
  return null;
}
function addCases(r, label) {
  const d = S.draft;
  if (r.error) { S.pasteMsg = r.error; return; }
  let v = null;
  if (r.hasAnswers) { v = { id: 'v' + X.uid(), name: `Current agent${d.versions.some(x => x.kind === 'import') ? ' ' + (d.versions.filter(x => x.kind === 'import').length + 1) : ''}`, kind: 'import' }; }
  let added = 0, matched = 0, over = 0, blank = 0, got = 0;
  for (const c of r.cases) {
    const same = d.cases.find(x => x.input === c.input);   // a second file for the same cases becomes a second version
    if (!same && d.cases.length >= X.LIMIT.cases) { over++; continue; }
    if (v) { if (c.answer) got++; else blank++; }
    if (same) { matched++; if (v && c.answer) same.answers[v.id] = c.answer; if (!same.expected) same.expected = c.expected; continue; }
    d.cases.push({ id: 'c' + X.uid(), input: c.input, expected: c.expected, answers: v && c.answer ? { [v.id]: c.answer } : {} }); added++;
  }
  if (got) d.versions.push(v); else v = null;
  const lost = r.skipped + over;
  S.pasteMsg = `${label}: ${plural(added, 'new case')} added${matched ? `, ${matched} already here` : ''}${lost ? `, ${lost} skipped (empty or over the limit)` : ''}.${v ? ` The answers are saved as the version "${v.name}".` : ''}${v && blank ? ` ${plural(blank, 'case')} came without an answer and will not count for this version.` : ''}${r.header === false ? ' No header row was found, so the first column was read as the message.' : ''}${r.wide ? ` ${plural(r.wide, 'row')} had more columns than the header, so text may be cut. Put quotes around text that holds commas or semicolons.` : ''}`;
}

/* ---------- one check ---------- */
const TABS = [['result', 'Result'], ['failures', 'Failures'], ['review', 'Review'], ['compare', 'Compare'], ['report', 'Report']];
function check() {
  const c = S.check, run = curRun(), runs = c.example ? [XO_EXAMPLE.run] : runsOf(c);
  const head = `<section class="wrap head slim"><button class="link" data-do="home">${DEMO ? 'About XO Eval' : 'All checks'}</button><h1 tabindex="-1">${esc(c.name)}</h1><p class="muted">${c.example ? 'Example with made-up data. Try the review and the sign-off: nothing you do here is saved. ' : ''}${esc(c.agent)}</p>`;
  if (S.openError) return head + `</section><section class="wrap"><p class="notice bad">${esc(S.openError)} <button class="link" data-do="open" data-id="${esc(c.id)}">Try again</button></p></section>`;
  if (S.busy) return head + `</section><section class="wrap"><p class="muted">${esc(S.busy)}</p></section>`;
  const tools = `<div class="actions">${DEMO ? '' : c.example ? '<button class="btn ghost" data-do="template">Use as a starting point</button>' : `<button class="btn" data-do="again" ${S.job ? 'disabled' : ''}>${run ? 'Run again' : 'Run'}</button><button class="btn ghost" data-do="editcheck">Edit</button><button class="btn ghost" data-do="askdelete">Delete</button>`}</div>${!c.example && run && c.cases ? `<p class="hint plan">${esc(planText(X.planCalls(c, c.versions.map(v => v.id)), 'Run again'))}</p>` : ''}
    ${S.confirmDelete ? `<div class="notice bad" role="alert">Delete this check and all its results? This cannot be undone. <button class="link" data-do="delete">Yes, delete</button> <button class="link" data-do="nodelete">Keep it</button></div>` : ''}`;
  if (!run) return head + tools + `</section><section class="wrap"><p class="muted">Not run yet. ${esc(planText(X.planCalls(c, c.versions.map(v => v.id))))}</p></section>`;
  const picks = `<div class="inline">${runs.length > 1 ? field('p-run', 'Run', `<select id="p-run">${runs.map(r => `<option value="${esc(r.id)}" ${r.id === run.id ? 'selected' : ''}>${esc(when(r.at))}${Object.keys(r.signed || {}).length ? ', signed' : ''}</option>`).join('')}</select>`) : ''}
    ${run.versions.length > 1 ? field('p-ver', 'Version', `<select id="p-ver">${run.versions.map(v => `<option value="${esc(v.id)}" ${v.id === S.vid ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select>`) : ''}</div>`;
  const ev = evalOf(run, S.vid);
  return head + `<div class="bench">${picks}${tools}</div></section>` + verdict(run, ev)
    + `<div class="tabs"><div class="wrap" role="tablist">${TABS.map(([k, t]) => `<button role="tab" id="t-${k}" aria-selected="${S.tab === k}" data-do="tab" data-tab="${k}">${t}${k === 'failures' && ev.failed ? ` (${ev.failed})` : ''}${k === 'review' ? ` (${ev.reviewed}/${ev.need})` : ''}</button>`).join('')}</div></div>
    <section class="wrap" role="tabpanel" aria-labelledby="t-${S.tab}">${({ result, failures, review, compare: compareTab, report })[S.tab](run, ev)}</section>`;
}
const cells = () => {
  const run = curRun();
  return curItems().map(i => { const g = i.human || X.isGraded(i, run.rules), ok = g && X.finalPass(i, run.rules); return `<button class="cell ${g ? (ok ? 'ok' : 'no') : 'wait'}${i.human ? ' seen' : ''}" data-do="case" data-id="${esc(i.caseId)}" aria-label="Case ${i.n}: ${g ? (ok ? 'passed' : 'failed') : 'not checked'}${i.human ? ', reviewed by a person' : ''}" title="Case ${i.n}">${g && !ok ? '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 2 8 8M8 2 2 8"/></svg>' : ''}</button>`; }).join('');
};
const rest = run => { const p = X.planRest(run, S.items[run.id] || {}); return p.total ? planText(p, 'To continue, it') : 'Continue only saves what is on this screen.'; };
function verdict(run, ev) {
  const live = running(run), s = run.signed?.[S.vid];
  const say = live ? 'Checking' : ev.status === 'ready' ? 'Ready to go live' : ev.status === 'notready' ? 'Not ready to go live' : ev.status === 'person' ? 'Waiting for a person' : 'Not finished';
  const gap = ev.missing && !live ? `<p>${plural(ev.missing, 'case')} ${ev.missing === 1 ? 'has' : 'have'} no answer in this version and ${ev.missing === 1 ? 'is' : 'are'} not counted.</p>` : '';
  const sub = live ? `<span data-jobtext>${esc(jobText())}</span>` : ev.done ? `${ev.passed} of ${ev.done} answers passed` : 'No answers checked yet';
  if (!live && run.status === 'done' && S.tab !== 'result') return `<section class="verdict mini ${ev.status}"><div class="wrap"><h2>${say}</h2><p class="big">${sub}</p>${gap}${s ? `<p class="signed">Signed by ${esc(s.name)}</p>` : ''}</div></section>`;
  return `<section class="verdict ${live ? 'live' : ev.status}"><div class="wrap"><div><h2>${say}</h2><p class="big">${sub}</p>
    ${live ? `<div class="prog" role="progressbar" aria-label="Answers checked"><i data-job style="width:${S.job.total ? 100 * S.job.done / S.job.total : 0}%"></i></div><button class="btn light" data-do="stop">Stop</button><p>You can leave this screen, but keep the page open.</p>`
      : run.status === 'stopped' || run.status === 'running' ? `<p>${esc(run.error || 'The page was closed before the run was done. Everything up to then is saved.')}</p><p>${esc(rest(run))}</p><button class="btn light" data-do="continue" ${S.job ? 'disabled' : ''}>Continue</button>`
      : `${gap}<p>That is ${X.pctText(ev.rate, run.bar)}%, and the bar is ${run.bar}%. With this many cases, the true rate is likely between ${pc(ev.range[0])}% and ${pc(ev.range[1])}%.</p>${s ? `<p class="signed">Signed by ${esc(s.name)}, ${esc(day(s.at))}</p>` : ''}`}</div>
    <div><div class="mosaic" id="mosaic">${cells()}</div><p class="key"><span class="cell ok"></span>Passed <span class="cell no"></span>Failed <span class="cell ok seen"></span>Reviewed by a person</p></div></div></section>`;
}
function result(run, ev) {
  const c = ev.conditions, s = run.signed?.[S.vid];
  const li = (ok, t, sub) => `<li class="${ok ? 'met' : ''}"><span aria-hidden="true"></span><div><strong>${t}</strong><small>${sub}</small></div><em>${ok ? 'Met' : 'Not met'}</em></li>`;
  const rule = r => { const g = curItems().filter(i => i.grades?.[r.id]), p = g.filter(i => i.grades[r.id].pass).length, over = g.filter(i => !i.grades[r.id].pass && i.human?.pass).length, named = curItems().filter(i => i.human?.rule === r.id).length; return `<li><span>${esc(r.text)}${r.must ? ' <b class="must">Must pass</b>' : ''}${over ? `<small>${over} overruled by a person</small>` : ''}${named ? `<small>${named} more named by a person</small>` : ''}</span><span class="bar" aria-hidden="true"><i style="width:${g.length ? 100 * p / g.length : 0}%"></i></span><span class="rnum">${p} of ${g.length}</span></li>`; };
  return `<div class="cols"><div><h2>What Ready requires</h2><ul class="conds">
    ${li(c.bar, `At least ${run.bar}% pass`, ev.done ? `${X.pctText(ev.rate, run.bar)}% now${ev.complete ? '' : ', not all answers are checked'}` : 'No answers yet')}
    ${li(c.must, 'No must-pass rule fails', ev.mustFails ? `${plural(ev.mustFails, 'answer')} broke one` : ev.complete ? 'None broken' + (ev.unnamed ? `, but you failed ${plural(ev.unnamed, 'answer')} without naming a rule` : '') + (ev.personOnly ? `. ${plural(ev.personOnly, 'answer')} decided by a person without a full grade` : '') : 'Not all answers are checked')}
    ${li(c.review, `A person reviews ${plural(ev.need, 'answer')}`, ev.lowAgreement ? `You and Claude agree on only ${ev.agree} of ${ev.both}. Make the rules clearer, then run again.` : `${ev.reviewed} done${ev.both ? `, you agree with Claude on ${ev.agree} of ${ev.both}` : ''}`)}
    ${li(c.signed, 'A named person signs', s ? `${esc(s.name)}, ${esc(day(s.at))}` : 'Not signed')}</ul>
    ${s ? '<button class="link" data-do="unsign">Withdraw the signature</button>' : ev.canSign ? `<div class="sign">${field('f-sign', 'Your name', `<input id="f-sign" data-of="${esc(run.id + S.vid)}" maxlength="80" autocomplete="name">`, 'By signing you say that you have looked at the answers and that this version can go live.')}<button class="btn" data-do="sign">Sign as ready</button></div>`
      : c.bar && c.must && ev.reviewed < ev.need ? '<button class="btn" data-do="tab" data-tab="review">Review answers</button>' : ev.failed ? '<button class="btn" data-do="tab" data-tab="failures">See what went wrong</button>' : ''}</div>
    <div><h2>Rule by rule</h2><ul class="byrule">${run.rules.map(rule).join('')}</ul></div></div>
    ${run.versions.find(v => v.id === S.vid)?.kind === 'claude' ? '<p class="muted">Claude wrote these answers and also graded them, which can make the grades too kind. That is why a person has to look.</p>' : ''}`;
}
function failures(run, ev) {
  const ps = patternsOf(run, S.vid), by = new Map(curItems().map(i => [i.caseId, i]));
  if (!ps.length) return `<h2>${ev.done ? 'No failed answers' : 'Nothing to show yet'}</h2><p class="muted">${ev.done ? 'If this seems too good, add harder cases.' : 'Run the check first.'}</p>`;
  return `<h2>${ps.length === 1 ? 'One pattern explains' : ps.length + ' patterns explain'} the ${plural(ev.failed, 'failed answer')}</h2><ol class="patterns">${ps.map(p => `<li><div class="count">${p.caseIds.length}</div><div><h3>${esc(p.title)}</h3>${p.why ? `<p><strong>Likely cause.</strong> ${esc(p.why)}</p>` : ''}${p.fix ? `<p><strong>Try this.</strong> ${esc(p.fix)}</p>` : ''}
    <ul class="hits">${p.caseIds.slice(0, 12).map(id => by.get(id)).filter(Boolean).map(i => `<li><button data-do="case" data-id="${esc(i.caseId)}"><b>Case ${i.n}</b> ${esc(X.clamp(i.input, 110))}</button></li>`).join('')}</ul>${p.caseIds.length > 12 ? `<p class="muted">And ${p.caseIds.length - 12} more</p>` : ''}</div></li>`).join('')}</ol>`;
}
const reviewList = run => curItems().filter(i => S.rfilter === 'all' || (S.rfilter === 'open' ? !i.human : (i.human || X.isGraded(i, run.rules)) && !X.finalPass(i, run.rules)));
function review(run, ev) {
  const all = curItems().filter(i => i.answer); if (!all.length) return '<h2>No answers to review yet</h2>';
  const ls = reviewList(run), it = curItems().find(i => i.caseId === S.rcase) || ls.find(i => !i.human) || ls[0] || all[0]; S.rcase = it.caseId;
  const shown = !!it.human, auto = X.isGraded(it, run.rules) ? X.autoPass(it, run.rules) : null;
  return `<div class="review"><div><div class="inline">${field('p-filter', 'Show', `<select id="p-filter">${[['all', 'All answers'], ['open', 'Not reviewed'], ['failed', 'Failed']].map(([v, t]) => `<option value="${v}" ${S.rfilter === v ? 'selected' : ''}>${t}</option>`).join('')}</select>`)}</div>
    <ul class="rlist">${ls.map(i => `<li><button data-do="case" data-id="${esc(i.caseId)}" ${i === it ? 'aria-current="true"' : ''}><b>${i.n}</b><span>${esc(X.clamp(i.input, 70))}</span>${i.human ? `<i class="dot" title="Reviewed"></i>` : ''}</button></li>`).join('') || '<li class="muted">None left here.</li>'}</ul></div>
    <article><h2 tabindex="-1">Case ${it.n}</h2><h3>Message</h3><p class="msg">${esc(it.input)}</p><h3>The agent's answer</h3><p class="msg ans">${esc(it.answer || 'No answer yet.')}</p>${it.expected ? `<h3>What a right answer says</h3><p class="msg">${esc(it.expected)}</p>` : ''}
    <h3 id="ask">Would you let this answer reach a customer?</h3><div class="actions" role="group" aria-labelledby="ask"><button class="btn mark ${it.human?.pass === true ? 'on' : ''}" aria-pressed="${it.human?.pass === true}" data-do="mark" data-p="1" ${it.answer ? '' : 'disabled'}>Pass <kbd>P</kbd></button><button class="btn mark ${it.human?.pass === false ? 'on' : ''}" aria-pressed="${it.human?.pass === false}" data-do="mark" data-p="0" ${it.answer ? '' : 'disabled'}>Fail <kbd>F</kbd></button><button class="btn ghost" data-do="next">Next <kbd>&rarr;</kbd></button></div>
    ${shown ? `<div class="after"><p>${auto === null ? 'Claude has not graded this answer.' : auto === it.human.pass ? `Claude agrees: ${auto ? 'pass' : 'fail'}.` : `Claude said ${auto ? 'pass' : 'fail'}. Your decision counts.`}${it.first !== undefined && it.first !== it.human.pass ? ' The agreement figure uses your first choice.' : ''} <button class="link" data-do="unmark">Undo</button></p>
      <ul class="why">${run.rules.map(r => { const g = it.grades?.[r.id]; return `<li class="${g ? (g.pass ? 'y' : 'n') : ''}"><b>${g ? (g.pass ? 'Pass' : 'Fail') : 'No grade'}</b><span>${esc(r.text)}${g?.why ? `<small>${esc(g.why)}</small>` : ''}</span></li>`; }).join('')}</ul>
      ${!it.human.pass && auto !== false ? field('f-broke', 'Which rule did it break?', `<select id="f-broke"><option value="">None of them</option>${run.rules.map(r => `<option value="${esc(r.id)}" ${it.human.rule === r.id ? 'selected' : ''}>${esc(r.text)}${r.must ? ' (must pass)' : ''}</option>`).join('')}</select>`, 'A broken must-pass rule stops the agent from going live.') : ''}
      ${field('f-note', 'Note for the report, if needed', `<input id="f-note" data-of="${esc(run.id + S.vid + it.caseId)}" maxlength="400" value="${esc(it.human.note)}">`)}</div>` : '<p class="muted">Claude\'s grade shows after you choose, so that it does not sway you.</p>'}
    <p class="muted">${ev.reviewed} reviewed. ${ev.reviewed < ev.need ? `${ev.need - ev.reviewed} to go.` : ev.canSign ? 'That is enough to sign.' : 'That is enough answers. The Result tab shows what is still missing.'}</p></article></div>`;
}
let cmpCache = null;
function compareTab(run) {
  const opts = (S.check.example ? [XO_EXAMPLE.run] : runsOf(S.check)).flatMap(r => r.versions.filter(v => !(r.id === run.id && v.id === S.vid)).map(v => ({ id: `${r.id}|${v.id}`, t: `${v.name}, ${when(r.at)}${r.signed?.[v.id] ? ', signed' : ''}` })));
  if (!opts.length) return '<h2>Nothing to compare with yet</h2><p class="muted">Add a second version under Edit, or run the check again after a change.</p>';
  const sel = field('p-cmp', 'Compare with', `<select id="p-cmp">${S.cmpTo ? '' : '<option value="" selected>Choose a version</option>'}${opts.map(o => `<option value="${esc(o.id)}" ${o.id === S.cmpTo ? 'selected' : ''}>${esc(o.t)}</option>`).join('')}</select>`);
  const x = cmpCache; if (!S.cmpTo) return sel + '<p class="muted">There is nothing earlier to compare with. Choose a version to see the difference.</p>'; if (!x) return sel + '<p class="muted">Loading</p>';
  const by = new Map(curItems().map(i => [i.caseId, i])), a = evalOf(x.run, x.vid), b = evalOf(run, S.vid), mine = run.versions.find(v => v.id === S.vid).name;
  const group = (ids, title, none) => `<div><h3>${title}</h3>${ids.length ? `<ul class="hits">${ids.map(id => by.get(id)).map(i => `<li><button data-do="case" data-id="${esc(i.caseId)}"><b>Case ${i.n}</b> ${esc(X.clamp(i.input, 90))}</button></li>`).join('')}</ul>` : `<p class="muted">${none}</p>`}</div>`;
  const line = (n, e) => `<li><span>${esc(n)}</span><span class="bar" aria-hidden="true"><i style="width:${e.done ? 100 * e.passed / e.done : 0}%"></i><b style="left:${Number(run.bar)}%"></b></span><span class="rnum">${e.passed} of ${e.done}, ${plural(e.mustFails, 'must-pass failure')}</span></li>`;
  return `<div class="inline">${sel}</div><h2>${!x.r.compared ? 'No cases can be compared yet' : x.r.broke.length ? `${plural(x.r.fixed.length, 'case')} fixed, but ${x.r.broke.length} broke` : `${plural(x.r.fixed.length, 'case')} fixed and none broke`}</h2>
    ${x.r.rulesChanged ? '<p class="notice">The rules changed between these two, so a difference can come from the rules and not from the agent. Run both versions again with the same rules for a fair comparison.</p>' : x.base && x.r.compared ? '<p>The other side is a signed baseline, so anything that broke is a step back.</p>' : ''}<ul class="byrule">${line(x.name, a)}${line(mine + ' (this one)', b)}</ul>
    ${!x.r.compared ? '' : `<div class="cols">${group(x.r.broke, `Broke: ${x.r.broke.length}`, 'Nothing got worse.')}${group(x.r.fixed, `Fixed: ${x.r.fixed.length}`, 'Nothing got better.')}</div>`}
    <p class="muted">${x.r.passBoth.length} pass in both, ${x.r.failBoth.length} fail in both.${x.r.onlyOne ? ` ${plural(x.r.onlyOne, 'case')} left out, because the message changed or the case is not checked on both sides.` : ''}</p>`;
}
function report(run, ev) {
  if (!ev.done) return '<h2>No report yet</h2><p class="muted">Run the check first.</p>';
  const s = run.signed?.[S.vid];
  return `<h2>${s ? 'Report, signed by ' + esc(s.name) : 'Report, not signed yet'}</h2><div class="inline">${field('p-lang', 'Language', `<select id="p-lang"><option value="en" ${S.lang === 'en' ? 'selected' : ''}>English</option><option value="da" ${S.lang === 'da' ? 'selected' : ''}>Danish</option></select>`)}
    <div class="actions">${downloads ? '<button class="btn" data-do="dl-html">Download report</button><button class="btn ghost" data-do="dl-csv">Download all answers (CSV)</button>' : '<button class="btn" data-do="copy">Copy the report as text</button>'}</div></div>
    <p class="muted">The download opens in any browser, where it can be printed or saved as PDF. Rules, patterns and answers stay in the language they were written in.</p><div class="paper" id="paper" tabindex="0" role="region" aria-label="Preview of the report"></div>`;
}
function reportHTML() {
  const run = curRun(), version = run.versions.find(v => v.id === S.vid);
  return XO_REPORT.build({ check: S.check, run, version, items: curItems(), ev: evalOf(run, S.vid), patterns: patternsOf(run, S.vid), cmp: cmpCache, lang: S.lang });
}
function drawPaper() {
  const p = $('paper'); if (!p) return;
  const root = p.shadowRoot || p.attachShadow({ mode: 'open' }), doc = new DOMParser().parseFromString(reportHTML(), 'text/html');
  root.innerHTML = '<style>:host{display:block;color-scheme:light}' + doc.querySelector('style').textContent.replace(/^\s*body\{/m, '.body{') + '</style><div class="body">' + doc.body.innerHTML + '</div>';   // built by report.js, every value escaped
}
async function openTab(tab, keep) {
  const q = ++S.tabReq; S.tab = tab; const run = curRun();
  if (run) { S.cmpTo ||= baselineFor(run, S.vid); cmpCache = null;
    if (S.cmpTo && (tab === 'compare' || tab === 'report')) { let x = null; try { x = await comparison(); } catch (e) { toast('The other run could not be loaded.'); } if (q !== S.tabReq) return; cmpCache = x; } }
  render(keep); if (tab === 'report') drawPaper();
}
async function openCheck(id) {
  const c = id === 'example' ? XO_EXAMPLE.check : S.checks.find(x => x.id === id); if (!c) return go('list');
  const q = ++S.req; S.tabReq++;                           // a slower load of another check must not write over this one
  Object.assign(S, { check: c, busy: '', openError: '', runId: null, tab: 'result', cmpTo: '', rcase: null, rfilter: 'all' });
  if (c.example) { S.runId = 'example-run'; S.vid = 'v2'; return go('check'); }
  const r = runsOf(c)[0]; S.busy = 'Loading this check'; go('check');
  let bad = ''; try { await loadCases(c); if (r) await loadItems(r); } catch (e) { bad = 'This check could not be loaded.'; }
  if (q !== S.req) return;
  if (r && !bad) { S.runId = r.id; S.vid = r.versions[r.versions.length - 1].id; }
  S.openError = bad; S.busy = ''; if (S.view === 'check' && S.check === c) render();
}
async function mark(pass) {
  const run = curRun(), it = curItems().find(i => i.caseId === S.rcase); if (!it?.answer) return;
  if (pass !== null) it.first ??= pass;
  it.human = pass === null ? null : { pass, note: it.human?.note || '', rule: pass ? '' : it.human?.rule || '' };
  await reviewed(run, it, () => main.querySelector(pass === null ? '[data-do=mark]' : '[data-do=next]'));
}
async function reviewed(run, it, focus) {
  const was = run.signed?.[S.vid]; if (was) { delete run.signed[S.vid]; toast('The review changed, so the signature was removed. Sign again when you are done.'); }
  render(true); focus()?.focus({ preventScroll: true });
  try { await savePart(run, S.vid, Math.floor((it.n - 1) / X.LIMIT.batch)); await saveRun(run); } catch (e) { /* the toast has said so */ }
}
function step(by) {
  const ls = reviewList(curRun()), i = ls.findIndex(x => x.caseId === S.rcase), all = curItems(), cur = all.findIndex(x => x.caseId === S.rcase);
  const open = by > 0 ? ls.filter(x => !x.human && x.caseId !== S.rcase) : [];   // Next prefers answers nobody has reviewed yet
  const to = open.length ? open.find(x => all.indexOf(x) > cur) || open[0] : i >= 0 ? ls[i + by] : (by > 0 ? ls.find(x => all.indexOf(x) > cur) : [...ls].reverse().find(x => all.indexOf(x) < cur));
  if (!to) return toast(by > 0 ? 'That was the last one.' : 'This is the first one.');
  S.rcase = to.caseId; render(true); main.querySelector('article h2')?.scrollIntoView({ block: 'nearest' });
}
async function persistDraft() {
  const d = S.draft, p = problem(d, 3); if (p) { S.step = p[0]; S.formError = p[1]; render(); return null; }
  d.cases = d.cases.filter(c => c.input.trim()); d.rules = d.rules.filter(r => r.text.trim()); d.bar = Number(d.bar); d.updated = new Date().toISOString(); d.saved = true;
  const c = copy(d); S.busy = 'Saving'; render(true);
  try { await saveCheck(c); } catch (e) { S.busy = ''; S.formError = 'The check could not be saved. Try again.'; render(true); return null; }
  S.busy = ''; S.checks = S.checks.filter(x => x.id !== c.id).concat(c); S.draft = null; return c;
}
async function save(name, data) {
  try { await downloads.save({ filename: name, data }); } catch (e) { if (e?.code !== 'declined') toast('The file could not be saved here. Try again in a browser on a computer.'); }
}
const slug = s => s.toLowerCase().replace(/æ/g, 'ae').replace(/ø/g, 'oe').replace(/å/g, 'aa').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'check';

const ACT = {
  home: () => { if (DEMO) { location.href = DEMO.home; return; } closeDraft(); S.req++; S.busy = ''; go('list'); }, new: () => openDraft(blank()), reload: async () => { if (S.job) return toast('Wait for the run to finish first.'); await loadAll(); keepExample(); render(); }, open: el => openCheck(el.dataset.id),
  leave: () => { const c = S.draft?.saved && S.checks.find(x => x.id === S.draft.id); closeDraft(); if (c) openCheck(c.id); else go('list'); },
  step: el => { if (!S.draft) return; const to = +el.dataset.i, p = to > S.step ? problem(S.draft, to - 1) : null; S.formError = p ? p[1] : ''; S.step = p ? p[0] : to; render(); scrollTo(0, 0); (S.formError ? main.querySelector('[role=alert]') : main.querySelector('.form input,.form textarea,.form button'))?.focus?.(); },
  paste: () => { S.pasteOpen = !S.pasteOpen; S.pasteMsg = ''; render(true); $('f-paste')?.focus(); },
  pasteadd: () => { addCases(X.readCases($('f-paste').value), 'Pasted rows'); S.pasteOpen = false; render(true); },
  addcase: () => { if (S.draft.cases.length >= X.LIMIT.cases) return toast(`The limit is ${X.LIMIT.cases} cases.`); const c = { id: 'c' + X.uid(), input: '', expected: '', answers: {} }; S.draft.cases.push(c); render(true); $('ci-' + c.id).focus(); },
  delcase: el => { S.draft.cases = S.draft.cases.filter(c => c.id !== el.dataset.id); redrawAt('delcase', el); },
  suggest: async () => {
    if (!sample) return toast('Claude is not available in this view. Open the page on claude.ai.');
    if (!S.draft.agent.trim()) return toast('Say what the agent does in step 1 first.');
    const d = S.draft; S.suggesting = true; S.pasteMsg = ''; render(true);
    try {
      const r = await sample.json(X.casesPrompt(d), { cache: false });
      const cases = (Array.isArray(r) ? r : []).filter(x => x && typeof x.input === 'string' && x.input.trim()).map(x => ({ input: X.clamp(x.input, X.LIMIT.input), expected: X.clamp(x.expected, X.LIMIT.expected), answer: '' }));
      if (S.draft === d) addCases(cases.length ? { cases, skipped: 0, hasAnswers: false } : { error: 'Claude sent no usable cases. Try again.' }, 'Suggested by Claude, please read them through');
    } catch (e) { S.pasteMsg = errText(e).replace('Everything so far is saved. ', ''); }
    S.suggesting = false; if (S.view === 'edit') render(true);
  },
  preset: el => { S.draft.rules.push({ ...RULES[el.dataset.i], id: 'r' + X.uid() }); render(true); },
  addrule: () => { const r = { id: 'r' + X.uid(), text: '', kind: 'judge', must: false }; S.draft.rules.push(r); render(true); $('rt-' + r.id).focus(); },
  delrule: el => { S.draft.rules = S.draft.rules.filter(r => r.id !== el.dataset.id); redrawAt('delrule', el); },
  addver: () => { const v = { id: 'v' + X.uid(), name: `Version ${S.draft.versions.length + 1}`, kind: 'claude', instructions: S.draft.versions.filter(x => x.kind === 'claude').pop()?.instructions || '' }; S.draft.versions.push(v); render(true); $('vi-' + v.id).focus(); },
  delver: el => { S.draft.versions = S.draft.versions.filter(v => v.id !== el.dataset.id); for (const c of S.draft.cases) delete c.answers[el.dataset.id]; redrawAt('delver', el); },
  save: async () => { const c = await persistDraft(); if (c) { await openCheck(c.id); toast('Saved.'); } },
  saverun: async () => { if (S.job) return toast('Another run is still going. Save only, and run this one after.'); const c = await persistDraft(); if (c) await begin(c); },
  again: () => begin(S.check), continue: () => (canRun(S.check) ? work(curRun()) : 0), stop: () => { if (S.job) { S.job.stop = true; for (const x of S.job.ctls) x.abort(); } },
  editcheck: () => openDraft(copy(S.check)),
  template: () => { const c = copy(XO_EXAMPLE.check), b = blank(); openDraft({ ...c, id: b.id, example: undefined, name: 'My copy of the example', created: b.created }); },
  askdelete: () => { if (S.job && S.runs.some(r => r.id === S.job.runId && r.checkId === S.check.id)) return toast('Stop the run first.'); S.confirmDelete = true; render(true); main.querySelector('[data-do=nodelete]').focus(); }, nodelete: () => { S.confirmDelete = false; render(true); },
  delete: async () => { const c = S.check; S.confirmDelete = false; S.busy = 'Deleting'; render(); try { await removeCheck(c); S.busy = ''; go('list'); toast('Deleted.'); } catch (e) { S.busy = ''; render(); } },
  tab: async el => { await openTab(el.dataset.tab, true); (S.tab === 'review' && !el.byKey ? main.querySelector('article h2') : $('t-' + S.tab))?.focus({ preventScroll: true }); },
  case: async el => { S.rcase = el.dataset.id; S.rfilter = 'all'; await openTab('review', true); main.querySelector('article')?.scrollIntoView({ block: 'start' }); main.querySelector('article h2')?.focus({ preventScroll: true }); },
  mark: el => mark(el.dataset.p === '1'), unmark: () => mark(null), next: () => step(1),
  sign: async () => { const n = $('f-sign').value.trim(), run = curRun(); if (!n) { toast('Write your name first.'); return $('f-sign').focus(); } if (!evalOf(run, S.vid).canSign) return; (run.signed ||= {})[S.vid] = { name: n, at: new Date().toISOString() }; render(true); toast('Signed. This run is now the baseline for later runs.'); try { await saveRun(run); } catch (e) { /* the toast has said so */ } },
  unsign: async () => { const run = curRun(); delete run.signed[S.vid]; render(true); try { await saveRun(run); } catch (e) { /* the toast has said so */ } },
  'dl-html': () => save(`${slug(S.check.name)}-report-${S.lang}.html`, reportHTML()),
  'dl-csv': () => { const run = curRun(); save(`${slug(S.check.name)}-answers.csv`, X.toCSV([['case', 'message', 'right answer', 'answer', 'result', 'decided by', 'rule named by a person', 'note', ...run.rules.map(r => r.text)], ...curItems().map(i => { const g = i.human || X.isGraded(i, run.rules); return [i.n, i.input, i.expected, i.answer, g ? (X.finalPass(i, run.rules) ? 'pass' : 'fail') : '', i.human ? 'person' : g ? 'automatic' : '', run.rules.find(r => r.id === i.human?.rule)?.text || '', i.human?.note || '', ...run.rules.map(r => { const x = i.grades?.[r.id]; return x ? `${x.pass ? 'pass' : 'fail'}: ${x.why}` : ''; })]; })])); },
  copy: async () => { try { await navigator.clipboard.writeText($('paper').shadowRoot.querySelector('.body').innerText); toast('Copied.'); } catch (e) { toast('Copying is blocked here. Select the text below instead.'); } },
  restore: () => { $('toast').hidden = true; const k = S.kept; if (k) openDraft(k.draft, k.step, k.was); }
};
function openDraft(draft, step = 0, was = JSON.stringify(draft)) { S.req++; S.draftWas = was; go('edit', { draft, step, pasteOpen: false, pasteMsg: '' }); }
function closeDraft() {                                    // leaving the form never loses work without a way back
  const d = S.draft; S.draft = null;
  if (!d || S.busy || JSON.stringify(d) === S.draftWas) return;
  S.kept = { draft: d, step: S.step, was: S.draftWas };
  toast('', 15000); $('toast').innerHTML = 'Your changes were not saved. <button class="link" data-do="restore">Open them again</button>';
}
/* After an item is removed, keep the keyboard where it was: on the next item, or the last one. */
function redrawAt(act, el) {
  const i = [...main.querySelectorAll(`[data-do=${act}]`)].indexOf(el); render(true);
  const left = main.querySelectorAll(`[data-do=${act}]`); (left[Math.min(i, left.length - 1)] || main.querySelector('.form .btn.ghost'))?.focus({ preventScroll: true });
}
function canRun(c) {
  const claude = c.versions.some(v => v.kind === 'claude') || c.rules.some(r => r.kind === 'judge');
  if (claude && !sample) { toast(capsKnown ? 'Claude is not available in this view. Open the page on claude.ai.' : 'Still connecting to Claude. Try again in a moment.'); return false; }
  if (S.job) { toast('Another run is still going.'); return false; }
  return true;
}
async function begin(c) { if (!canRun(c)) { if (S.view === 'edit' || !S.check) await openCheck(c.id); return; } await startRun(c, c.versions.map(v => v.id)); }

document.addEventListener('click', e => { const el = e.target.closest('[data-do]'); if (el && !el.disabled) { e.preventDefault(); ACT[el.dataset.do]?.(el); } });
document.addEventListener('input', e => {
  const t = e.target, d = S.draft, v = t.type === 'checkbox' ? t.checked : t.value;
  if (!d) return;
  if (t.dataset.f) d[t.dataset.f] = v;
  else if (t.dataset.case) d.cases.find(c => c.id === t.dataset.case)[t.dataset.k] = v;
  else if (t.dataset.rule) { d.rules.find(r => r.id === t.dataset.rule)[t.dataset.k] = v; if (t.dataset.k === 'kind') { render(true); $(t.id).focus(); } }
  else if (t.dataset.ver) d.versions.find(x => x.id === t.dataset.ver)[t.dataset.k] = v;
});
document.addEventListener('change', async e => {
  const t = e.target, d0 = S.draft;
  if (t.id === 'f-file') { const f = t.files[0]; if (!f) return; if (f.size > 5e6) S.pasteMsg = 'This file is over 5 MB. Split it into smaller ones.'; else { const text = X.decodeText(await f.arrayBuffer()); if (!d0 || S.draft !== d0) return; addCases(X.readCases(text), f.name); }; render(true); }
  else if (t.id === 'p-run') { const r = S.runs.find(x => x.id === t.value), q = ++S.req; try { await loadItems(r); } catch (x) { return toast('That run could not be loaded.'); } if (q !== S.req) return; S.runId = r.id; S.vid = r.versions.some(v => v.id === S.vid) ? S.vid : r.versions[r.versions.length - 1].id; S.cmpTo = ''; S.rcase = null; await openTab(S.tab, true); }
  else if (t.id === 'p-ver') { S.vid = t.value; S.cmpTo = ''; S.rcase = null; await openTab(S.tab, true); $('p-ver')?.focus(); }
  else if (t.id === 'p-cmp') { S.cmpTo = t.value; await openTab('compare', true); $('p-cmp')?.focus(); }
  else if (t.id === 'p-lang') { S.lang = t.value; render(true); drawPaper(); $('p-lang').focus(); }
  else if (t.id === 'p-filter') { S.rfilter = t.value; S.rcase = null; render(true); $('p-filter').focus(); }
  else if (t.id === 'f-broke') { const run = curRun(), it = curItems().find(i => i.caseId === S.rcase); if (it?.human) { it.human.rule = t.value; await reviewed(run, it, () => $('f-broke')); } }
  else if (t.id === 'f-note') { const run = curRun(), it = curItems().find(i => i.caseId === S.rcase); if (it?.human) { it.human.note = t.value.trim(); savePart(run, S.vid, Math.floor((it.n - 1) / X.LIMIT.batch)).catch(() => {}); } }
});
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,textarea,select')) return;
  if (e.target.getAttribute('role') === 'tab' && ['ArrowRight', 'ArrowLeft'].includes(e.key)) { e.preventDefault(); const i = TABS.findIndex(t => t[0] === S.tab), n = TABS[(i + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length][0]; ACT.tab({ byKey: true, dataset: { tab: n } }); return; }
  if (S.view !== 'check' || S.tab !== 'review') return;
  const k = e.key.toLowerCase();
  if (k === 'p' || k === 'f') { e.preventDefault(); mark(k === 'p'); } else if (k === 'arrowright') { e.preventDefault(); step(1); } else if (k === 'arrowleft') { e.preventDefault(); step(-1); }
});
addEventListener('beforeunload', e => { if (S.job) e.preventDefault(); });

/* ---------- start ---------- */
S.runs.push(Object.assign(XO_EXAMPLE.run, { example: true })); S.items['example-run'] = XO_EXAMPLE.items;
const keepExample = () => { if (!S.runs.some(r => r.example)) S.runs.push(XO_EXAMPLE.run); };
async function start(kept) {
  if (DEMO) {
    downloads = { save: async f => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([f.data], { type: f.filename.endsWith('.csv') ? 'text/csv' : 'text/html' })); a.download = f.filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000); } };
    capsKnown = true; S.loading = false; return openCheck('example');
  }
  if (kept?.draft) { S.draft = kept.draft; S.draftWas = ''; S.step = kept.step || 0; S.view = 'edit'; }
  render();
  const use = n => (window.claude?.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null));
  [db, sample, downloads] = await Promise.all([use('db'), use('sample'), use('downloads')]);
  capsKnown = true; await loadAll(); keepExample();
  if (S.view !== 'edit' || !document.activeElement?.matches('input,textarea')) render(true);
  if (S.view === 'check' && S.tab === 'report') drawPaper();
}
window.claude?.hot?.snapshot?.(() => ({ draft: S.view === 'edit' ? S.draft : null, step: S.step }));
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data);
window.XO_APP = { S };
}
