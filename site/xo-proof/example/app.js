/* XO Proof: screens, saving and drafting. Pure logic is in core.js, Word, PDF and Excel in files.js, the report in report.js, the made-up example in example.js. */
{
const X = XP, F = XP_FILES, esc = X.esc, $ = id => document.getElementById(id), main = $('main');
const EX = XP_EXAMPLE, EXDOCS = Object.fromEntries(EX.docs.map(d => [d.id, d])), exNew = EX.fresh();
const S = { view: 'list', docs: {}, list: [], bank: {}, qs: { example: exNew.qs }, meta: null, qid: null, tab: 'answers', filter: 'all', typed: {}, d: null, job: null, loading: true, loadError: '', busy: '', openError: '', formError: '', msg: '', doc: null, paste: false, confirm: '', lang: 'en', source: true, req: 0, unsaved: new Set(), kept: null };
const DEMO = window.XO_DEMO;                               // set on startupxo.dk/xo-proof/example/: only the made-up example, nothing saved, no Claude
let db = null, sample = null, downloads = null, capsKnown = false;
const LABEL = { proven: 'Proven', check: 'Check', noproof: 'No proof', waiting: 'Not drafted', approved: 'Approved' };
const STATUS = { start: 'Not started', review: 'In progress', sign: 'Ready to sign', ready: 'Signed' };
const ERR = {
  rate_limited: 'Claude has reached a usage limit for now. Everything so far is saved. Wait a little, then continue.', not_granted: 'This page is not allowed to use Claude. Reload the page and choose Allow when asked.',
  sampling_disabled: 'Claude is not available on this account.', session_expired: 'You have been signed out. Sign in again, then continue.', cancelled: 'Stopped. Everything so far is saved.',
  upstream_error: 'The connection to Claude dropped. Everything so far is saved. Continue when you are ready.', prompt_too_large: 'The documents are too long for Claude to read at once. Choose fewer documents.', invalid_json: 'Claude\'s reply could not be read. Continue to try again.', refused: 'Claude declined to answer some questions. You can write those answers yourself.'
};
const NOSAVE = 'Saving failed, so the last answers are only on this screen. Keep the page open, check your connection and the storage, then continue.';
const errText = e => (e?.unsaved ? NOSAVE : e?.user || ERR[e?.code] || 'Something went wrong. Try again.');
const day = s => new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, copy = o => JSON.parse(JSON.stringify(o));
const pages = n => (n < 3200 ? 'under 1 page' : `about ${plural(Math.round(n / 3000), 'page')}`);
let toastTimer;
function toast(m, ms = 6000) { $('toast').textContent = m; $('toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('toast').hidden = true; }, ms); }

/* ---------- saving: docs/{id}, qs/{id}, qs/{id}/parts/{k}, files/{id}/parts/{k}, bank/{key} ---------- */
const PART = 12, CHUNK = 180000;
let chain = Promise.resolve();
function write(fn) {                                       // one write at a time, in order
  if (!db) return Promise.resolve();
  const p = chain.then(async () => {
    for (let n = 0; ; n++) {
      try { return await fn(); } catch (e) { if (n >= 3 || !['unavailable', 'resource_exhausted', 'rate_limited'].includes(e?.code)) throw e; await new Promise(r => setTimeout(r, (600 + Math.random() * 600) * 2 ** n)); }
    }
  });
  chain = p.catch(() => {});
  return p.catch(e => { toast(e?.code === 'quota_exceeded' ? 'Saving failed: the storage is full. Delete an old questionnaire to make room.' : 'Saving failed. Your last change is only on this screen.'); throw { code: e?.code, unsaved: true }; });
}
const quiet = p => p.catch(() => {});                      // the toast has said so
async function loadAll() {
  S.loading = true; S.loadError = '';
  const slow = setTimeout(() => { if (S.loading) { S.loadError = 'Your saved work is taking a long time to load.'; render(true); } }, 10000);
  try {
    if (db) {
      const [d, q, b] = await Promise.all(['docs', 'qs', 'bank'].map(c => db.collection(c).get()));
      S.docs = Object.fromEntries(d.docs.map(x => [x.id, { ...copy(x.data()), id: x.id }])); S.list = q.docs.map(x => ({ ...copy(x.data()), id: x.id })); S.bank = Object.fromEntries(b.docs.map(x => [x.id, copy(x.data())]));
    }
    S.loadError = '';
  } catch (e) { S.loadError = 'Your saved work could not be loaded.'; }
  clearTimeout(slow); S.loading = false;
}
const docsOf = m => (m.example ? EXDOCS : Object.fromEntries(m.docIds.filter(id => S.docs[id]).map(id => [id, S.docs[id]])));
const evOf = m => X.evaluate(S.qs[m.id] || [], docsOf(m), m.signed);
/* Another window may hold the same questionnaire. Every change carries its time (u), and before anything is written, newer changes in the storage are taken in first. */
let clock = 0; const now = () => (clock = Math.max(Date.now(), clock + 1)), touch = q => { q.u = now(); return q; };
const stored = async path => { try { const s = await db.doc(path).get(); return s.exists && !s.metadata?.fromCache ? copy(s.data()) : null; } catch (e) { return null; } };
/* Documents may have been changed in another window. Before a person approves, signs or downloads, the stored ones are read again. -> true when nothing changed */
async function docsFresh(ids) {
  if (!db) return true; let same = true;
  try {
    const l = ids ? await Promise.all(ids.map(async id => [id, await db.doc('docs/' + id).get()])) : (await db.collection('docs').get()).docs.map(x => [x.id, x]);
    if (l.some(([, x]) => x.metadata?.fromCache)) return true;
    const got = Object.fromEntries(l);
    for (const id of ids || Object.keys({ ...S.docs, ...got })) {
      const x = got[id]?.exists ? got[id].data() : null, mine = S.docs[id];
      if (!x) { if (mine) { delete S.docs[id]; same = false; } } else if (!mine || X.markOf(x.text) !== X.markOf(mine.text) || x.date !== mine.date) { if (mine) same = same && X.markOf(x.text) === X.markOf(mine.text); S.docs[id] = { ...copy(x), id }; }
    }
  } catch (e) { return true; }                             // no connection: saving will fail and say so
  return same;
}
const MOVED = 'A document was changed in another window. Look at the proof again.';
const moved = m => !S.qs[m.id] && Object.entries(m.sum?.docs || {}).some(([id, k]) => !S.docs[id] || X.markOf(S.docs[id].text) !== k);
function took(m) { toast('Newer changes from another window were brought in.'); if (S.view === 'q' && S.meta === m) render(true); }
function saveMeta(m) {
  if (m.example) return Promise.resolve();
  return write(async () => {
    const o = await stored('qs/' + m.id);
    if (o && (o.rev || 0) > (m.rev || 0)) {
      for (const k in o.gaps || {}) if ((o.gaps[k].u || 0) > (m.gaps?.[k]?.u || 0)) (m.gaps ||= {})[k] = o.gaps[k];
      if ((o.signU || 0) > (m.signU || 0)) { m.signed = o.signed; m.signU = o.signU; }
      if (S.qs[m.id]) { const l = await readQs(m.id), x = X.merge(S.qs[m.id], l); if (x.took) { S.qs[m.id] = x.items; took(m); } }
      m.rev = o.rev;
    }
    m.rev = (m.rev || 0) + 1;
    if (S.qs[m.id]) { const ev = evOf(m); m.sum = { approved: ev.approved, total: ev.total, status: ev.status, docs: Object.fromEntries([...new Set(S.qs[m.id].flatMap(q => (q.draft?.quotes || []).map(x => x.docId)))].filter(i => S.docs[i]).map(i => [i, X.markOf(S.docs[i].text)])) }; m.gapList = S.qs[m.id].map(q => [q, X.gapOf(q, docsOf(m), m.lang)]).filter(x => x[1]).map(([q, g]) => ({ id: q.id, n: q.n, ...g })); }
    await db.doc('qs/' + m.id).set(copy(m));
  });
}
const partOf = q => Math.floor((q.n - 1) / PART);
const savePart = (m, k) => (m.example ? Promise.resolve() : write(async () => {
  const path = `qs/${m.id}/parts/${k}`, o = await stored(path), x = X.merge(S.qs[m.id], o?.items); if (x.took) { S.qs[m.id] = x.items; took(m); }
  await db.doc(path).set({ items: copy(S.qs[m.id].filter(q => partOf(q) === k)) });
}));
async function saveQs(m, list) { for (const k of new Set(list.map(partOf))) await savePart(m, k); }
function lostSave(m) { S.unsaved.add(m.id); if (S.view === 'q' && S.meta === m) render(true); }
async function saveOne(m, q) { try { if (S.unsaved.has(m.id)) await saveAll(m); else { await savePart(m, partOf(q)); await saveMeta(m); } } catch (e) { lostSave(m); } }
async function saveAll(m) {
  await saveQs(m, S.qs[m.id]); await saveMeta(m);
  for (const q of S.qs[m.id]) { const k = X.keyOf(q.text, m.lang), b = S.bank[k]; if (b?.qid === m.id && b.open) { delete b.open; await write(() => db.doc('bank/' + k).set(copy(b))); } }
  S.unsaved.delete(m.id); if (S.view === 'q' && S.meta === m) render(true);
}
const readQs = async id => (await db.collection(`qs/${id}/parts`).get()).docs.flatMap(d => copy(d.data().items)).sort((a, b) => a.n - b.n);
async function loadQs(m) {
  if (S.qs[m.id]) return;
  S.qs[m.id] = await readQs(m.id);
}
async function saveFile(id, u8) { const b = F.toB64(u8); for (let i = 0, k = 0; i < b.length; i += CHUNK, k++) { const c = b.slice(i, i + CHUNK); await write(() => db.doc(`files/${id}/parts/${k}`).set({ b: c })); } }
const files = {};
async function loadFile(m) {
  if (m.example) return EX.file();
  if (files[m.id]) return files[m.id];
  const s = await db.collection(`files/${m.id}/parts`).get(); if (s.docs.length !== m.fileParts) throw { user: 'The customer\'s file could not be loaded completely. Reload the page and try again.' };
  return (files[m.id] = F.fromB64(s.docs.slice().sort((a, b) => a.id - b.id).map(d => d.data().b).join('')));
}
async function removeQ(m) {
  for (const [root, kids] of [['files', 'parts'], ['qs', 'parts']]) if (db) for (const d of (await db.collection(`${root}/${m.id}/${kids}`).get()).docs) await write(() => db.doc(`${root}/${m.id}/${kids}/${d.id}`).delete());
  for (const k in S.bank) if (S.bank[k].qid === m.id) { await write(() => db.doc('bank/' + k).delete()); delete S.bank[k]; }
  await write(() => db.doc('qs/' + m.id).delete()); S.list = S.list.filter(x => x.id !== m.id); delete S.qs[m.id]; delete files[m.id];
}

/* ---------- drafting ---------- */
const running = m => S.job && S.job.id === m.id;
const jobText = () => (S.job.total ? `${S.job.done} of ${S.job.total} questions drafted` : 'Starting');
function tick() {
  const j = S.job; if (!j) return;
  document.querySelectorAll('[data-job]').forEach(el => { el.style.width = (j.total ? 100 * j.done / j.total : 0) + '%'; }); document.querySelectorAll('[data-jobtext]').forEach(el => { el.textContent = jobText(); });
  if (S.view === 'q' && S.meta.id === j.id) { if ($('mosaic')) $('mosaic').innerHTML = cells(); if ($('rlist')) $('rlist').innerHTML = listRows(); const q = cur(); if (q && $('art')?.dataset.state !== X.state(q, docsOf(S.meta)) && !$('art')?.contains(document.activeElement)) $('art').outerHTML = article(); }
}
function canDraft(m) {
  if (m.example) { toast('The example is already drafted. Start a questionnaire of your own to see Claude work.'); return false; }
  if (!sample) { toast(capsKnown ? 'Claude is not available in this view. Open the page on claude.ai.' : 'Still connecting to Claude. Try again in a moment.'); return false; }
  if (S.job) { toast('Another questionnaire is being drafted. Wait for it, or stop it first.'); return false; }
  const docs = Object.values(docsOf(m));
  if (!docs.length) { toast('Choose at least one document first.'); return false; }
  if (X.readSize(docs) > X.LIMIT.read) { toast('The chosen documents are too long together. Choose fewer.'); return false; }
  return true;
}
async function draft(m) {
  if (S.job) return; await docsFresh(); if (S.job || !canDraft(m)) return;
  const live = id => S.qs[m.id].find(q => q.id === id), all = S.qs[m.id], map = docsOf(m), docs = Object.values(map), job = S.job = { id: m.id, stop: false, ctls: new Set(), done: 0, total: 0 };
  m.state = 'running'; m.error = ''; render(true);
  let failed = null, declined = false;
  try {
    if (S.unsaved.has(m.id)) await saveAll(m);
    const again = all.filter(q => !q.final && !q.draft).filter(q => { const b = !q.fresh && X.fromBank(S.bank[X.keyOf(q.text, m.lang)], q, map); if (b) { q.draft = b; touch(q); } return b; });   // approved before: no need to ask Claude
    if (again.length) await saveQs(m, again);
    await saveMeta(m);
  } catch (e) { failed = e || {}; }
  const parts = X.batches(all); job.total = parts.flat().length; tick();
  const ask = async prompt => {
    if (job.stop) throw { code: 'cancelled' };
    const c = new AbortController(); job.ctls.add(c);
    try { return await sample.json(prompt, { signal: c.signal, cache: false }); } finally { job.ctls.delete(c); }
  };
  const soft = e => { if (!['invalid_json', 'refused', 'empty_completion'].includes(e?.code)) throw e; if (e.code === 'refused') declined = true; };
  const doPart = async p => {
    p = p.map(q => live(q.id)); const fresh = p.filter(q => !q.draft && !q.final);
    if (fresh.length) { try { const r = X.readDrafts(await ask(X.draftPrompt(m, docs, fresh)), fresh, docs); for (const { id } of fresh) { const q = live(id); if (r[id] && !q.final) { q.draft = r[id]; delete q.fresh; touch(q); } } } catch (e) { soft(e); } await saveQs(m, p); }
    const todo = p.map(q => live(q.id)).filter(q => q.draft && !q.final && !q.draft.support && X.intact(q, map));
    if (todo.length) {
      try { const r = X.readChecks(await ask(X.checkPrompt(todo, map)), todo); for (const { id } of todo) { const q = live(id); if (!r[id] || q.final || !q.draft) continue; touch(q); q.draft.support = r[q.id].support; q.draft.why = [r[q.id].support === 'full' ? '' : r[q.id].why, q.draft.why].filter(Boolean).join(' '); } }
      catch (e) { soft(e); if (e.code === 'refused') for (const { id } of todo) { const q = live(id); if (q.final || !q.draft) continue; touch(q); q.draft.support = 'partial'; q.draft.why = 'The second check could not be done, so read the proof with care.'; } }
      await saveQs(m, p);
    }
    job.done += p.length; tick();
  };
  let next = 0;
  const worker = async () => { while (!failed && !job.stop && next < parts.length) { try { await doPart(parts[next++]); } catch (e) { failed ||= e || {}; job.stop = true; for (const c of job.ctls) c.abort(); } } };
  if (!failed && parts.length) { await worker1(); if (!failed) await Promise.all([worker(), worker()]); }   // the first part alone, so that the question about using Claude is asked once
  async function worker1() { try { await doPart(parts[next++]); } catch (e) { failed = e || {}; } }
  if (job.stop && !failed) failed = { code: 'cancelled' };
  const left = S.qs[m.id].some(q => !q.final && !X.drafted(q));
  m.state = failed || left ? 'stopped' : 'done'; m.error = failed ? errText(failed) : left ? (declined ? ERR.refused : 'Some replies could not be read. Continue to ask again for those questions.') : '';
  S.job = null; if (failed?.unsaved) S.unsaved.add(m.id);
  await saveMeta(m).catch(() => { S.unsaved.add(m.id); m.state = 'stopped'; m.error = NOSAVE; });
  if (S.view === 'q' && S.meta === m) { S.qid ||= firstOpen(); render(true); } else { if (S.view === 'list') render(true); toast(m.error || `The answers for ${m.customer || m.name} are drafted.`); }
}

/* ---------- screens ---------- */
function render(keep) {
  const y = scrollY, a = document.activeElement, was = keep && a?.id && main.contains(a) ? { id: a.id, at: /text|search/.test(a.type || '') ? a.selectionStart : null } : null, lt = $('rlist')?.scrollTop;
  main.innerHTML = ({ list, new: create, q: questionnaire, docs: documents, fix })[S.view]();
  for (const [id, v] of [['nav-list', ['list', 'new', 'q']], ['nav-docs', ['docs']], ['nav-fix', ['fix']]]) !$(id) ? 0 : v.includes(S.view) ? $(id).setAttribute('aria-current', 'page') : $(id).removeAttribute('aria-current');
  if (S.view === 'q' && S.tab === 'finish') drawPaper();
  if (keep) { scrollTo(0, y); if (lt && $('rlist')) $('rlist').scrollTop = lt; const el = was && $(was.id); if (el) { el.focus({ preventScroll: true }); if (was.at !== null) try { el.setSelectionRange(was.at, was.at); } catch (e) { /* not a text field */ } } }
}
function go(view, extra) { if (!$('toast').querySelector('button')) $('toast').hidden = true; Object.assign(S, extra || {}, { view, confirm: '', formError: '', msg: extra?.msg || '' }); render(); scrollTo(0, 0); main.querySelector('h1')?.focus({ preventScroll: true }); }
const notice = () => (capsKnown && !db && !DEMO ? '<p class="notice">Saving is not available in this view, so your work will be lost when you close the page. Open the page signed in on claude.ai to save.</p>' : '');
const field = (id, label, html, hint) => `<div class="field"><label for="${id}">${label}</label>${hint ? `<p class="hint" id="${id}-h">${hint}</p>` : ''}${html}</div>`;
const pick = (id, list, val, extra = '') => `<select id="${id}" ${extra}>${list.map(([v, t]) => `<option value="${esc(v)}" ${v === val ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
const loadNote = () => (S.loadError ? `<p class="notice bad">${esc(S.loadError)} <button class="link" data-do="reload">Try again</button></p>` : S.loading ? '<p class="muted">Loading your work</p>' : '');

function list() {
  const mine = [...S.list].sort((a, b) => (a.updated < b.updated ? 1 : -1)), nd = Object.keys(S.docs).length;
  const row = m => {
    const s = S.qs[m.id] ? evOf(m) : m.sum || { approved: 0, total: m.n, status: 'start' };
    return `<li><button class="row" data-do="open" data-id="${esc(m.id)}"><span class="rname"><strong>${esc(m.customer ? m.customer + ': ' + m.name : m.name)}</strong><small>${m.example ? 'Example with made-up data' : (m.due ? 'Due ' + esc(day(m.due)) : 'No due date') + ', updated ' + esc(day(m.updated))}</small></span>
      <span class="bar" aria-hidden="true"><i style="width:${s.total ? 100 * s.approved / s.total : 0}%"></i></span><span class="rnum">${s.approved} of ${s.total} approved</span><span class="pill ${s.status === 'ready' && !moved(m) ? 'ready' : ''}">${running(m) ? 'Drafting' : moved(m) ? 'Look again' : STATUS[s.status]}</span></button></li>`;
  };
  return `<section class="wrap head"><h1 tabindex="-1">Answer security questionnaires with proof</h1><p class="lead">Your customer asks how you protect their data. Get draft answers from your own documents, see the exact words behind each one, and let a person approve.</p>
    <div class="actions"><button class="btn" data-do="new">New questionnaire</button>${!S.loading && !nd ? '<button class="btn ghost" data-do="docs">Add your documents</button>' : ''}</div></section>
    <section class="wrap">${notice()}${loadNote()}<h2 class="small">Questionnaires</h2><ul class="rows">${mine.concat(exNew.meta).map(row).join('')}</ul>
    ${!S.loading && !mine.length && !S.loadError ? '<p class="muted">You have no questionnaires of your own yet. Open the example to see how it works.</p>' : ''}</section>`;
}

/* ---------- documents ---------- */
const age = d => (d.date && X.old(d.date) ? '<small class="oldn">Over 12 months old. Customers often ask for a yearly review.</small>' : '');
const usedIn = id => Object.values(S.bank).filter(b => b.quotes.some(x => x.docId === id)).length;
const addDocs = big => `<div class="actions"><label class="btn ${big ? '' : 'ghost'} file">Add files<input type="file" id="f-docs" multiple accept=".docx,.pdf,.txt,.md"></label><button class="btn ghost" data-do="pastedoc" aria-expanded="${S.paste}">Paste text</button></div>
  <p class="hint">Word (.docx), PDF, .txt or .md. Up to ${X.LIMIT.docs} documents.</p>${S.paste ? field('f-pname', 'Name of the document', '<input id="f-pname" maxlength="120">') + field('f-ptext', 'Text', '<textarea id="f-ptext" rows="8"></textarea>') + '<div class="actions"><button class="btn" data-do="addpasted">Add this text</button></div>' : ''}
  ${S.busy ? `<p class="notice" role="status">${esc(S.busy)}</p>` : ''}${S.msg ? `<p class="notice" role="status" style="white-space:pre-line">${esc(S.msg)}</p>` : ''}`;
function documents() {
  if (S.doc) { const d = S.docs[S.doc]; return `<section class="wrap head slim"><button class="link" data-do="docs">Back to documents</button><h1 tabindex="-1">${esc(d.name)}</h1><p class="muted">This is the text Claude reads. Pictures and layout are left out.</p></section><section class="wrap"><div class="fulltext" tabindex="0" role="region" aria-label="Text of the document">${esc(d.text)}</div></section>`; }
  const l = Object.values(S.docs).sort((a, b) => a.name.localeCompare(b.name));
  return `<section class="wrap head slim"><h1 tabindex="-1">Documents</h1><p class="lead">Policies, plans and procedures that show how you work. Every answer is drawn from these.</p></section>
    <section class="wrap">${notice()}<p class="notice">Take out passwords, keys and personal data first. Only you can see what is saved here. Claude reads the text when it drafts answers.</p>${addDocs(true)}${loadNote()}
    ${l.length ? `<h2 class="small">${plural(l.length, 'document')}</h2><ul>${l.map(d => `<li class="docrow"><div><strong>${esc(d.name)}</strong><small>${pages(d.text.length)}</small>${age(d)}</div>${field('dd-' + d.id, 'Last reviewed', `<input type="date" id="dd-${d.id}" data-docdate="${d.id}" value="${esc(d.date || '')}">`)}
      <div class="actions">${S.confirm === d.id ? `<button class="btn ghost" data-do="noconfirm">Keep it</button><button class="btn" data-do="deldoc" data-id="${d.id}">Delete</button>` : `<button class="link" data-do="viewdoc" data-id="${d.id}" aria-label="Read ${esc(d.name)}">Read</button><button class="link" data-do="askdel" data-id="${d.id}" aria-label="Delete ${esc(d.name)}">Delete</button>`}</div>${S.confirm === d.id ? `<p class="notice" style="grid-column:1/-1;margin:0">${usedIn(d.id) ? `This is the proof for ${plural(usedIn(d.id), 'approved answer')}. Without it, they need new proof.` : 'No approved answer uses this document.'}</p>` : ''}</li>`).join('')}</ul>` : S.loading ? '' : '<p class="muted">No documents yet. Good ones to start with: IT security policy, backup procedure, incident plan, staff handbook and data processing agreement.</p>'}</section>`;
}
async function importDocs(list) {
  if (S.job) { toast('Wait for the drafting to finish first.'); return; }
  const out = []; let added = null, n = 0;
  for (const f of list) {
    S.busy = `Reading ${f.name}`; render(true);
    try {
      if (Object.keys(S.docs).length >= X.LIMIT.docs) throw { user: `The limit is ${X.LIMIT.docs} documents.` };
      const { text, note } = typeof f.text === 'string' ? { text: f.text.normalize('NFC').trim(), note: '' } : await F.readDocument(f), name = X.clamp(f.name.replace(/\.(docx|pdf|txt|md)$/i, ''), 120);
      if (!text) throw { user: 'There is no text.' }; if (X.bytes(text) > X.LIMIT.read) throw { user: 'The text is too long. Split it into two documents.' };
      const same = Object.values(S.docs).find(d => d.name === name), d = { id: same?.id || X.uid(), name, text, date: '', added: new Date().toISOString() };   // a newer file with the same name takes the old one's place
      await write(() => db.doc('docs/' + d.id).set(copy(d))); S.docs[d.id] = d; added = d; n++;
      const bad = X.sensitive(text); out.push(`${name}: ${same ? 'replaced the earlier version' : 'added'}.${bad.length ? ` It may hold ${bad.join(' and ')}. Take it out and add the file again.` : ''}${note ? ' ' + note : ''}`);
      if (S.d && !S.d.docIds.includes(d.id)) S.d.docIds.push(d.id);
    } catch (e) { out.push(`${f.name}: ${e?.unsaved ? 'could not be saved.' : errText(e)}`); }
  }
  S.busy = ''; S.msg = out.join('\n') + (n ? '\nSet the date each document was last reviewed, so old ones stand out.' : ''); render(true); return added;
}

/* ---------- new questionnaire, in three steps ---------- */
const STEPS = ['File', 'Columns', 'Details'];
const blank = () => ({ id: X.uid(), step: 0, sheets: null, maps: {}, b64: '', fileName: '', source: '', name: 'Security questionnaire', customer: '', due: '', lang: 'da', docIds: Object.keys(S.docs) });
const FIXED = ['filled', 'own', 'shared'], WHY = { filled: 'Already answered', own: 'The answer cell is part of the question. Choose another column for answers', shared: 'Shares its answer cell with the question above', heading: 'Looks like a heading' };
const chosen = d => (d.sheets || []).filter(s => d.maps[s.path].on).flatMap(s => rowsOf(d, s).filter(r => r.on).map(r => ({ ...r, s })));
function rowsOf(d, s) { const m = d.maps[s.path]; return X.readQuestions(s, m).map(r => ({ ...r, on: FIXED.includes(r.why) ? false : m.flip[r.r] ?? r.on })); }
function useSheets(d, sheets, source, fileName) {
  S.formError = '';
  Object.assign(d, { sheets, source, fileName, maps: {} });
  const found = sheets.map(s => ({ s, m: X.detectColumns(s) })), good = found.some(x => x.m?.head);
  for (const { s, m } of found) { const map = d.maps[s.path] = { ...m, flip: {}, on: true }; map.on = (!good || !!m.head) && X.readQuestions(s, map).some(r => r.on); }
  if (!Object.values(d.maps).some(m => m.on)) d.maps[sheets[0].path].on = true;
}
async function readQuestionnaire(file) {
  const d = S.d; S.busy = `Reading ${file.name}`; S.msg = ''; render(true);
  try {
    if (file.size > 6e6) throw { user: 'This file is over 6 MB. Remove pictures from it, or paste the questions instead.' };
    const ext = file.name.split('.').pop().toLowerCase(), buf = await file.arrayBuffer();
    if (['xlsx', 'xlsm'].includes(ext)) { if (ext === 'xlsm') throw { user: 'This Excel file holds macros. Save it as .xlsx first, or paste the questions.' }; const sheets = await F.readXlsx(buf); useSheets(d, sheets, 'xlsx', file.name); d.b64 = F.toB64(new Uint8Array(buf)); }
    else if (ext === 'csv' || ext === 'tsv') { const rows = X.gridOf(X.parseCSV(X.decodeText(buf))); if (!rows.length) throw { user: 'The file is empty.' }; useSheets(d, [{ name: file.name, path: 'csv', rows }], 'csv', file.name); d.b64 = ''; }
    else throw { user: ext === 'xls' ? 'This is an old Excel file. Save it as .xlsx first.' : 'Use an Excel (.xlsx) or CSV file. From Word, a PDF or a customer portal, copy the questions and paste them.' };
    if (S.d === d) { d.step = 1; S.formError = ''; }
  } catch (e) { S.msg = errText(e); }
  S.busy = ''; if (S.view === 'new' && S.d === d) { render(); scrollTo(0, 0); main.querySelector('h1').focus({ preventScroll: true }); }
}
const optsOf = (d, r) => (d.source === 'xlsx' ? F.optionsAt(r.s, d.maps[r.s.path].a, r.r) : []);
const planOf = d => { const qs = chosen(d).map((r, i) => ({ id: i, text: r.text, section: r.section, options: optsOf(d, r) })), map = Object.fromEntries(d.docIds.filter(i => S.docs[i]).map(i => [i, S.docs[i]])); for (const q of qs) q.draft = X.fromBank(S.bank[X.keyOf(q.text, d.lang)], q, map); return { n: qs.length, known: qs.filter(q => q.draft).length, calls: X.planCalls(qs) }; };
function create() {
  const d = S.d, body = [stepFile, stepColumns, stepDetails][d.step](d);
  return `<section class="wrap head slim"><button class="link" data-do="leave">Back</button><h1 tabindex="-1">New questionnaire</h1><ol class="steps">${STEPS.map((s, i) => `<li><button data-do="step" data-i="${i}" ${i === d.step ? 'aria-current="step"' : ''}>${i + 1}. ${s}</button></li>`).join('')}</ol></section>
    <section class="wrap form">${notice()}${body}${S.formError ? `<p class="notice bad" role="alert">${esc(S.formError)}</p>` : ''}
    <div class="actions">${d.step ? `<button class="btn ghost" data-do="step" data-i="${d.step - 1}">Back</button>` : ''}${d.step === 1 || (d.step === 0 && d.sheets) ? `<button class="btn" data-do="step" data-i="${d.step + 1}">Next</button>` : ''}${d.step === 2 ? `<button class="btn" data-do="create" data-run="1" ${S.busy ? 'disabled' : ''}>Draft the answers</button><button class="btn ghost" data-do="create" ${S.busy ? 'disabled' : ''}>Save only</button>` : ''}</div></section>`;
}
const stepFile = d => `<p class="lead">Start with the file your customer sent. If it is an Excel file, you get the same file back with the answers filled in.</p>
  <div class="actions"><label class="btn file">Choose an Excel file<input type="file" id="f-q" accept=".xlsx,.xlsm,.xls,.csv,.tsv"></label><button class="btn ghost" data-do="pasteq" aria-expanded="${S.paste}">Paste questions</button></div>
  <p class="hint">Excel (.xlsx) or CSV. For a Word file, a PDF or a customer portal, paste the questions. Up to ${X.LIMIT.questions} questions.</p>
  ${S.paste ? field('f-qtext', 'Questions, one on each line', '<textarea id="f-qtext" rows="9"></textarea>') + '<div class="actions"><button class="btn" data-do="usepasted">Use these questions</button></div>' : ''}
  ${S.busy ? `<p class="notice" role="status">${esc(S.busy)}</p>` : ''}${S.msg ? `<p class="notice bad" role="alert">${esc(S.msg)}</p>` : ''}${d.sheets ? `<p class="notice">Ready: ${esc(d.fileName || 'pasted questions')}, ${plural(chosen(d).length, 'question')}.</p>` : ''}`;
const kept = (s, m, rows) => { const n = rows.filter(r => r.on && !X.isBlank(X.contentAt(s, F.home(s, m.c, r.r)))).length; return n ? ` In ${plural(n, 'row')} the comments cell is in use, so nothing is written there.` : ''; };
function over(m, rows, i) {                                 // a placeholder we do not know: the person decides
  const l = [...new Set(rows.map(r => r.held).filter(Boolean))]; if (!l.length) return '';
  return `<label class="tick"><input type="checkbox" id="ov-${i}" data-sheet="${i}" data-k="over" ${m.over ? 'checked' : ''}><span>Replace what is already in the answer cells<small>${esc(l.slice(0, 3).map(t => `"${X.clamp(t, 40)}"`).join(', '))}${l.length > 3 ? ` and ${l.length - 3} more` : ''}</small></span></label>`;
}
function lists(s, m, rows) {
  const l = rows.filter(r => r.on), fixed = l.filter(r => F.optionsAt(s, m.a, r.r).length && (!m.c || !X.isBlank(X.contentAt(s, F.home(s, m.c, r.r))))).length, bad = l.filter(r => F.lostList(s, m.a, r.r)).length;
  return `${fixed ? `<p class="notice">${plural(fixed, 'answer')} can only be one of the customer's fixed choices, and there is no free cell for your text. The customer will see only the choice. Choose a column under Comments go in if there is one.</p>` : ''}${bad ? `<p class="notice">${plural(bad, 'answer cell')} ${bad === 1 ? 'has a list' : 'have lists'} of fixed choices that could not be read. Open the customer's file and write one of its choices, word for word.</p>` : ''}`;
}
function stepColumns(d) {
  const label = (s, m, k) => { const h = m.head && s.rows.find(r => r.r === m.head)?.cells[k]; return h ? `${k}: ${X.clamp(h, 40)}` : `Column ${k}`; };
  return `<p class="lead">Check that the right rows are ticked as questions.</p>${d.sheets.map((s, i) => {
    const m = d.maps[s.path], max = Math.max(...s.rows.flatMap(r => Object.keys(r.cells).map(X.colNo)), X.colNo(m.a)) + 1, cols = Array.from({ length: Math.min(max, 60) }, (_, k) => X.colName(k + 1)).map(k => [k, label(s, m, k)]), rows = m.on ? rowsOf(d, s) : [], full = rows.filter(r => r.why === 'filled').length;
    return `<div class="sheet"><label class="tick"><input type="checkbox" id="so-${i}" data-sheet="${i}" data-k="on" ${m.on ? 'checked' : ''}> ${d.source === 'paste' ? 'Pasted questions' : 'Use the sheet ' + esc(s.name)}</label>
    ${m.on ? `${d.source === 'paste' ? '' : `<div class="three">${field('sq-' + i, 'Questions are in', pick('sq-' + i, cols, m.q, `data-sheet="${i}" data-k="q"`))}${field('sa-' + i, 'Answers go in', pick('sa-' + i, cols, m.a, `data-sheet="${i}" data-k="a"`))}${field('sc-' + i, 'Comments go in', pick('sc-' + i, [['', 'Nowhere'], ...cols], m.c, `data-sheet="${i}" data-k="c"`))}</div>`}
    <p class="muted">${plural(rows.filter(r => r.on).length, 'question')} ticked.${full ? ` ${full === 1 ? '1 row already has an answer and is' : full + ' rows already have an answer and are'} left as they are.` : ''}${d.source === 'xlsx' && m.c ? kept(s, m, rows) : ''}</p>${d.source === 'xlsx' ? lists(s, m, rows) + over(m, rows, i) : ''}
    ${rows.length ? `<ul class="ticks rowsel" tabindex="0" role="region" aria-label="Rows in ${esc(s.name)}">${rows.map(r => `<li><label class="tick"><input type="checkbox" id="r-${i}-${r.r}" data-sheet="${i}" data-row="${r.r}" ${r.on ? 'checked' : ''} ${FIXED.includes(r.why) ? 'disabled' : ''}><span>${r.ref ? esc(r.ref) + ' ' : ''}${esc(r.text)}${r.why ? `<small>${WHY[r.why]}</small>` : ''}</span></label></li>`).join('')}</ul>` : '<p class="muted">No text in this column. Choose another one.</p>'}` : ''}</div>`;
  }).join('')}`;
}
function sizeNote(ids) { const l = ids.map(i => S.docs[i]).filter(Boolean), n = X.readSize(l); return n > X.LIMIT.read ? `<p class="notice bad" id="size">The chosen documents are too long together (${Math.round(100 * n / X.LIMIT.read)}% of what Claude can read at once). Untick some.</p>` : `<p class="muted" id="size">${plural(l.length, 'document')} chosen, ${Math.max(1, Math.round(100 * n / X.LIMIT.read)) * !!l.length}% of what Claude can read at once.</p>`; }
const docTicks = ids => `<ul class="ticks">${Object.values(S.docs).sort((a, b) => a.name.localeCompare(b.name)).map(x => `<li><label class="tick"><input type="checkbox" id="u-${x.id}" data-use="${x.id}" ${ids.includes(x.id) ? 'checked' : ''}><span>${esc(x.name)}${age(x)}</span></label></li>`).join('')}</ul>${sizeNote(ids)}`;
function stepDetails(d) {
  const p = planOf(d);
  return `<div class="two">${field('f-customer', 'Customer', `<input id="f-customer" data-f="customer" maxlength="80" value="${esc(d.customer)}">`)}${field('f-name', 'Name of the questionnaire', `<input id="f-name" data-f="name" maxlength="100" value="${esc(d.name)}">`)}${field('f-due', 'Due date', `<input type="date" id="f-due" data-f="due" value="${esc(d.due)}">`)}${field('f-lang', 'Language of the answers', pick('f-lang', [['da', 'Danish'], ['en', 'English']], d.lang, 'data-f="lang"'))}</div>
    <h2 class="small">Documents to use as proof</h2>${Object.keys(S.docs).length ? docTicks(d.docIds) : '<p class="muted">You have no documents yet. Add at least one.</p>'}<div style="margin-top:18px">${addDocs(false)}</div>
    <p class="notice" id="plan">${planText(p)}</p>`;
}
const planText = p => `${plural(p.n, 'question')}.${p.known ? ` ${p.known === 1 ? '1 was' : p.known + ' were'} approved before and will be filled in for a new approval.` : ''} ${p.calls ? `Drafting asks Claude about ${p.calls} times. It uses your own Claude plan.` : ''}`;
function formProblem(d, to) {
  if (to >= 1 && !d.sheets) return [0, 'Choose a file or paste the questions first.'];
  if (to >= 2) {
    for (const s of d.sheets) { const m = d.maps[s.path]; if (m.on && (m.q === m.a || m.a === m.c || m.q === m.c)) return [1, `In "${s.name}", questions, answers and comments must be in different columns.`]; }
    const seen = new Set(); for (const r of chosen(d)) { const k = r.s.path + r.to; if (d.source === 'xlsx' && seen.has(k)) return [1, `In "${r.s.name}", two ticked questions share the answer cell ${r.to}. Untick one of them.`]; seen.add(k); }
    const n = chosen(d).length; if (!n) return [1, 'Tick at least one question.']; if (n > X.LIMIT.questions) return [1, `There are ${n} questions ticked. The limit is ${X.LIMIT.questions}, so split the questionnaire into parts.`];
  }
  return null;
}
/* The cell for comments, or none when it is in use, so that the customer's own words are never written over */
const taken = new Set();
function comment(d, r) { const c = d.maps[r.s.path].c; if (!c) return ''; const to = F.home(r.s, c, r.r), k = r.s.path + to; if (to === r.to || taken.has(k) || !X.isBlank(X.contentAt(r.s, to))) return ''; taken.add(k); return to; }
async function createQ(run) {
  const d = S.d, p = formProblem(d, 2); if (p) { [d.step, S.formError] = p; return render(); }
  if (!d.name.trim()) { S.formError = 'Give the questionnaire a name.'; render(true); return $('f-name').focus(); }
  const m = { id: d.id, name: d.name.trim(), customer: d.customer.trim(), due: d.due, lang: d.lang, by: '', source: d.source, fileName: d.fileName, docIds: d.docIds.filter(i => S.docs[i]), updated: new Date().toISOString(), gaps: {}, state: 'new', signed: null };
  if (run && !canDraft(m)) return;
  const rows = chosen(d); m.n = rows.length; taken.clear(); S.busy = 'Saving'; render(true);
  const qs = rows.map((r, i) => ({ id: 'q' + (i + 1), n: i + 1, ref: r.ref, section: r.section, text: r.text, options: optsOf(d, r), ...(d.source === 'xlsx' && F.lostList(r.s, d.maps[r.s.path].a, r.r) ? { lostList: true } : {}), at: d.source === 'xlsx' ? { path: r.s.path, sheet: r.s.name, a: r.to, c: comment(d, r), ...(r.held ? { over: true } : {}) } : { path: 'xl/worksheets/sheet1.xml', sheet: 'Questionnaire', a: 'D' + (i + 2), c: 'E' + (i + 2) }, draft: null, final: null }));
  try {
    const file = d.source === 'xlsx' ? F.fromB64(d.b64) : await F.make([{ bold: 1, cells: ['No.', 'Section', 'Question', 'Answer', 'Source'] }, ...qs.map(q => ({ cells: [q.ref || String(q.n), q.section, q.text] }))], [8, 20, 60, 60, 40]);
    files[m.id] = file; m.fileParts = Math.ceil(Math.ceil(file.length / 3) * 4 / CHUNK); if (db) await saveFile(m.id, file);
    S.qs[m.id] = qs; await saveQs(m, qs); await saveMeta(m);
  } catch (e) { S.busy = ''; S.formError = e?.user || 'The questionnaire could not be saved. Try again.'; delete S.qs[m.id]; return render(true); }
  S.busy = ''; S.list = S.list.filter(x => x.id !== m.id).concat(m); S.d = null; S.paste = false; await openQ(m.id); if (run) draft(m);
}

/* ---------- one questionnaire ---------- */
const cur = () => (S.qs[S.meta?.id] || []).find(q => q.id === S.qid);
const firstOpen = () => { const l = S.qs[S.meta.id] || []; return (l.find(q => !q.final) || l[0])?.id; };
const metaOf = id => (id === 'example' ? exNew.meta : S.list.find(m => m.id === id));
async function openQ(id, qid) {
  const m = metaOf(id); if (!m) return go('list'); const r = ++S.req;
  Object.assign(S, { meta: m, qid: null, tab: 'answers', filter: 'all', openError: '', lang: m.lang }); S.busy = S.qs[m.id] ? '' : 'Loading this questionnaire'; go('q');
  if (m.state === 'running' && !running(m)) { m.state = 'stopped'; m.error = 'Drafting stopped when the page was closed. Everything so far is saved.'; }
  try { await loadQs(m); } catch (e) { if (r === S.req) { S.openError = 'This questionnaire could not be loaded.'; S.busy = ''; render(); } return; }
  if (r !== S.req) return; S.busy = ''; S.qid = qid || firstOpen(); if (S.view === 'q') { render(); if (qid) main.querySelector('#art')?.scrollIntoView({ block: 'start' }); }
}
const cellOf = (q, docs) => { const s = X.state(q, docs), k = s === 'approved' ? { proof: q.final.partial ? 'half' : 'ok', vouched: 'half', notyet: 'no' }[q.final.kind] : { proven: 'ok', check: 'half', noproof: 'no', waiting: 'wait' }[s]; return [s, k]; };
const CROSS = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1 1 9 9M9 1 1 9"/></svg>';
function cells() { const docs = docsOf(S.meta); return S.qs[S.meta.id].map(q => { const [s, k] = cellOf(q, docs); return `<button class="cell ${k} ${s === 'approved' ? 'seen' : ''}" data-do="goq" data-id="${q.id}" aria-label="Question ${q.n}: ${LABEL[s]}" title="Question ${q.n}: ${LABEL[s]}">${k === 'no' ? CROSS : ''}</button>`; }).join(''); }
function questionnaire() {
  const m = S.meta, top = `<section class="wrap head slim"><button class="link" data-do="home">${DEMO ? 'About XO Proof' : 'All questionnaires'}</button><h1 tabindex="-1">${esc(m.customer ? m.customer + ': ' + m.name : m.name)}</h1>${S.unsaved.has(m.id) ? '<p class="notice bad" role="alert">Your last changes are not saved. They are only on this screen, so keep the page open. <button class="link" data-do="resave">Save again</button></p>' : ''}<p class="muted">${m.example ? 'Example with made-up data. Try anything, nothing is saved.' : m.due ? 'Due ' + esc(day(m.due)) : ''}</p></section>`;
  if (S.busy || S.openError || !S.qs[m.id]) return `${top}<section class="wrap"><p class="notice ${S.openError ? 'bad' : ''}">${esc(S.openError || S.busy || 'Loading')}</p></section>`;
  const ev = evOf(m), run = running(m), calls = X.planCalls(S.qs[m.id]), todo = ev.total - ev.approved;
  const big = run ? 'Drafting the answers' : ev.status === 'ready' ? 'Signed and ready to send' : ev.status === 'sign' ? 'All approved, ready to sign' : ev.approved ? `${ev.approved} of ${ev.total} answers approved` : ev.open === ev.total ? `${plural(ev.total, 'question')} to answer` : `${plural(ev.total, 'answer')} to go through`;
  const parts = [ev.proven && `${ev.proven} with proof`, ev.check && `${ev.check} to check closely`, ev.noproof && `${ev.noproof} without proof`, ev.waiting && `${ev.waiting} not drafted`].filter(Boolean).join(', ');
  return `${top}<section class="verdict ${ev.status === 'ready' && !run ? 'ready' : ''}"><div class="wrap"><div><h2>${big}</h2>
    ${run ? `<div class="prog" role="progressbar" aria-label="Drafting"><i data-job style="width:${S.job.total ? 100 * S.job.done / S.job.total : 0}%"></i></div><p data-jobtext>${jobText()}</p><button class="btn light" data-do="stop">Stop</button>` : `${m.error && ev.open ? `<p role="alert">${esc(m.error)}</p>` : ''}${ev.gone ? `<p role="alert">${plural(ev.gone, 'approved answer')} lost the proof, because a document was changed or removed. Take the approval back, then look for new proof.</p>` : ''}
      <p>${ev.status === 'ready' ? `Signed by ${esc(m.signed.name)} on ${esc(day(m.signed.at))}.` : ev.status === 'sign' ? 'A named person must sign before the file is final.' : todo ? `Left: ${parts}.` : ''}</p>
      ${ev.open && !m.example ? `<div class="actions"><button class="btn light" data-do="draft">${ev.open < ev.total - ev.approved || m.state === 'stopped' ? 'Continue drafting' : 'Draft the answers'}</button></div><p>It asks Claude about ${calls} times.</p>` : ev.canSign ? `<button class="btn light" data-do="tab" data-tab="finish">${ev.status === 'ready' ? 'Download the file' : 'Go to Finish'}</button>` : ''}`}</div>
    <div><div class="mosaic" id="mosaic" role="group" aria-label="All questions">${cells()}</div><p class="key" aria-hidden="true"><span class="cell ok"></span>Proven<span class="cell half"></span>Check<span class="cell no">${CROSS}</span>No proof<span class="cell wait seen"></span>Decided by a person</p></div></div></section>
    <div class="tabs"><div class="wrap" role="tablist" aria-label="Questionnaire">${[['answers', 'Answers'], ['finish', 'Finish']].map(([k, t]) => `<button role="tab" id="t-${k}" data-do="tab" data-tab="${k}" aria-selected="${S.tab === k}" ${S.tab === k ? '' : 'tabindex="-1"'}>${t}</button>`).join('')}</div></div>
    <section class="wrap" role="tabpanel" aria-labelledby="t-${S.tab}">${notice()}${S.tab === 'answers' ? answers(ev) : finish(ev)}</section>`;
}
const shown = () => { const docs = docsOf(S.meta); return S.qs[S.meta.id].filter(q => S.filter === 'all' || q.id === S.qid || X.state(q, docs) === S.filter); };
const listRows = () => { const docs = docsOf(S.meta); return shown().map(q => { const s = X.state(q, docs); return `<button data-do="goq" data-id="${q.id}" ${q.id === S.qid ? 'aria-current="true"' : ''} aria-label="Question ${q.n}, ${LABEL[s]}: ${esc(X.clamp(q.text, 90))}">${q.n}<span>${esc(q.text)}</span><i class="tagm ${s}"></i></button>`; }).join(''); };
function answers(ev) {
  const m = S.meta, redo = S.qs[m.id].filter(q => !q.final && q.draft && ['noproof', 'check'].includes(X.state(q, docsOf(m)))).length;
  return `${m.example ? '' : `<details id="use" ${S.useOpen ? 'open' : ''}><summary>Documents used as proof (${Object.keys(docsOf(m)).length})</summary>${Object.keys(S.docs).length ? docTicks(m.docIds) : '<p class="muted">You have no documents yet.</p>'}<div class="actions" style="margin-top:14px"><button class="btn ghost" data-do="docs">Add documents</button>${redo ? `<button class="btn ghost" data-do="redo">Look again for the ${redo} without full proof</button>` : ''}</div>${redo ? `<p class="hint">Looking again asks Claude about ${2 * Math.ceil(redo / X.LIMIT.batch)} times.</p>` : ''}</details>`}
    <div class="reviewq"><div>${field('p-filter', 'Show', pick('p-filter', [['all', `All ${ev.total}`], ['proven', `Proven (${ev.proven})`], ['check', `Check (${ev.check})`], ['noproof', `No proof (${ev.noproof})`], ['waiting', `Not drafted (${ev.waiting})`], ['approved', `Approved (${ev.approved})`]], S.filter))}<div class="rlist" id="rlist">${listRows()}</div></div>${article()}</div>`;
}
const CHANGED = 'You changed the answer, so it counts as vouched for by you, not as proven. No document is named as its source.';
const changed = (q, docs) => { const t = S.typed[S.meta.id + q.id], o = X.offered(q, docs); return !!t && (t.answer.trim() !== o.answer.trim() || t.choice !== o.choice); };
function article() {
  const m = S.meta, q = cur(); if (!q) return '<article id="art"></article>';
  const docs = docsOf(m), s = X.state(q, docs), d = q.draft, f = q.final, t = S.typed[m.id + q.id], off = X.offered(q, docs), ans = f ? f.answer : t?.answer ?? off.answer, ch = f ? f.choice : t?.choice ?? off.choice, good = X.goodQuotes(q, docs), proofOk = s === 'proven' || s === 'check';
  const re = d?.reused, busy = running(m) && !f && !X.drafted(q);
  const quotes = good.map(x => { const text = docs[x.docId].text, h = X.locate(text, x), p = X.around(text, h, 200), top = X.ruling(text, p.a).filter(l => /:$/.test(l)), place = X.placeOf(text, h.start), dd = docs[x.docId]; return `<p class="src">${esc(dd.name)}${m.example ? '' : ` <button class="link" data-do="viewdoc" data-id="${x.docId}" aria-label="Read all of ${esc(dd.name)}">Read all of it</button>`}<small>${esc([place, dd.date ? 'reviewed ' + day(dd.date) : 'no review date'].filter(Boolean).join(', '))}</small>${age(dd)}</p><blockquote class="excerpt">${top.length && p.cutStart ? esc(top[0]) + '\n' : ''}${p.cutStart ? '… ' : ''}${esc(p.before.replace(/^\[Page \d+\]\n?/gm, ''))}<mark>${esc(p.quote.replace(/\[Page \d+\]\n?/g, ''))}</mark>${esc(p.after.replace(/\[Page \d+\]\n?/g, ''))}${p.cutEnd ? ' …' : ''}</blockquote>`; }).join('');
  const why = f ? '' : s === 'check' ? d.why || (d.support ? 'The proof covers only part of the question.' : 'The second check is not done yet.') : s === 'noproof' && d.support === 'none' && good.length ? 'The quote does not prove the answer. ' + (d.why || '') : s === 'noproof' && d.quotes.length && !X.intact(q, docs) ? 'A document was changed or removed after this answer was drafted. Look for new proof under Documents used as proof.' : s === 'noproof' && d.lost ? d.why : '';
  return `<article id="art" data-state="${s}"><p class="qhead"><span class="pill state-${s}">${LABEL[s]}</span><span>Question ${q.n} of ${S.qs[m.id].length}${q.section ? ', ' + esc(q.section) : ''}${q.ref ? ', ' + esc(q.ref) : ''}</span></p><h2 class="quest" tabindex="-1">${esc(q.text)}</h2>
    ${re && !f ? `<p class="notice" style="margin-top:16px">${esc(re.by)} approved this answer for ${esc(re.from)} on ${esc(day(re.at))}${re.kind === 'proof' ? '' : ', without a document'}. Approve it again if it is still true.</p>` : ''}
    <div class="pair"><div><h3>Answer to the customer</h3>${busy ? '<p class="muted">Claude is still working on this one.</p>' : f ? `${f.choice ? `<p><strong>${esc(f.choice)}</strong></p>` : ''}<p class="msg ans">${esc(f.answer)}</p><p class="okby">${{ proof: f.partial ? 'Approved with partial proof' : 'Approved', vouched: 'Vouched for', notyet: 'Answered as not in place' }[f.kind]} by ${esc(f.by)} on ${esc(day(f.at))}</p><div class="actions"><button class="btn" data-do="next">Next question</button><button class="btn ghost" data-do="copyans">Copy</button><button class="link" data-do="undo">Take back</button></div>`
      : `${why ? `<p class="notice">${esc(why)}</p>` : ''}${q.options?.length ? field('f-choice', 'Choice', pick('f-choice', [['', 'Choose one'], ...q.options.map(o => [o, o])], ch)) : ''}${field('f-ans', 'Text', `<textarea id="f-ans" rows="6" maxlength="${X.LIMIT.answer}">${esc(ans)}</textarea>`, proofOk ? '' : 'There is no proof, so write what is true today.')}
        ${q.lostList ? '<p class="hint">The customer\'s file has fixed choices here that could not be read. Write one of them, word for word.</p>' : X.cutText(q) ? '<p class="hint">The customer\'s file has no room for this text. They will see only the choice, so it must be true on its own.</p>' : ''}<p class="hint" id="changed" role="status">${proofOk && changed(q, docs) ? CHANGED : ''}</p>
        ${m.by ? '' : field('f-by', 'Your name', `<input id="f-by" maxlength="80" autocomplete="name" value="${esc(S.byText ?? (m.example ? '' : [...S.list].sort((a, b) => (a.updated < b.updated ? 1 : -1)).find(x => x.by)?.by || ''))}">`, DEMO ? 'Any name will do. It stays on this page.' : 'It is stored with every answer you approve.')}
        <div class="actions">${proofOk ? '<button class="btn" data-do="approve" data-kind="proof">Approve <kbd>A</kbd></button><button class="btn ghost" data-do="approve" data-kind="notyet">Not in place yet</button>' : '<button class="btn" data-do="approve" data-kind="vouched">It is true, I vouch for it</button><button class="btn ghost" data-do="approve" data-kind="notyet">Not in place yet</button>'}</div>${m.by ? `<p class="hint">Approving as ${esc(m.by)}. <button class="link" data-do="rename">Change name</button></p>` : ''}`}</div>
    <div><h3>Proof in your documents</h3>${quotes || `<p class="muted">${X.stale(q, docs) ? 'The document was changed or removed, so the old proof no longer counts.' : busy || s === 'waiting' ? 'Not looked for yet.' : 'Nothing in your documents answers this question.'}</p>`}${X.gapOf(q, docs, m.lang) ? `<h3>What is missing</h3><p>${esc(X.gapOf(q, docs, m.lang).text)}</p>` : ''}</div></div>
    <div class="actions" style="margin-top:20px"><button class="btn ghost" data-do="prev" aria-label="Previous question">Previous</button>${f ? '' : '<button class="btn ghost" data-do="next">Next</button>'}</div></article>`;
}
function finish(ev) {
  const m = S.meta, cut = S.qs[m.id].filter(q => q.final && X.cutText(q)).length, c = [[ev.approved === ev.total, 'A person approved every answer', `${ev.approved} of ${ev.total}`], [!ev.gone, 'All proof is still in the documents', ev.gone ? `${ev.gone} missing` : ''], [ev.signed, 'A named person signed', ev.signed ? esc(m.signed.name) : '']];
  return `<div class="cols"><div><h2>Before it is final</h2><ul class="conds">${c.map(([ok, t, x]) => `<li class="${ok ? 'met' : ''}"><span role="img" aria-label="${ok ? 'Done' : 'Not done'}"></span><strong>${t}</strong><em>${x}</em></li>`).join('')}</ul>
      <div class="sign">${ev.signed ? `<p class="okby">Signed by ${esc(m.signed.name)} on ${esc(day(m.signed.at))}</p><br><button class="link" data-do="unsign">Remove the signature</button>` : ev.canSign ? `${field('f-sign', 'I have read the answers and they are true. Signed by', `<input id="f-sign" maxlength="80" value="${esc(m.by)}">`)}<button class="btn" data-do="sign">Sign</button>` : '<p style="margin:0">You can sign when the first two are done.</p>'}</div></div>
    <div><h2>Files</h2><p><strong>For the customer.</strong> ${m.source === 'xlsx' ? 'Their own Excel file' : 'A new Excel file'} with ${ev.approved - ev.gone === ev.total ? 'all answers' : `${plural(ev.approved - ev.gone, 'approved answer')}. The other ${ev.total - ev.approved + ev.gone} stay empty`}.${ev.gone ? ` ${ev.gone === 1 ? 'One is' : ev.gone + ' are'} held back because the proof was lost.` : ''}</p>${cut ? `<p class="notice">${plural(cut, 'answer')} ${cut === 1 ? 'goes' : 'go'} out as a choice only, because the customer's file has no room for the text. Send the text along if the choice does not tell the whole story.</p>` : ''}<label class="tick"><input type="checkbox" id="f-source" ${S.source ? 'checked' : ''}> Name the documents behind fully proven answers</label>
      ${downloads ? `<div class="actions"><button class="btn" data-do="dl-xlsx" ${ev.approved ? '' : 'disabled'}>Download the customer's file</button></div>` : '<p class="notice">Downloads are not available in this view. Use Copy on each answer instead.</p>'}
      <p style="margin-top:22px"><strong>For yourself.</strong> A report with every answer, its quote and what is missing.</p><div class="inline">${field('p-lang', 'Language', pick('p-lang', [['en', 'English'], ['da', 'Danish']], S.lang))}${downloads ? '<div class="actions"><button class="btn ghost" data-do="dl-html">Download the report</button></div>' : ''}</div>
      ${m.example ? '' : S.confirm === 'q' ? '<p>Delete this questionnaire, its answers and the customer\'s file?</p><div class="actions"><button class="btn ghost" data-do="noconfirm">Keep it</button><button class="btn" data-do="deleteq">Delete</button></div>' : '<button class="link" data-do="askdelq">Delete this questionnaire</button>'}</div></div>
    <h2 class="small">The report</h2><div class="paper" id="paper" tabindex="0" role="region" aria-label="Preview of the report"></div>`;
}
const reportHTML = () => XP_REPORT.build({ meta: S.meta, qs: S.qs[S.meta.id], docs: docsOf(S.meta), ev: evOf(S.meta), lang: S.lang });
function drawPaper() {
  const p = $('paper'); if (!p) return; const root = p.attachShadow({ mode: 'open' }), doc = new DOMParser().parseFromString(reportHTML(), 'text/html');
  root.innerHTML = '<style>:host{display:block;color-scheme:light}' + doc.querySelector('style').textContent.replace(/^\s*body\{/m, '.body{').replace('main,', '.main,') + '</style><div class="body">' + doc.body.innerHTML.replace('<main>', '<div class="main">').replace('</main>', '</div>') + '</div>';   // built by report.js, every value escaped
}
function move(by) {
  const l = S.qs[S.meta.id], i = l.findIndex(q => q.id === S.qid), docs = docsOf(S.meta), fits = q => S.filter === 'all' || X.state(q, docs) === S.filter;
  const to = by < 0 ? l.slice(0, i).reverse().find(fits) : l.slice(i + 1).find(fits) || l.slice(0, i).find(q => !q.final && fits(q));
  if (!to) return toast(by < 0 ? 'This is the first one.' : 'That was the last one.'); show(to.id);
}
function show(id) { S.qid = id; render(true); const h = main.querySelector('article h2'); h?.focus({ preventScroll: true }); $('art')?.scrollIntoView({ block: innerWidth <= 820 ? 'start' : 'nearest' }); main.querySelector('.rlist [aria-current]')?.scrollIntoView({ block: 'nearest' }); if (innerWidth > 820) $('art')?.scrollIntoView({ block: 'nearest' }); }
const dropSign = m => { if (m.signed) { m.signed = null; m.signU = now(); toast('The answers changed, so the signature was removed. Sign again when you are done.'); } };
async function approve(kind) {
  const m = S.meta, q = cur(); if (!q || q.final || (running(m) && !X.drafted(q))) return;
  const docs = docsOf(m), s = X.state(q, docs), off = X.offered(q, docs); if (kind === 'proof' && !['proven', 'check'].includes(s)) return;
  const t = S.typed[m.id + q.id], ans = String(t?.answer ?? off.answer).trim(), ch = t?.choice ?? off.choice, by = m.by || $('f-by')?.value.trim(), edit = kind === 'proof' && changed(q, docs);
  if (q.options?.length && !ch) { toast('Pick one of the customer\'s choices first.'); return $('f-choice')?.focus(); }
  if (!ans) { toast(kind === 'notyet' ? 'Write a short, honest answer first, such as what you plan to do and when.' : 'Write the answer first.'); return $('f-ans')?.focus(); }
  const from = t?.was || (off.answer ? { answer: off.answer, kind: q.draft.quotes.length ? 'proof' : q.draft.reused?.kind } : null);
  if (kind === 'notyet' && from && from.kind !== 'notyet') {      // a "yes" that was filled in, from a draft or from before, can never go out as "not in place"
    if (ans === from.answer.trim()) { toast('Change the text first, so that it says what is not in place.'); return $('f-ans')?.focus(); }
    if (q.options?.length && !t?.picked) { S.typed[m.id + q.id] = { ...t, answer: ans, choice: '' }; render(true); toast('Pick the choice that is true today.'); return $('f-choice')?.focus(); }
  }
  if (!by) { toast('Write your name first.'); return $('f-by')?.focus(); }
  if (kind === 'proof' && !m.example) {
    if (S.hold) return; S.hold = true; const same = await docsFresh([...new Set(q.draft.quotes.map(x => x.docId))]); S.hold = false;
    if (!same || q.final || X.state(q, docsOf(m)) !== s) { if (S.view === 'q' && S.meta === m) render(true); return toast(MOVED); }
  }
  S.byText = undefined; m.by = by; q.final = { answer: ans, choice: ch, kind: edit ? 'vouched' : kind, edited: edit, partial: kind === 'proof' && !edit && s === 'check', by, at: new Date().toISOString() }; m.updated = q.final.at; touch(q);
  delete S.typed[m.id + q.id]; dropSign(m); if (S.view === 'q' && S.meta === m) { render(true); if (cur() === q) main.querySelector('article [data-do=next]')?.focus({ preventScroll: true }); }
  if (m.example) return; const k = X.keyOf(q.text, m.lang), b = S.bank[k] = X.forBank(q, m);
  await saveOne(m, q); b.open = 1; try { await write(() => db.doc('bank/' + k).set(copy({ ...b, open: undefined }))); delete b.open; } catch (e) { lostSave(m); }
}
async function save(name, data) { try { await downloads.save({ filename: name, data }); } catch (e) { if (e?.code !== 'declined') toast('The file could not be saved here. Try again in a browser on a computer.'); } }
const slug = s => s.toLowerCase().replace(/æ/g, 'ae').replace(/ø/g, 'oe').replace(/å/g, 'aa').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'questionnaire';

/* ---------- to fix ---------- */
function fix() {
  const src = S.list.length ? S.list : [exNew.meta], items = src.flatMap(m => (S.qs[m.id] ? S.qs[m.id].map(q => [q, X.gapOf(q, docsOf(m), m.lang)]).filter(x => x[1]).map(([q, g]) => ({ id: q.id, n: q.n, ...g })) : m.gapList || []).map(g => ({ ...g, m, own: m.gaps?.[g.id] || {} })));
  const open = items.filter(i => !i.own.fixed).length;
  return `<section class="wrap head slim"><h1 tabindex="-1">To fix</h1><p class="lead">What your customers ask for and your documents cannot show yet. When you have put it in place, add the document and look again.</p></section>
    <section class="wrap">${notice()}${loadNote()}${S.list.length ? '' : '<p class="notice">This list comes from the made-up example.' + (DEMO ? '' : ' Your own takes its place when you have a questionnaire.') + '</p>'}
    ${src.filter(moved).map(m => `<p class="notice">A document behind ${esc(m.customer || m.name)} was changed, so this list may miss something. <button class="link" data-do="open" data-id="${esc(m.id)}">Open the questionnaire and look again</button></p>`).join('')}${items.length ? `<p class="muted">${open} open, ${items.length - open} fixed.</p>${downloads ? '<div class="actions"><button class="btn ghost" data-do="dl-fix">Download the list (CSV)</button></div>' : ''}${X.TOPICS.filter(t => items.some(i => i.topic === t)).map(t => `<h2 class="small">${esc(t)}</h2><ul class="fixes">${items.filter(i => i.topic === t).map(i => { const k = `${i.m.id}|${i.id}`; return `<li class="${i.own.fixed ? 'done' : ''}"><input type="checkbox" id="x-${esc(k)}" data-fixed="${esc(k)}" ${i.own.fixed ? 'checked' : ''} aria-label="Fixed: ${esc(i.text)}"><div><strong>${esc(i.text)}</strong><br><button class="link" data-do="openat" data-id="${esc(i.m.id)}" data-q="${esc(i.id)}">${esc(i.m.customer || i.m.name)}, question ${i.n}</button></div>${field('w-' + esc(k), 'Who does it', `<input id="w-${esc(k)}" data-owner="${esc(k)}" maxlength="80" value="${esc(i.own.owner || '')}">`)}</li>`; }).join('')}</ul>`).join('')}` : '<p class="muted">Nothing is missing. Draft a questionnaire to find out what customers still need to see.</p>'}</section>`;
}
const gapAt = key => { const [mid, id] = key.split('|'), m = metaOf(mid); return [m, ((m.gaps ||= {})[id] ||= {})]; };
const saveGap = async m => { if (m.example) return; if (!S.qs[m.id]) return quiet(saveMeta(m)); return saveMeta(m).catch(() => lostSave(m)); };

/* ---------- actions ---------- */
function leaveForm() {                                     // leaving the form never loses work without a way back
  const d = S.d; S.d = null; S.paste = false; if (!d?.sheets || S.busy) return; S.kept = d; toast('', 15000); $('toast').innerHTML = 'Your new questionnaire was not saved. <button class="link" data-do="restore">Open it again</button>';
}
const ACT = {
  home: () => { if (DEMO) { location.href = DEMO.home; return; } leaveForm(); S.req++; S.busy = ''; S.byText = undefined; go('list'); }, docs: () => { if (S.view === 'new') leaveForm(); S.req++; go('docs', { doc: null, paste: false }); }, fix: () => { if (S.view === 'new') leaveForm(); S.req++; go('fix'); },
  reload: async () => { if (S.job) return toast('Wait for the drafting to finish first.'); await loadAll(); render(); }, open: el => openQ(el.dataset.id), openat: el => openQ(el.dataset.id, el.dataset.q),
  new: () => go('new', { d: blank(), paste: false }), leave: () => ACT.home(), restore: () => { $('toast').hidden = true; if (S.kept) go('new', { d: S.kept }); },
  step: el => { const d = S.d, to = +el.dataset.i, p = to > d.step ? formProblem(d, to) : null; S.msg = ''; S.paste = false; S.formError = p ? p[1] : ''; d.step = p ? p[0] : to; render(); scrollTo(0, 0); (S.formError ? null : main.querySelector('h1'))?.focus({ preventScroll: true }); },
  pasteq: () => { S.paste = !S.paste; render(true); $('f-qtext')?.focus(); },
  usepasted: () => { const l = X.readLines($('f-qtext').value); if (!l.length) return toast('Paste at least one question.'); S.paste = false; const rows = l.map((x, i) => ({ r: i + 1, cells: x.ref ? { A: x.ref, B: x.text } : { B: x.text } })); useSheets(S.d, [{ name: 'Pasted questions', path: 'paste', rows }], 'paste', ''); Object.assign(S.d.maps.paste, { head: 0, q: 'B', a: 'C', c: 'D', id: 'A', on: true }); S.d.step = 1; render(); scrollTo(0, 0); main.querySelector('h1').focus({ preventScroll: true }); },
  create: el => createQ(!!el.dataset.run),
  pastedoc: () => { S.paste = !S.paste; S.msg = ''; render(true); $('f-pname')?.focus(); },
  addpasted: async () => { const name = $('f-pname').value.trim(), text = $('f-ptext').value; if (!name) { toast('Give the document a name.'); return $('f-pname').focus(); } if (!text.trim()) { toast('Paste the text first.'); return $('f-ptext').focus(); } S.paste = false; await importDocs([{ name, text }]); },
  viewdoc: el => go('docs', { doc: el.dataset.id }), askdel: el => { S.confirm = el.dataset.id; render(true); main.querySelector('[data-do=noconfirm]').focus(); }, askdelq: () => { if (running(S.meta)) return toast('Stop the drafting first.'); S.confirm = 'q'; render(true); main.querySelector('[data-do=noconfirm]').focus(); }, noconfirm: () => { S.confirm = ''; render(true); },
  deldoc: async el => { if (S.job) return toast('Wait for the drafting to finish first.'); const id = el.dataset.id; S.confirm = ''; try { await write(() => db.doc('docs/' + id).delete()); delete S.docs[id]; } catch (e) { /* the toast has said so */ } render(true); main.querySelector('h1').focus({ preventScroll: true }); },
  deleteq: async () => { const m = S.meta; S.confirm = ''; S.busy = 'Deleting'; render(); try { await removeQ(m); S.busy = ''; go('list'); toast('Deleted.'); } catch (e) { S.busy = ''; render(); } },
  draft: () => { if (canDraft(S.meta)) draft(S.meta); }, stop: () => { if (S.job) { S.job.stop = true; for (const c of S.job.ctls) c.abort(); } },
  redo: async () => { const m = S.meta; if (!canDraft(m)) return; const docs = docsOf(m); for (const q of S.qs[m.id]) if (!q.final && q.draft && ['noproof', 'check'].includes(X.state(q, docs))) { q.draft = null; q.fresh = true; touch(q); delete S.typed[m.id + q.id]; } S.useOpen = false; await quiet(saveQs(m, S.qs[m.id])); draft(m); },
  tab: el => { S.tab = el.dataset.tab; S.confirm = ''; render(true); $('t-' + S.tab).focus({ preventScroll: true }); }, goq: el => { S.tab = 'answers'; show(el.dataset.id); }, next: () => move(1), prev: () => move(-1),
  approve: el => approve(el.dataset.kind), rename: () => { S.meta.by = ''; render(true); $('f-by').focus(); },
  undo: async () => { const m = S.meta, q = cur(), f = q.final; if (X.stale(q, docsOf(m))) { q.draft = null; q.fresh = true; delete S.typed[m.id + q.id]; } else S.typed[m.id + q.id] = { answer: f.answer, choice: f.choice, was: { answer: f.answer, kind: f.kind } }; q.final = null; touch(q); dropSign(m); render(true); $('f-ans')?.focus(); if (m.example) return; const k = X.keyOf(q.text, m.lang), b = S.bank[k]; await saveOne(m, q); if (b?.qid === m.id) { delete S.bank[k]; await quiet(write(() => db.doc('bank/' + k).delete())); } },
  copyans: async () => { const f = cur().final; try { await navigator.clipboard.writeText([f.choice, f.answer].filter(Boolean).join('. ')); toast('Copied.'); } catch (e) { toast('Copying is blocked here. Select the text instead.'); } },
  sign: async () => { const n = $('f-sign').value.trim(), m = S.meta; if (!n) { toast('Write your name first.'); return $('f-sign').focus(); } if (!m.example && !(await docsFresh())) { render(true); return toast(MOVED); } if (!evOf(m).canSign) return; m.signed = { name: n, at: new Date().toISOString(), of: X.signOf(S.qs[m.id]) }; m.signU = now(); render(true); $('t-finish').focus({ preventScroll: true }); toast('Signed. Download the file and send it to your customer.'); try { await saveMeta(m); } catch (e) { lostSave(m); } },
  unsign: async () => { const m = S.meta; m.signed = null; m.signU = now(); render(true); $('t-finish').focus({ preventScroll: true }); try { await saveMeta(m); } catch (e) { lostSave(m); } },
  resave: async () => { const m = S.meta; try { await saveAll(m); toast('Saved.'); } catch (e) { lostSave(m); } },
  'dl-xlsx': async () => { const m = S.meta; if (!m.example && !(await docsFresh())) { render(true); return toast(MOVED); } try { const out = await F.fill(await loadFile(m), X.edits(m, S.qs[m.id], docsOf(m), S.source)); await save(`${m.fileName ? m.fileName.replace(/\.[^.]+$/, '') : slug((m.customer ? m.customer + ' ' : '') + m.name)}-${evOf(m).status === 'ready' ? 'answered' : 'draft'}.xlsx`, out); } catch (e) { toast(errText(e)); } },
  'dl-html': () => save(`${slug((S.meta.customer ? S.meta.customer + ' ' : '') + S.meta.name)}-proof-${S.lang}.html`, reportHTML()),
  'dl-fix': () => { const rows = [...main.querySelectorAll('.fixes li')].map(li => [li.closest('ul').previousElementSibling.textContent, li.querySelector('strong').textContent, li.querySelector('.link').textContent, li.querySelector('[data-owner]').value, li.querySelector('[data-fixed]').checked ? 'yes' : 'no']); save('to-fix.csv', X.toCSV([['topic', 'what is missing', 'asked by', 'who', 'fixed'], ...rows])); }
};
document.addEventListener('click', e => { const el = e.target.closest('[data-do]'); if (el && !el.disabled) { e.preventDefault(); ACT[el.dataset.do]?.(el); } });
document.addEventListener('toggle', e => { if (e.target.id === 'use') S.useOpen = e.target.open; }, true);
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.f && S.d) S.d[t.dataset.f] = t.value;
  if (t.id === 'f-by') S.byText = t.value;                 // a name being typed survives a redraw
  if (['f-ans', 'f-choice'].includes(t.id) && cur()) { const q = cur(), k = S.meta.id + q.id, docs = docsOf(S.meta), o = S.typed[k] || { ...X.offered(q, docs) }; o[t.id === 'f-ans' ? 'answer' : 'choice'] = t.value; if (t.id === 'f-choice') o.picked = true; S.typed[k] = o;
    if ($('changed')) $('changed').textContent = ['proven', 'check'].includes(X.state(q, docs)) && changed(q, docs) ? CHANGED : ''; }
});
document.addEventListener('change', async e => {
  const t = e.target, d = S.d;
  if (t.id === 'f-docs') { const l = [...t.files]; if (l.length) await importDocs(l); }
  else if (t.id === 'f-q') { if (t.files[0]) await readQuestionnaire(t.files[0]); }
  else if (t.dataset.sheet !== undefined) { const m = d.maps[d.sheets[+t.dataset.sheet].path]; if (t.dataset.row) m.flip[t.dataset.row] = t.checked; else { m[t.dataset.k] = ['on', 'over'].includes(t.dataset.k) ? t.checked : t.value; if (['q', 'a', 'over'].includes(t.dataset.k)) m.flip = {}; if (t.dataset.k === 'a') m.over = false; } const box = t.closest('.rowsel'), y = box?.scrollTop, id = t.id; render(true); if (box) $(id).closest('.rowsel').scrollTop = y; }
  else if (t.dataset.f === 'lang') render(true);
  else if (t.dataset.use) { const m = S.view === 'q' ? S.meta : d; if (S.view === 'q' && running(m)) { t.checked = !t.checked; return toast('Wait for the drafting to finish first.'); } m.docIds = t.checked ? [...new Set([...m.docIds, t.dataset.use])] : m.docIds.filter(i => i !== t.dataset.use); render(true); if (S.view === 'q') quiet(saveMeta(m)); }
  else if (t.dataset.docdate) { const x = S.docs[t.dataset.docdate]; x.date = t.value; quiet(write(() => db.doc('docs/' + x.id).set(copy(x)))); if (!t.value || +t.value.slice(0, 4) > 1999) render(true); }
  else if (t.dataset.fixed) { const [m, g] = gapAt(t.dataset.fixed); g.fixed = t.checked; g.u = now(); render(true); saveGap(m); }
  else if (t.dataset.owner) { const [m, g] = gapAt(t.dataset.owner); g.owner = t.value.trim(); g.u = now(); saveGap(m); }
  else if (t.id === 'p-filter') { S.filter = t.value; const docs = docsOf(S.meta), q = cur(); if (S.filter !== 'all' && q && X.state(q, docs) !== S.filter) S.qid = S.qs[S.meta.id].find(q => X.state(q, docs) === S.filter)?.id || S.qid; render(true); }
  else if (t.id === 'p-lang') { S.lang = t.value; render(true); }
  else if (t.id === 'f-source') S.source = t.checked;
});
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,textarea,select') || S.view !== 'q' || !S.qs[S.meta.id] || S.busy) return;
  const lr = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (e.target.getAttribute('role') === 'tab' && lr) { e.preventDefault(); return ACT.tab({ dataset: { tab: S.tab === 'answers' ? 'finish' : 'answers' } }); }
  if (S.tab !== 'answers') return;
  if (lr) { e.preventDefault(); move(lr); } else if (e.key.toLowerCase() === 'a' && !e.repeat && e.target.closest('#art')) { e.preventDefault(); approve('proof'); }   // only while the answer itself has focus
});
addEventListener('beforeunload', e => { if (S.job || S.unsaved.size) e.preventDefault(); });

addEventListener('focus', async () => { if (db && !S.job && !S.loading && !S.busy && !(await docsFresh()) && ['list', 'fix', 'q'].includes(S.view) && !S.busy) render(true); });

/* ---------- start ---------- */
async function start(kept) {
  if (DEMO) {
    downloads = { save: async f => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([f.data], { type: /\.html$/.test(f.filename) ? 'text/html' : /\.csv$/.test(f.filename) ? 'text/csv' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })); a.download = f.filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000); } };
    capsKnown = true; S.loading = false; await openQ('example', 'x10');
    scrollTo(0, 0); main.querySelector('h1')?.focus({ preventScroll: true }); return; // a visitor starts at the title and the example label
  }
  if (kept?.d) { S.d = kept.d; S.view = 'new'; }
  if (kept?.typed) S.typed = kept.typed;
  render(); const use = n => (window.claude?.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null));
  [db, sample, downloads] = await Promise.all([use('db'), use('sample'), use('downloads')]); capsKnown = true; await loadAll(); if (S.d && !S.d.docIds.length) S.d.docIds = Object.keys(S.docs); render(true);
}
window.claude?.hot?.snapshot?.(() => ({ d: S.view === 'new' ? S.d : null, typed: S.typed }));
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data);
window.XP_APP = { S };
}
