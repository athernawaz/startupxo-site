// AAKHRI FRAME: the pages, the hands on the cue, the camera and the clock. The rules are in rules.js, the balls in physics.js
import * as THREE from 'three'
import { photos, air, U } from './kit.js'
import { Picture } from './picture.js'
import { paint, artMat } from './art.js'
import { place, mirrorRoom } from './places.js'
import { Table, H, WIDE } from './table.js'
import { Crowd } from './crowd.js'
import { Match, GAMES, COLOUR } from './rules.js'
import { think } from './brain.js'
import { strike, step, copy, still, line, DT, MAX, MIN, TIP, LONGEST } from './physics.js'
import { Sound } from './sound.js'
import { Pad, next } from './pad.js'
const $ = (s) => document.querySelector(s), all = (s) => [...document.querySelectorAll(s)], clamp = (v, a, b) => Math.min(b, Math.max(a, v)), B = document.body, { sin, cos, PI, atan2, hypot, abs, sign } = Math, wrap = (a) => atan2(sin(a), cos(a))
// ---- what is chosen, and what is kept in this browser
const WHO = ['easy', 'medium', 'hard', 'two', 'three', 'four'], store = { game: 'century', long: 0, who: 'easy', place: 'club', won: 0, played: 0, best: 0, seen: 0 }
try { const o = JSON.parse(localStorage.getItem('aakhriframe') || '{}'); if (GAMES[o.game]) store.game = o.game; if (WHO.includes(o.who)) store.who = o.who; if (o.place === 'lane') store.place = 'lane'; store.long = o.long ? 1 : 0; for (const k of ['won', 'played', 'best', 'seen']) store[k] = Math.max(0, o[k] | 0) } catch { }
const save = () => { try { localStorage.setItem('aakhriframe', JSON.stringify(store)) } catch { } }
const phone = matchMedia('(pointer: coarse)').matches, small = phone && Math.min(screen.width, screen.height) < 820, sound = new Sound(), pad = new Pad()
let mode = 'home', phase = 'wait', m, table, spot, crowd, art, am, time = 0, input = phone ? 'touch' : 'keys', busy = false, turnNo = 0
let r; try { r = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: false, powerPreference: 'high-performance' }) } catch { $('#no').textContent = 'This game needs 3D graphics, which this browser has switched off. Try another browser.'; $('#load').hidden = true; throw new Error('no 3D') }
const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, .05, 160), pic = new Picture(r, sc, cam, small ? 1.6 : 1.75); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap
const bar = (k) => { $('#load i').style.width = k * 100 + '%' }, breath = () => new Promise((f) => setTimeout(f))
const aim = { angle: 0, power: .45, tip: { x: 0, y: 0 }, top: false, fine: 0, dirty: true, line: null }, shot = { s: null, t: 0, down: 0, pull: 0, plan: null, ev: [], pockets: {} }, dark = { on: false, left: 0, had: false }
const now = () => shot.w || m.w // the table as it is on the screen
const human = () => mode !== 'home' && m.me.level < 0, mine = () => mode === 'play' && human() && (phase === 'aim' || phase === 'place'), friends = () => m.players.filter((p) => p.level < 0).length
// ---- who plays
const REG = [['chotu', 'Chotu'], ['shani', 'Shani'], ['ustad', 'Ustad Jee']]
function crew(demo) {
  const w = store.who, n = { two: 2, three: 3, four: 4 }[w]; if (demo) return store.game === 'century' ? REG.map(([id, name], i) => ({ id, name, level: i })) : [1, 2].map((i) => ({ id: REG[i][0], name: REG[i][1], level: i }))
  if (n && (store.game === 'century' || n === 2)) return ['ali', 'billu', 'shani', 'ustad'].slice(0, n).map((id, i) => ({ id, name: `Player ${i + 1}`, level: -1 })); const you = { id: 'you', name: 'You', level: -1 }, lv = Math.min(2, WHO.indexOf(w)); if (store.game === 'century') return [you, ...REG.map(([id, name], i) => ({ id, name, level: [[0, 0, 0], [0, 1, 1], [1, 2, 2]][lv][i] }))]; return [you, { id: REG[lv][0], name: REG[lv][1], level: lv }]
}
// ---- a new game. demo: the regulars play while the first page is open
function fresh(demo) {
  const g = GAMES[store.game], old = store.place === 'lane'; if (WHO.indexOf(store.who) > 3 && store.game !== 'century') store.who = 'two'; const kind = `${g.table} ${store.place}`; turnNo++; shot.w = null
  const ps = crew(demo); m = new Match(store.game, ps, { length: g.lengths[store.long], roll: old ? .024 : .019, lean: old ? [.016, -.02] : [0, 0], start: demo ? 1 : store.game === 'century' || ps[1].level < 0 ? 0 : store.played % 2 })
  if (kind !== fresh.kind) { crowd?.free(); spot?.free(); table?.free(); table = new Table(sc, m.T, { old, small, wood: old ? '#5a2f1c' : '#201512', felt: old ? [30, 98, 62] : [22, 108, 50] }); spot = place(store.place, sc, m.T, { art: am, small }); crowd = new Crowd(sc, spot, small); fresh.kind = kind }
  table.T = m.T; table.set(m.w); Object.assign(aim, { power: .45, top: false, dirty: true }); aim.tip.x = aim.tip.y = 0; dark.on = dark.had = false; shot.ev = []; view.v = null; begin()
}
// ---- one turn: put the white down if need be, aim, shoot, wait, count
function begin() {
  phase = 'wait'; shot.t = 0; shot.down = shot.pull = 0; shot.plan = null; const c = m.cue, me = ++turnNo; aim.dirty = true; if (!m.hand || !human()) { const on = nearby(c); aim.angle = on ? atan2(on.y - c.y, on.x - c.x) : 0 } else aim.angle = 0
  if (human()) { phase = m.hand ? 'place' : 'aim'; aim.tip.x = aim.tip.y = 0; dot(); teach() } else { phase = 'think'; think(m, m.me.level, { breathe: breath }).then((s) => { if (me !== turnNo) return; shot.plan = s; aim.from = aim.angle }) } plates(); buttons()
}
// the first ball to look at: the nearest one, but not one that lies right beside the white
const nearby = (c) => { const d = (b) => { const l = hypot(b.x - c.x, b.y - c.y); return l < .5 ? l + 9 : l }; return [...m.on()].sort((a, b) => d(a) - d(b))[0] }
const speedOf = (p) => MIN + (MAX - MIN) * p ** 1.55
function shoot(s) { if (phase === 'roll') return; shot.s = s; phase = 'roll'; shot.t = 0; shot.acc = 0; shot.ev = []; shot.pockets = {}; shot.from = [m.cue.x, m.cue.y]; shot.w = copy(m.w); shot.w.t = 0; strike(shot.w.balls[0], s.angle, s.speed, s.tip, m.R); shot.tip = { ...s.tip }; table.help.hide(); sound.event('cue', s.speed / MAX); pad.shake(s.speed / MAX * .5, .3, 60); hint(''); buttons(); store.seen = Math.max(store.seen, mode === 'play' && human() ? 1 : 0) }
const fire = () => { if (!mine() || phase !== 'aim') return; shoot({ angle: aim.angle, speed: speedOf(Math.max(.02, aim.power)), tip: { ...aim.tip } }) }, here = () => { if (phase !== 'place') return; phase = 'aim'; aim.dirty = true; const c = m.cue, on = nearby(c); if (on) aim.angle = atan2(on.y - c.y, on.x - c.x); sound.event('tap'); teach(); buttons() }
function roll(dt) {
  shot.t += dt; let d = Math.min(dt, .05) * (shot.t > 7 ? 2.4 : 1); shot.acc += d; while (shot.acc >= DT) { shot.acc -= DT; const k = shot.ev.length; step(shot.w, DT, shot.ev); for (const e of shot.ev.slice(k)) { if (e.type === 'click') sound.ball(e.speed); else if (e.type === 'rail') sound.event('rail', clamp(e.speed / 3, .05, 1)); else { shot.pockets[e.id] = m.T.pockets[e.pocket]; sound.event('pot'); pad.shake(.2, .5, 90); if (e.id !== 'c') crowd.feel('smile', 1.2) } } if (still(shot.w)) break }
  if (still(shot.w) || shot.w.t > LONGEST) { phase = 'count'; shot.t = 0 }
}
const HOW = { white: 'The white ball went in', miss: 'The white ball touched nothing', first: 'Touched the wrong ball first', wrong: 'The wrong ball went in' }
function count() {
  const p = m.me, r = m.settle(shot.ev, shot.w), you = p.level < 0, name = you && friends() === 1 ? '' : p.name + ': ', big = r.win >= 5 || m.run >= 12; phase = 'wait'; shot.ev = []; shot.w = null
  if (mode === 'home') { crowd.feel(r.foul ? 'wince' : r.win ? 'whee' : 'gasp', 1.6, null); if (m.over) return later(() => fresh(true), 2500); return begin() }
  if (r.foul) { const to = m.game === 'pool' ? 'The next player puts the white ball anywhere' : m.game === 'snooker' ? `${r.lose} points to ${m.players[1 - r.who].name === 'You' ? 'you' : m.players[1 - r.who].name}` : `${name ? '' : 'You lose '}${name ? 'Minus ' : ''}${r.lose} points`; pop(name + 'Foul', `${HOW[r.foul]}. ${to}`); sound.event('foul'); crowd.feel(you ? 'wince' : 'laugh', 2) }
  else if (r.safe) { pop(name ? p.name + ' is safe' : 'You are safe!', `${p.score} points. No chai to pay`); sound.event('safe'); sound.event('clap'); crowd.feel('whee', 2.6) }
  else if (r.set) { pop(name + (r.set === 'solid' ? 'Full balls' : 'Striped balls'), r.set === 'solid' ? 'Numbers 1 to 7, then the 8' : 'Numbers 9 to 15, then the 8'); sound.event('good') }
  else if (r.win) { if (m.game !== 'pool') pop(`${name}+${r.win}`, m.run > r.win ? `Break ${m.run}` : COLOUR[r.hit][0].toUpperCase() + COLOUR[r.hit].slice(1)); sound.event('good'); if (big) sound.event('clap'); crowd.feel(big ? 'whee' : 'laugh', big ? 2.4 : 1.6) } else { crowd.feel('gasp', 1.1); if (r.again) pop('All square', 'The black comes back. Next point wins') }
  if (friends() === 1) store.best = Math.max(store.best, m.game === 'pool' ? 0 : m.players.find((q) => q.level < 0).best)
  if (m.over || friends() === 1 && m.players.find((q) => q.level < 0).safe) { later(finish, 1700); plates(); return }
  if (!dark.had && !r.stay && m.shots > 6 && Math.random() < .16) lights(false); else if (dark.on && --dark.left <= 0) lights(true); if (friends() > 1 && !r.stay && !r.foul) pop(m.me.name, 'Your turn at the table'); const gap = r.win || r.foul || r.set ? 900 : 350; plates(); later(begin, gap)
}
let clock = []; const later = (f, ms) => { const n = turnNo; clock.push({ f: () => n === turnNo && f(), t: ms / 1000 }) }
// load shedding: the electricity goes for a few shots, then the generator comes
function lights(on) { dark.on = !on; if (!on) { dark.had = true; dark.left = 3; pop('Load shedding!', 'The electricity is gone. Somebody starts the generator'); sound.event('off'); crowd.feel('gasp', 2) } else { pop('Light!', 'The generator runs'); sound.event('on'); crowd.feel('whee', 2) } }
// ---- pages
const open = (k) => { mode = k; B.className = `${input} ${k}`; $('#home').hidden = k !== 'home'; $('#hud').hidden = k === 'home'; $('#menu').hidden = k !== 'pause' && k !== 'end'; pad.fresh(); keys.clear(); drag = null; buttons() }
const focus = (b) => { if (input !== 'touch') b?.focus({ preventScroll: true }) }
const ROWS = {
  game: [['century', 'سنچری', 'Century'], ['snooker', 'سنوکر', 'Snooker'], ['pool', 'پول', 'Pool']],
  place: [['club', 'کلب', 'Market club'], ['lane', 'بازار', 'Bazaar street']] }
