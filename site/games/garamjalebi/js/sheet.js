// SETTINGS AND CONTROLS: two boards that open from the first page and from the break. What is chosen is kept in the player's own browser
export const DEF = { gfx: 'auto', res: 1, vol: 1, look: 1, inv: false, fov: 0, shake: !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches, buzz: true, speed: true }
// how good the picture is, as a step of the quality ladder in main.js. auto moves on it by itself
export const GFX = { auto: -1, high: 0, medium: 2, low: 3, lowest: 4 }
const num = (v, a, b, d) => Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d
export const clean = (o) => { const q = { ...DEF, ...(o && typeof o === 'object' ? o : {}) }; return { gfx: Object.hasOwn(GFX, q.gfx) ? q.gfx : 'auto', res: num(q.res, .5, 1, 1), vol: num(q.vol, 0, 1, 1), look: num(q.look, .2, 2, 1), inv: q.inv === true, fov: num(q.fov, -8, 20, 0), shake: !!q.shake, buzz: q.buzz !== false, speed: q.speed !== false } }

const pct = (v) => Math.round(v * 100) + '%', k = (...a) => a.map((t) => `<kbd class="k">${t}</kbd>`).join('')
const FS = () => document.fullscreenElement || document.webkitFullscreenElement, can = () => document.fullscreenEnabled || document.webkitFullscreenEnabled
const row = (keys, text, more = '') => `<li><span>${keys}</span><p>${text}${more ? `<small>${more}</small>` : ''}</p></li>`
const MOUSE = '<svg class="mouse" viewBox="0 0 24 32" role="img" aria-label="Mouse"><rect x="2" y="2" width="20" height="28" rx="10"/><path d="M12 8v5"/></svg>'