const ABOUT = { century: () => `Every ball comes back. First to ${GAMES.century.lengths[store.long]} is safe. The last one pays for the chai.`, snooker: () => `${GAMES.snooker.lengths[store.long]} reds. Red, colour, red, colour. Most points wins.`, pool: () => 'Full or striped, then the 8. Pot the 8 too early and you lose.' }
function cards() {
  const pick = (row, k, a, b, on) => `<button data-row="${row}" data-k="${k}" aria-pressed="${on}">${a ? `<span lang="ur" dir="rtl">${a}</span>` : ''}<b>${b}</b></button>`, L = GAMES[store.game].lengths, c = store.game === 'century'
  $('#games').innerHTML = ROWS.game.map(([k, u, e]) => pick('game', k, u, e, k === store.game)).join(''); $('#places').innerHTML = ROWS.place.map(([k, u, e]) => pick('place', k, '', e, k === store.place)).join('')
  $('#who').innerHTML = [['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard'], ['two', c ? '2 friends' : 'A friend'], ...(c ? [['three', '3 friends'], ['four', '4 friends']] : [])].map(([k, t]) => pick('who', k, '', t, k === store.who)).join('')
  $('#long').hidden = !L.length; $('#lenrow').hidden = !L.length; $('#long').innerHTML = L.map((n, i) => pick('long', i, '', c ? `To ${n}` : `${n} reds`, i === store.long)).join(''); $('#about').textContent = ABOUT[store.game](); const n = pad.names; $('#with').innerHTML = `<span><kbd>${pad.sony ? 'L' : 'LS'}</kbd> Aim</span><span><kbd>↑</kbd><kbd>↓</kbd> Power</span><span>${n.ok} Shoot</span>`; $('#rec').textContent = store.played ? `You won ${store.won} of ${store.played}${store.best ? `. Best break ${store.best}` : ''}` : ''
}
function choose(row, k) { store[row] = row === 'long' ? +k : k; if (row === 'game') store.long = 0; if (row !== 'who') fresh(true); if (WHO.indexOf(store.who) > 3 && store.game !== 'century') store.who = 'two'; save(); cards(); focus($(`[data-row=${row}][data-k="${k}"]`)) }
function toHome() { clock = []; open('home'); fresh(true); cards(); sound.hold(false); sound.music(1); focus($('#go')) }
function start() { clock = []; sound.start(); sound.hold(false); sound.music(2); open('play'); fresh(false); save(); pop(m.game === 'century' ? 'Century' : m.game === 'snooker' ? 'Snooker' : 'Pool', m.me.name === 'You' ? 'You start' : `${m.me.name} starts`); wake() }
function rest() { if (mode !== 'play') return; open('pause'); setTimeout(() => mode === 'pause' && sound.hold(true), 200); page('Chai break', ABOUT[store.game](), [['on', 'Play on', 1], ['again', 'Start again'], ...(m.game === 'snooker' && friends() === 1 && m.shots > 3 ? [['give', 'Shake hands']] : []), ['home', 'First page']]) }
function on() { sound.hold(false); open('play'); last = 0; plates(); teach() }
function finish() {
  const me = m.players.findIndex((p) => p.level < 0), solo = friends() === 1; let head, sub, won
  if (solo) { const q = m.players[me]; won = m.game === 'century' ? q.safe > 0 : m.winner === me; store.played++; if (won) store.won++; save() }
  const last = m.over ? m.loser : m.players.map((p, i) => [p.safe ? 1e9 : p.score, i]).sort((a, b) => a[0] - b[0])[0][1], who = m.players[last].name
  if (solo) { head = won ? m.game === 'century' ? 'You are safe!' : 'You win!' : 'You pay'; sub = won ? m.over ? `${who} brings the chai.` : `${who} is last with ${m.players[last].score} points and brings the chai.` : 'The loser brings the chai. Two sugars for everybody.' } else { head = `${m.players[m.winner].name} wins`; sub = `${who} brings the chai.` }
  open('end'); sound.event(solo && !won ? 'lose' : 'win'); crowd.feel(solo && !won ? 'laugh' : 'whee', 4); page(head, sub, [['again', 'Play again', 1], ['home', 'First page']]); buttons()
}
function page(head, sub, acts) { $('#say').textContent = head; $('#sub').textContent = sub; $('#sum').innerHTML = m.players.map((p) => `<li><span>${p.name}</span>${m.game === 'pool' ? `<em>${p.set ? p.set === 'solid' ? 'Full' : 'Striped' : ''}</em><b>${p.score}</b>` : `<em>best break ${p.best}</em><b>${p.score}</b>`}</li>`).join(''); $('#acts').innerHTML = acts.map(([k, t, x]) => `<button data-do="${k}"${x ? ' class="main"' : ''}>${t}</button>`).join(''); focus($('#acts .main')) }
const DO = { on, again: start, home: toHome, give: () => { const me = m.players.findIndex((p) => p.level < 0); m.over = true; m.loser = me; m.winner = 1 - me; clock = []; turnNo++; phase = 'wait'; sound.hold(false); finish() } }
const silent = () => all('.sound').forEach((b) => { b.classList.toggle('off', sound.off); b.setAttribute('aria-label', sound.off ? 'Sound is off' : 'Sound is on') }), flip = () => { sound.start(); sound.mute(!sound.off); silent() }
document.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.matches('.sound')) return flip(); sound.start(); sound.event('tap'); if (b.id === 'go') start(); else if (b.id === 'stop') rest(); else if (b.id === 'view') turn(); else if (b.id === 'here') here(); else if (b.dataset.row) choose(b.dataset.row, b.dataset.k); else if (b.dataset.do) DO[b.dataset.do]() })
// ---- what the page shows while they play
const esc = (s) => s, swatch = (v) => `<i class="b b${v}"></i>`
function plates() {
  if (mode === 'home') return; $('#plates').innerHTML = m.players.map((p, i) => `<li class="${i === m.turn && !m.over ? 'on' : ''}${p.safe ? ' safe' : ''}"><span>${p.name}</span><b>${m.game === 'pool' ? p.set ? m.left(p.set) || '8' : '' : p.score}</b>${m.game === 'century' ? `<u style="transform:scaleX(${clamp(p.score / m.length, 0, 1)})"></u>` : ''}${m.game === 'pool' && p.set ? `<em>${p.set === 'solid' ? 'full left' : 'striped left'}</em>` : p.safe ? '<em>safe</em>' : ''}</li>`).join('')
  const on = m.game === 'snooker' ? m.need === 'red' ? swatch(1) + 'Red' : m.need === 'colour' ? [2, 3, 4, 5, 6, 7].map(swatch).join('') + 'Any colour' : swatch(m.low()) + COLOUR[m.low()] : m.game === 'century' ? `First to ${m.length} is safe` : ''; $('#need').innerHTML = on
  spot.board.write(m.game === 'century' ? `Century, to ${m.length}` : m.game === 'snooker' ? 'Frame' : 'Pool', m.players.map((p, i) => [p.name, p.safe ? 'safe' : m.game === 'pool' ? p.score : p.score, i === m.turn]))
}
function buttons() { const a = mine(); B.classList.toggle('aim', a && phase === 'aim'); B.classList.toggle('place', a && phase === 'place'); $('#view b').textContent = aim.top ? 'Cue' : 'Top'; $('#view').setAttribute('aria-label', aim.top ? 'Look along the cue' : 'Look from above'); $('#view kbd').innerHTML = input === 'pad' ? (pad.sony ? '□' : 'X') : 'V'; $('#here kbd').innerHTML = input === 'pad' ? (pad.sony ? '✕' : 'A') : 'Space' }
const pop = (a, b) => { $('#pop').innerHTML = `<div><b>${esc(a)}</b>${b ? `<span>${b}</span>` : ''}</div>` }, hint = (h) => { const t = $('#tip'); if (h) t.innerHTML = h; t.classList.toggle('on', !!h) }
const how = (t, k, p) => input === 'touch' ? t : input === 'pad' ? p : k
function teach() { if (!mine()) return hint(''); if (phase === 'place') return hint(how('Drag the white ball to where you want it', 'Drag the white ball, or move it with the arrows', 'Move the white ball with the left stick')); if (store.seen && m.shots > 1) return hint(''); hint(how('Drag left or right to aim. Pull the bar down and let go to shoot', 'Drag to aim, or <kbd>←</kbd> <kbd>→</kbd>. Pull the bar and let go, or <kbd>↑</kbd> <kbd>↓</kbd> and <kbd>Space</kbd>', `Aim with the left stick, <kbd>↑</kbd> <kbd>↓</kbd> power, ${pad.names.ok} shoots`)) }
const turn = () => { aim.top = !aim.top; buttons() }
function dot() { $('#spin i').style.transform = `translate(${aim.tip.x / TIP * 24}px, ${-aim.tip.y / TIP * 24}px)`; aim.dirty = true }
function bars() { $('#pow i').style.transform = `scaleY(${aim.power.toFixed(3)})`; $('#pow').setAttribute('aria-valuenow', Math.round(aim.power * 100)) }
// ---- hands. What was used last decides what the page shows
const keys = new Set(), use = (k) => { if (k !== input) { input = k; B.classList.remove('touch', 'keys', 'pad'); B.classList.add(k); buttons(); teach(); if (mode === 'home') { const f = document.activeElement?.dataset; cards(); if (f?.row) focus($(`[data-row=${f.row}][data-k="${f.k}"]`)) } } }
const PAGE = () => mode === 'home' ? '#home button, #home footer a' : '#menu button', MAIN = () => mode === 'home' ? $('#go') : $('#acts .main'), list = () => all(PAGE()).filter((b) => b.offsetParent), go = (d) => { const l = list(), f = l.includes(document.activeElement) ? document.activeElement : null; (f ? next(f, d, l) : MAIN())?.focus({ preventScroll: true }) }, back = () => { if (mode === 'pause') on(); else if (mode === 'end') toHome() }
addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey || B.classList.contains('loading')) return; if (e.code === 'KeyM') { if (!e.repeat) flip(); return } use('keys'); if (mode === 'play') { if (/^(Arrow|Space|Enter|Key[WASD])/.test(e.code)) e.preventDefault(); keys.add(e.code); if (e.repeat) return; if (e.code === 'Space' || e.code === 'Enter') phase === 'place' ? here() : fire(); else if (e.code === 'KeyV') turn(); else if (e.code === 'KeyX') { aim.tip.x = aim.tip.y = 0; dot() } else if (e.code === 'Escape' || e.code === 'KeyP') rest(); return } const d = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.code]; if (d) { go(d); e.preventDefault() } else if (e.code === 'Escape' && !e.repeat) back(); else if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat && !list().includes(document.activeElement)) { e.preventDefault(); MAIN()?.click() } })
addEventListener('keyup', (e) => keys.delete(e.code)); addEventListener('blur', () => keys.clear()); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (mode === 'play') rest(); else sound.hold(true) } else if (mode !== 'pause') sound.hold(false) })
const ray = new THREE.Raycaster(), P2 = new THREE.Vector2(), flat = new THREE.Plane(new THREE.Vector3(0, 1, 0), -H - .026), hitAt = new THREE.Vector3(), point = (e) => { P2.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(P2, cam); return ray.ray.intersectPlane(flat, hitAt) ? [hitAt.x + m.T.L / 2, m.T.W / 2 - hitAt.z] : null }
let drag = null; const canvas = $('#c'), onCue = (q) => q && hypot(q[0] - m.cue.x, q[1] - m.cue.y) < .13
const moveWhite = (x, y) => { const [a, b] = m.nearest(x, y); m.cue.x = a; m.cue.y = b; aim.dirty = true }
addEventListener('pointerdown', (e) => { sound.start(); if (e.pointerType !== 'mouse') use('touch'); else if (input !== 'keys') use('keys') }, true)
canvas.addEventListener('pointerdown', (e) => { if (!mine() || drag) return; canvas.setPointerCapture(e.pointerId); const q = point(e); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, q, far: 0, ball: phase === 'place' || m.hand && onCue(q), cx: m.cue.x, cy: m.cue.y } })
canvas.addEventListener('pointermove', (e) => { if (!drag || drag.id !== e.pointerId || !mine()) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.far = Math.max(drag.far, hypot(e.clientX - drag.x0, e.clientY - drag.y0)); const q = point(e)
  if (drag.ball) { if (q && drag.q) moveWhite(drag.cx + q[0] - drag.q[0], drag.cy + q[1] - drag.q[1]) } else if (drag.far > 4) { if (aim.top) { if (q && drag.p) { const c = m.cue, a = atan2(drag.p[1] - c.y, drag.p[0] - c.x), b = atan2(q[1] - c.y, q[0] - c.x); aim.angle += wrap(b - a) * .6; aim.dirty = true } } else { const k = .0011 * clamp(abs(dx) / 5, .3, 1.9) * (innerWidth < 600 ? 1.25 : 1); aim.angle -= dx * k; aim.dirty = true } } drag.p = q; drag.x = e.clientX; drag.y = e.clientY })
for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, (e) => { if (!drag || drag.id !== e.pointerId) return; const d = drag; drag = null; if (n === 'pointerup' && d.far < 6 && !d.ball && mine() && phase === 'aim') { const q = point(e); if (q && !onCue(q) && q[0] > -.2 && q[0] < m.T.L + .2 && q[1] > -.2 && q[1] < m.T.W + .2) { aim.to = atan2(q[1] - m.cue.y, q[0] - m.cue.x) } } })
// the bar: pull down and let go. Moving back to the top takes the shot back
{ const el = $('#pow'); let id = null, y0 = 0; const val = (e) => clamp((e.clientY - y0) / (el.clientHeight * .86), 0, 1); el.addEventListener('pointerdown', (e) => { if (!mine() || phase !== 'aim') return; id = e.pointerId; el.setPointerCapture(id); y0 = Math.min(e.clientY, el.getBoundingClientRect().top + el.clientHeight * .25); aim.power = val(e); aim.pulling = true; bars() }); el.addEventListener('pointermove', (e) => { if (e.pointerId === id) { aim.power = val(e); bars() } }); for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, (e) => { if (e.pointerId !== id) return; id = null; aim.pulling = false; if (n === 'pointerup' && aim.power > .05) fire(); aim.power = .45; bars() }) }
{ const el = $('#spin'); let id = null; const set = (e) => { const q = el.getBoundingClientRect(); let x = (e.clientX - q.left - q.width / 2) / (q.width * .36), y = -(e.clientY - q.top - q.height / 2) / (q.height * .36); const d = hypot(x, y); if (d > 1) { x /= d; y /= d } if (d < .16) x = y = 0; aim.tip.x = x * TIP; aim.tip.y = y * TIP; dot() }; el.addEventListener('pointerdown', (e) => { if (!mine()) return; id = e.pointerId; el.setPointerCapture(id); set(e) }); el.addEventListener('pointermove', (e) => { if (e.pointerId === id) set(e) }); for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => { id = null }) }
addEventListener('wheel', (e) => { if (mine() && phase === 'aim') { aim.power = clamp(aim.power + sign(e.deltaY) * .03, .03, 1); bars() } }, { passive: true }); for (const n of ['contextmenu', 'gesturestart']) addEventListener(n, (e) => e.preventDefault())
function hands(dt) {
  pad.read(dt); if (pad.used) use('pad'); pad.on = input === 'pad' && pad.i >= 0; if (pad.lost && mode === 'play') rest(); if (pad.hits.includes(3)) flip()
  if (mode !== 'play') { if (pad.go) go(pad.go); if (pad.hits.includes(0)) { sound.start(); const a = document.activeElement; (list().includes(a) ? a : MAIN())?.click() } else if (pad.hits.includes(1)) back(); else if (pad.hits.includes(9) && mode === 'pause') on(); return }
  if (pad.hits.includes(9)) return rest(); if (pad.hits.includes(2)) turn(); if (!mine()) return; if (pad.hits.includes(0)) return phase === 'place' ? here() : fire()
  const p = input === 'pad' ? pad.pad : null, ax = (i) => { const v = p?.axes[i] || 0; return abs(v) < .14 ? 0 : sign(v) * ((abs(v) - .14) / .86) ** 2 }, dn = (i) => p?.buttons[i]?.pressed ? 1 : 0, key = (c) => keys.has(c) ? 1 : 0, x = key('ArrowRight') - key('ArrowLeft') + (p ? ax(0) + .25 * (dn(15) - dn(14)) : 0), y = key('ArrowUp') - key('ArrowDown') + (p ? dn(12) - dn(13) - ax(1) * (phase === 'place') : 0)
  if (phase === 'place') { if (x || y) { const a = aim.top ? innerHeight > innerWidth ? PI / 2 : 0 : aim.angle + PI / 2, c = m.cue, f = aim.top && innerHeight <= innerWidth ? [x, y] : [y, -x]; void a; moveWhite(c.x + f[0] * dt * .35, c.y + f[1] * dt * .35) } return }
  if (x) { aim.fine = Math.min(1, aim.fine + dt * .9); aim.angle -= x * dt * (key('ShiftLeft') || key('ShiftRight') ? .05 : p ? .9 : .04 + .8 * aim.fine ** 2); aim.to = null; aim.dirty = true } else aim.fine = 0; if (y) { aim.power = clamp(aim.power + y * dt * .55, .03, 1); bars() }
  const sx = key('KeyD') - key('KeyA') + (p ? ax(2) : 0), sy = key('KeyW') - key('KeyS') + (p ? -ax(3) : 0); if (sx || sy) { let a = aim.tip.x + sx * dt * .7, b = aim.tip.y + sy * dt * .7; const d = hypot(a, b); if (d > TIP) { a *= TIP / d; b *= TIP / d } aim.tip.x = a; aim.tip.y = b; dot() } if (p && (dn(11) || dn(4))) { aim.tip.x = aim.tip.y = 0; dot() }
}
let lock = null; const wake = async () => { try { lock ??= await navigator.wakeLock?.request('screen'); lock?.addEventListener('release', () => { lock = null }) } catch { } }
// ---- the camera
const view = { v: null, l: new THREE.Vector3(), f: 50, u: new THREE.Vector3(0, 1, 0) }, TV = new THREE.Vector3(), TL = new THREE.Vector3(), TU = new THREE.Vector3(), X = (x) => x - m.T.L / 2, Z = (y) => m.T.W / 2 - y; let home = 0
function camera(dt) {
  const tall = innerHeight > innerWidth, low = innerHeight < 480, c = now().balls[0], T = m.T, asp = innerWidth / innerHeight; let f = 50, k = 3.2, top = false; TU.set(0, 1, 0); const box = spot.view
  if (mode === 'home' || mode === 'end') { home += dt; const a = (mode === 'home' ? -2.45 : -2.6) + .32 * sin(home * .11), d = tall ? 2.75 : 2.5; TV.set(cos(a) * d * 1.18, 1.72 + .1 * sin(home * .17), sin(a) * d * .86); TL.set(tall ? .5 : .3, tall ? .55 : low ? .72 : .62, tall ? .1 : .25); f = tall ? 66 : 50; k = 1.4 }
  else if (aim.top && (mine() || phase === 'roll' && human())) { top = true; f = 52; const w = (tall ? T.W : T.L) + 2 * WIDE + (tall ? .5 : .8), w1 = low ? (T.L + 2 * WIDE) * 1.36 : w, h = (tall ? T.L : T.W) + 2 * WIDE + (tall ? 1.25 : low ? .28 : .5), t = Math.tan(f * PI / 360); TV.set(0, H + Math.max(h / 2 / t, w1 / 2 / t / asp), 0); TL.set(0, H, 0); tall ? (TU.set(1, 0, 0), TV.x = TL.x = -.2, TV.z = TL.z = .17) : TU.set(0, 0, -1); k = 7 }
  else if (mine()) { const dx = cos(aim.angle), dz = -sin(aim.angle), d = tall ? 1.35 : 1.12, h = tall ? .88 : low ? .56 : .6; TV.set(X(c.x) - dx * d, H + h, Z(c.y) - dz * d); const a = tall ? .62 : .72; TL.set(X(c.x) + dx * a, H - .02, Z(c.y) + dz * a); f = tall ? 62 : 52; k = 9 }
  else if (phase === 'roll' && human()) { const [x, y] = shot.from, dx = cos(shot.s.angle), dz = -sin(shot.s.angle); TV.set(X(x) - dx * (tall ? 1.7 : 1.3), H + (tall ? 1.35 : .98), Z(y) - dz * (tall ? 1.7 : 1.3)); TL.set(X(c.x) * .35 + (X(x) + dx * 1.1) * .65, H - .05, Z(c.y) * .35 + (Z(y) + dz * 1.1) * .65); f = tall ? 64 : 54; k = 2.2 }
  else { if (phase === 'down' && !camera.set) { camera.set = true; const a = shot.plan.angle; camera.end = cos(a) < 0 ? -1 : 1; camera.side = Z(c.y) + sin(a) * 1.2 > 0 ? -1 : 1 } else if (phase !== 'down' && phase !== 'roll') camera.set = false
    const s = camera.side ??= 1, e = camera.end ??= -1; TV.set(e * (T.L / 2 + (tall ? .95 : .55)), H + (tall ? 1.35 : 1.0), s * (tall ? .5 : .95)); TL.set(-e * (tall ? .25 : .12), H - .05, -.08 * s); f = tall ? 68 : 56; k = 2.4 }
  if (!top) { TV.x = clamp(TV.x, ...box.x); TV.z = clamp(TV.z, ...box.z); TV.y = Math.min(TV.y, box.y) } if (view.top && !top && !mine()) view.v = null; view.top = top; const first = !view.v, e = first ? 1 : 1 - Math.exp(-dt * k); if (first) { view.v = TV.clone(); view.l.copy(TL); view.u.copy(TU); view.f = f } view.v.lerp(TV, e); view.l.lerp(TL, e); view.u.lerp(TU, Math.min(1, e * 1.6)).normalize(); view.f += (f - view.f) * e; cam.position.copy(view.v); cam.up.copy(view.u); cam.lookAt(view.l); if (cam.fov !== view.f) { cam.fov = view.f; cam.updateProjectionMatrix() }
  const high = view.v.y > 2.05 || top; for (const o of spot.high) o.visible = !high
}
// ---- every picture
function move(dt) {
  time += dt; U.time.value = time; for (const c of clock) c.t -= dt; const due = clock.filter((c) => c.t <= 0); clock = clock.filter((c) => c.t > 0); for (const c of due) c.f()
  if (aim.to != null) { const d = wrap(aim.to - aim.angle); aim.angle += d * Math.min(1, dt * 9); aim.dirty = true; if (abs(d) < .0006) { aim.angle = aim.to; aim.to = null } }
  if (phase === 'roll') roll(dt); else if (phase === 'count') { shot.t += dt; if (shot.t > .25) count() }
  else if (phase === 'think') { shot.t += dt; if (shot.plan && shot.t > .7) { phase = 'down'; shot.t = 0 } } else if (phase === 'down') { const s = shot.plan, t = shot.t += dt, a = clamp(t / .9, 0, 1), e = a * a * (3 - 2 * a); aim.angle = aim.from + wrap(s.angle - aim.from) * e + (t < 1.5 ? .006 * sin(t * 5) * e : 0); shot.down = clamp(t / .5, 0, 1); const P = .08 + .26 * s.speed / MAX; shot.pull = t < 1.2 ? .05 + .03 * sin(t * 9) : t < 1.75 ? .05 + P * sin((t - 1.2) / .55 * PI / 2) : Math.max(0, (.05 + P) * (1 - (t - 1.75) / .09)); if (t > 1.84) { aim.angle = s.angle; shoot(s) } }
}
function draw(dt) {
  const c = now().balls[0], me = mine(); camera(dt); spot.tick(dt, time, !dark.on); table.show(now(), dt, shot.pockets)
  if (me) { if (aim.dirty) { aim.dirty = false; aim.line = line(m.w, { angle: aim.angle, speed: speedOf(.5), tip: aim.tip }) } const lv = Math.max(...m.players.map((p) => p.level)); table.help.show(phase === 'aim' ? aim.line : null, [.8, .45, .2][lv] ?? .5, m.game === 'century' ? [] : m.on(), time); phase === 'aim' ? table.aim(c.x, c.y, aim.angle, aim.tip, aim.pulling ? .03 + .3 * aim.power : .035 + .012 * sin(time * 2)) : table.cue.visible = false }
  else { table.help.hide(); if (phase === 'down') table.aim(c.x, c.y, aim.angle, shot.plan.tip, shot.pull); else if (phase === 'roll' && shot.t < .45) table.aim(shot.from[0], shot.from[1], shot.s.angle, shot.tip, -.05 - .02 * sin(shot.t * 9)); else table.cue.visible = false }
  const who = phase === 'think' || phase === 'down' || phase === 'roll' && shot.t < .7 || phase === 'count' ? m.turn : -1, others = m.players.map((p, i) => ({ id: p.id === 'ali' ? 'billu' : p.id, plays: i === who && p.level >= 0, h: p.level < 0 && (i === m.turn || p.id === 'you') })).filter((o) => !o.h), s = shot.s, bent = phase === 'down' ? { x: c.x, y: c.y, angle: aim.angle, pull: shot.pull, down: shot.down } : phase === 'think' ? { x: c.x, y: c.y, angle: aim.angle, pull: 0, down: 0 } : s && shot.from ? { x: shot.from[0], y: shot.from[1], angle: s.angle, pull: 0, down: 1 } : null
  spot.calm = mode === 'home' || mode === 'end'; crowd.update(dt, time, { others, ball: { x: X(c.x), z: Z(c.y) }, shot: bent, cam: cam.position, T: m.T }); pic.mat.uniforms.uLight.value = 1.08; pic.draw(); sound.around(mode === 'pause' ? 0 : spot.ambience, !dark.on, me || phase === 'down')
}
const q = { n: 0, t: 0, good: 0 }; function quality(ms) { if (document.hidden || window.STILL) return; q.n++; q.t += Math.min(ms, 120); if (q.n < 40) return; const a = q.t / q.n; q.n = q.t = 0; if (a > 21 && pic.share > .5) pic.size(Math.max(.5, pic.share - (a > 33 ? .18 : .09))); else if (a < 15 && pic.share < 1 && ++q.good > 8) { q.good = 0; pic.size(Math.min(1, pic.share + .06)) } }
let last = 0; function frame(t) { requestAnimationFrame(frame); const ms = last ? t - last : 16; last = t; const dt = Math.min(.05, ms / 1000); hands(dt); if (mode !== 'pause') move(dt); if (!window.STILL) { draw(mode === 'pause' ? 0 : dt); quality(ms) } }
addEventListener('resize', () => { pic.size(); view.v = null })
;(async () => {
  try {
    let n = 0; const tick = () => bar(++n / 11); await Promise.all([photos(!small, tick), document.fonts.load("40px Rakkas", 'سنوکر').then(tick), document.fonts.load("800 40px 'Baloo 2'", 'A1').then(tick)]); art = paint(); tick(); am = artMat(art, air); sc.environment = mirrorRoom(r); pic.size(small ? .85 : 1); B.classList.remove('loading'); toHome(); silent(); bars(); draw(.01); window.G = { get m() { return m }, get mode() { return mode }, get phase() { return phase }, set phase(v) { phase = v }, aim, shot, store, move, draw, hands, pic, cam, view, camera, sound, pad, dark, lights, start, rest, finish, fresh, choose, here, fire, toHome, crowd, r, get table() { return table }, get spot() { return spot }, begin, plates, think }; window.READY = true; requestAnimationFrame(frame)
  } catch (e) { console.error(e); $('#no').textContent = 'Something did not load. Check the connection and open the page again.'; $('#load').hidden = true }
})()