export class Sheet {
  // o: opt, the settings. set(name), what to do after a change. base(), the field of view without a change. left(v), the side of the brake. closed(), after the board has gone
  constructor(el, o) {
    this.el = el; this.o = o; this.what = ''; this.rows = {}; const q = (s) => el.querySelector(s); this.q = q; const S = o.opt, body = q('#opts')
    const add = (id, tag, cls) => { const d = document.createElement(tag); d.className = 'opt ' + cls; d.dataset.id = id; body.append(d); return this.rows[id] = d }
    const pick = (id, name, list) => { const d = add(id, 'div', 'pick'); d.setAttribute('role', 'group'); d.setAttribute('aria-label', name); d.innerHTML = `<b>${name}</b><div></div>`; for (const [v, t] of list) { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { S[id] = v; this.paint(); o.set(id) }; b.dataset.v = v; d.lastChild.append(b) } d.paint = () => { for (const b of d.lastChild.children) b.setAttribute('aria-pressed', b.dataset.v === S[id]) } }
    const slide = (id, name, a, b, by, text) => { const d = add(id, 'label', 'slide'); d.innerHTML = `<b>${name}</b><input type="range" min="${a}" max="${b}" step="${by}"><output></output>`; const i = d.children[1]; i.oninput = () => { S[id] = +i.value; d.paint(); o.set(id) }; d.paint = () => { i.value = S[id]; const t = text(S[id]); d.children[2].textContent = t; i.setAttribute('aria-valuetext', t); i.style.setProperty('--p', (S[id] - a) / (b - a) * 100 + '%') } }
    const flip = (id, name, get, put, words = ['Off', 'On']) => { const d = add(id, 'button', 'flip'); d.innerHTML = `<b>${name}</b><span></span><i></i>`; d.setAttribute('role', 'switch'); d.onclick = () => put(!get()); d.paint = () => { const v = !!get(); d.setAttribute('aria-checked', v); d.children[1].textContent = words[+v] } }
    const mine = (id) => [() => S[id], (v) => { S[id] = v; this.paint(); o.set(id) }]
    pick('gfx', 'Graphics', [['auto', 'Auto'], ['high', 'High'], ['medium', 'Medium'], ['low', 'Low'], ['lowest', 'Lowest']])
    slide('res', 'Resolution', .5, 1, .05, pct); slide('vol', 'Sound volume', 0, 1, .05, pct); slide('fov', 'Field of view', -8, 20, 1, (v) => o.base() + v + '°'); slide('look', 'Look speed', .2, 2, .1, (v) => v.toFixed(1))
    flip('inv', 'Look up and down the other way', ...mine('inv')); flip('shake', 'Camera shake', ...mine('shake')); flip('buzz', 'Controller vibration', ...mine('buzz')); flip('speed', 'Show speed', ...mine('speed')); flip('left', 'Brake button', o.left, o.left, ['On the right', 'On the left'])
    flip('full', 'Full screen', FS, async (v) => { const e = document.documentElement; try { await (v ? (e.requestFullscreen || e.webkitRequestFullscreen).call(e) : (document.exitFullscreen || document.webkitExitFullscreen).call(document)) } catch { this.rows.full.children[1].textContent = 'Needs one click or touch' } }); for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, () => this.paint())
    q('#leave').onclick = () => this.close(); q('#reset').onclick = () => { Object.assign(S, DEF); o.left(false); this.paint(); for (const n in DEF) o.set(n) }
  }
  get open() { return !!this.what }
  paint() { for (const d of Object.values(this.rows)) d.paint() }
  // which rows make sense for what is in the player's hands. pad: the names of the controller's buttons, if one is in use
  hands(touch, pad, names) {
    const mouse = matchMedia('(any-pointer: fine)').matches, R = this.rows; R.inv.hidden = R.look.hidden = !mouse && !pad; R.buzz.hidden = !pad; R.left.hidden = !touch && !matchMedia('(any-pointer: coarse)').matches; R.full.hidden = !can()
    const li = (a, t) => `<span>${a}${t}</span>`
    this.q('#learn').innerHTML = (touch ? `<section><h3>On the road</h3><p>It rides by itself.</p><ul>${row('<em>Slide a thumb</em>', 'Steer')}${row('<em>Brake</em>', 'Hold to stop', 'Keep holding to go back')}${row('<em>Horn</em>', 'Animals and people make room')}</ul></section><section><h3>Any time</h3><ul>${row('<i class="two"></i>', 'Break')}${row('<em>Back to …</em>', 'In the break: from the last place')}</ul></section>`
      : `<section><h3>On the road</h3><ul>${row(k('W', '↑'), 'Ride')}${row(k('S', '↓'), 'Brake', 'Keep holding to go back')}${row(k('A', 'D', '←', '→'), 'Steer')}${row(k('Space'), 'Horn')}</ul></section><section><h3>Any time</h3><ul>${row(MOUSE, 'Look around', 'Hold the button and move')}${row(k('R'), 'Hold: back to the last place')}${row(k('P', 'Esc'), 'Break')}${row(k('M'), 'Sound on or off')}</ul></section>`)
      + `<section class="wide"><h3>Controller</h3><div class="keys">${li(names.gas, 'Ride')}${li(names.brake, 'Brake, back')}${li('<kbd>Left stick</kbd>', 'Steer')}${li('<kbd>Right stick</kbd>', 'Look around')}${li(names.back, 'Horn')}${li(names.make, 'Hold: last place')}${li(names.stop, 'Break')}${li(names.mute, 'Sound')}</div></section>`
  }
  show(what) {
    this.from = document.activeElement; this.what = what; const set = what === 'settings'; this.q('#opts').hidden = this.q('#reset').hidden = !set; this.q('#learn').hidden = set; this.q('h2').textContent = set ? 'Settings' : 'Controls'; this.paint(); this.el.hidden = false; document.body.classList.add('sheet'); this.el.scrollTop = 0; this.q('#leave').focus({ preventScroll: true })
  }
  close() { if (!this.what) return; this.what = ''; this.el.hidden = true; document.body.classList.remove('sheet'); this.from?.focus?.({ preventScroll: true }); this.o.closed() }
  // left and right on a slider or a switch. false: nothing to change there, so the focus moves
  nudge(e, d) {
    if (d !== 'left' && d !== 'right') return false; const s = d === 'right' ? 1 : -1
    if (e?.type === 'range') { e.value = +e.value + s * e.step; e.oninput(); return true }
    if (e?.getAttribute('role') === 'switch') { if ((e.getAttribute('aria-checked') === 'true') !== s > 0) e.click(); return true } return false
  }
}
