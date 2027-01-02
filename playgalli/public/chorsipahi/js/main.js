// CHOR SIPAHI. The picture, the camera, the controls and the screens. What may happen is decided in rules.js
import * as THREE from 'three'
import { LANE, ROOF, COACH, POWER, LOOT, PLACES, placeAt, speed, Course, front, runner, push, step, again, plan } from './rules.js'
import { Kit, U, photos } from './kit.js'
import { plants } from './plants.js'
import { sky } from './sky.js'
import { trains, props } from './models.js'
import { World, board } from './world.js'
import { Line } from './line.js'
import { actors, beasts } from './actors.js'
import { Fx } from './fx.js'
import { Sound } from './sound.js'
import { Picture } from './picture.js'
import { Pad, next } from './pad.js'
import { save, keep, job, times, count, check, close, link, dare } from './book.js'
import { ICON } from './icons.js'

const $ = (q) => document.querySelector(q), Q = new URLSearchParams(location.search), MAN = Q.has('man'), fmt = (n) => Math.floor(n).toLocaleString('en-GB'), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k
let TOUCH = matchMedia('(pointer: coarse)').matches || Q.has('touch'), steps = 0; const tick = () => { steps++; $('#load i').style.width = Math.min(100, steps / 21 * 100) + '%' }, rest = () => new Promise((ok) => setTimeout(ok))
const renderer = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: false, powerPreference: 'high-performance' }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 1, .15, 1600), picture = new Picture(renderer, scene, camera, TOUCH ? 2 : 1.5), sound = new Sound()
const muted = () => { for (const q of document.querySelectorAll('.sound')) { q.classList.toggle('off', sound.off); q.setAttribute('aria-pressed', !sound.off) } Tunes.paint(sound.off) }; muted()
try { await main() } catch (e) { console.error(e); $('#wait p').textContent = 'The game could not start here. Reload the page, or try a newer browser.'; $('#load').hidden = true }

async function main() {
  const big = !TOUCH && renderer.capabilities.maxTextureSize >= 8192; await Promise.all([photos(big, tick), document.fonts.load('40px Rakkas', 'چور Aa').catch(() => {})])
  const sk = await sky(scene, renderer, tick), [pl, B] = await Promise.all([plants(tick), beasts()]), things = props(); tick(); await rest(); const tr = trains(); tick(); await rest()
  const world = new World(scene, board(), pl, B); for (const j of world.jobs) { j(); tick(); await rest() } world.landmarks()
  const line = new Line(scene, tr, things), { thief, cop, big: kite, stars, carried, carry, drop } = await actors(scene, things, B), fx = new Fx(scene); tick()
  const lamp = new THREE.PointLight(0xffe0b0, 0, 14, 1.4); scene.add(lamp)
  const ctl = new Pad(), eye = new THREE.Vector3(), aim = new THREE.Vector3(), e1 = new THREE.Vector3(), a1 = new THREE.Vector3()
  let mode = 'home', course = new Course(7), p = runner(save.loot), time = 0, sync = 0, shake = 0, turn = 0, floorY = 0, sky0 = save.runs % 3, run = {}, paid = new Set(), used = false, pick = LOOT.findIndex((l) => l.k === save.loot), challenge = dare(Q.get('run')), against = null, place = '', note = 0, endAt = 0, copS = 0, copX = 0, stumbleT = 0, met = new Set(), camX = 0, roll = 0, hush = 0, seed = 1
  const body = (c) => { document.body.className = [c, TOUCH ? 'touch' : '', ctl.on ? 'pad' : ''].join(' ') }

  // ---- what happens
  const HIT = { crate: [.1, .5], cart: [.1, .8], low: [.2, .5], bar: [.2, 1.4] }
  function event([k, a, b]) {
    if (k === 'coin') { const q = a; fx.play('coin', q.lane * LANE, q.y + .1, -q.s - .2); run.coins = p.coins; sound.event('coin'); pop('#rs') }
    else if (k === 'jump') { run.jump = (run.jump || 0) + 1; sound.event('jump'); fx.play('dust', p.x, p.y + .1, -p.s) } else if (k === 'slide') { run.slide = (run.slide || 0) + 1; sound.event('slide') } else if (k === 'side') sound.event('side')
    else if (k === 'land') { sound.event('land', a); if (a < -8) fx.play('dust', p.x, p.y + .1, -p.s - .2); if (a < -16) shake = Math.max(shake, .25) }
    else if (k === 'stumble') { shake = .7; stumbleT = .7; run.from = p.s; sound.event('stumble'); ctl.on && ctl.shake(.6, .8, 220); const q = a ? a.lane * LANE : p.x - Math.sign(p.x - camX || 1) * .9; fx.play(a ? 'dust' : 'spark', q, p.y + .8, -p.s - .4); if (a) fx.hit(a, line, things); say(b === 'side' ? 'You brushed the train. He is close!' : 'Careful, he is close!') }
    else if (k === 'kick') { shake = .5; sound.event('kick'); fx.hit(a, line, things); fx.play('dust', a.lane * LANE, .8, -a.a); say('The goat kicked it away') }
    else if (k === 'gift') { const g = a.k; run.gift = (run.gift || 0) + 1; run[g] = (run[g] || 0) + 1; sound.event('gift'); fx.play('gift', p.x, p.y + 1, -p.s - 1); ctl.on && ctl.shake(.2, .4, 160); say({ magnet: 'Magnet: the rupees come to you', khussa: 'Khussa: you jump much higher', chai: 'Chai: every metre counts twice', patang: 'Patang: up into the air' }[g], 2) }
    else if (k === 'crash') { shake = 1; sound.event('crash'); ctl.on && ctl.shake(1, .8, 420); fx.play('spark', p.x, p.y + 1.1, -p.s - .5); fx.play('dust', p.x, p.y + .2, -p.s); over() } else if (k === 'caught') { shake = .5; sound.event('caught'); ctl.on && ctl.shake(.8, .6, 320); if (a) fx.hit(a, line, things); over() }
    else if (k === 'edge') { shake = Math.max(shake, .12) }
  }
  const say = (t, long = 1.6) => { const n = $('#note'); n.textContent = t; n.classList.add('on'); note = long }, pop = (q) => { const n = $(q); n.classList.remove('hit'); void n.offsetWidth; n.classList.add('hit') }
  const all = () => p.score * times() + p.coins

  // ---- screens
  function home() {
    mode = 'home'; course = new Course(7); p = runner(save.loot); body('home'); for (const q of ['#hud', '#menu']) $(q).hidden = true; $('#home').hidden = false; sound.music(false); sound.rumble(0, 0); fx.clear(); sky0 = save.runs % 3; turn = 0; sync = 0; stars.visible = false; copS = -7; copX = -3.4; choose(pick, true); jobs('#jobs'); $('#best').textContent = save.best ? 'Best ' + fmt(save.best) : ''
    $('#beat').hidden = !challenge; if (challenge) $('#beat').textContent = `A friend dares you: beat ${fmt(challenge.score)} on the same tracks`; focus()
  }
  function choose(i, quiet) {
    pick = (i + LOOT.length) % LOOT.length; const l = LOOT[pick], own = save.own.includes(l.k); if (own) { save.loot = l.k; keep() } carry(l.k); p.loot = l.k; $('#plate strong').innerHTML = `<span lang="ur" dir="rtl">${l.ur}</span> ${l.name}`; $('#plate p').textContent = l.say; $('#dots').innerHTML = LOOT.map((_, j) => `<b class="${j === pick ? 'y' : ''}"></b>`).join(''); $('#purse').textContent = fmt(save.rs)
    const g = $('#go'); g.classList.toggle('buy', !own); g.disabled = !own && save.rs < l.cost; g.innerHTML = own ? '<b lang="ur" dir="rtl">بھاگ</b><span>Bhaag! Run</span>' : save.rs >= l.cost ? `<span>Take it for Rs ${fmt(l.cost)}</span>` : `<span>Rs ${fmt(l.cost)}</span><small>You have Rs ${fmt(save.rs)}</small>`; if (!quiet) { sound.start(); sound.event('tap') }
  }
  const jobs = (q) => { $(q).innerHTML = save.jobs.map((i) => { const [, n, t] = job(i), c = paid.has(i) ? n : count(i, mode === 'end' ? run : null); return `<li class="${c >= n ? 'y' : ''}"><span>${t}</span><em>${c >= n ? 'Done' : `${fmt(c)} / ${fmt(n)}`}</em></li>` }).join(''); document.querySelectorAll('.times').forEach((n) => { n.textContent = '×' + times() }) }
  function go() {
    const l = LOOT[pick]; if (!save.own.includes(l.k)) { if (save.rs < l.cost) return; save.rs -= l.cost; save.own.push(l.k); sound.start(); sound.event('buy'); choose(pick, true); keep(); return } begin()
  }
  function begin() {
    sound.start(); fx.physics(); against = challenge; seed = against ? against.seed : 1 + Math.floor(Math.random() * 2 ** 30); course = new Course(seed); course.more(260); p = runner(save.loot); carry(save.loot); run = { from: 0 }; paid = new Set(); used = false; met = new Set(); place = ''; if (mode !== 'home') turn = 1; mode = 'play'; stars.visible = false; fx.clear(); save.runs++; keep(); body('play'); $('#home').hidden = $('#menu').hidden = true; $('#hud').hidden = false; $('#target').textContent = against ? 'Beat ' + fmt(against.score) : ''; copS = -2.4; copX = -1.2; stumbleT = 0; camX = 0; floorY = 0; sound.music(true); sound.whistle(3); ctl.fresh(); show = {}; hint()
  }
  const lock = () => ctl.fresh()
  function over() { $('#hud').classList.remove('danger'); mode = 'fall'; endAt = time + 1.5; sound.music(false); sound.rumble(0, 0); body('fall') }
  function end() {
    const s = all(), new_ = s > save.best && save.best > 0; mode = 'end'; run.coins = p.coins; $('#hud').hidden = true; $('#menu').hidden = false; $('#menu').className = 'end'; body('end'); lock(); const won = against && s > against.score
    $('#say').textContent = p.dead === 'caught' ? 'Pakra gaya!' : 'Oye! That was a train'; $('#sub').textContent = against ? (won ? `You beat your friend's ${fmt(against.score)}` : `${fmt(against.score - s + 1)} points short of your friend`) : new_ ? 'Your best run so far' : save.best ? `Best ${fmt(Math.max(save.best, s))}` : 'The sipahi got his man this time'
    $('#sum').innerHTML = `<div><b>${fmt(s)}</b><span>points</span></div><div><b>${fmt(p.s)}</b><span>metres</span></div><div><b>${fmt(p.coins)}</b><span>rupees</span></div>`; $('#sum').hidden = false; jobs('#jobs2'); const can = !used && save.rs + p.coins >= 100 && p.s > 150
    buttons([can && ['on', 'Keep running <small>Rs 100, once</small>', on], ['again', 'Run again', () => { bank(); begin() }, 'main'], ['dare', 'Challenge a friend', share], ['home', 'Start page', () => { bank(); home() }]]); banked = false; focus()
  }
  let banked = true; function bank() { if (banked) return; banked = true; const s = all(); save.rs += p.coins; save.best = Math.max(save.best, Math.floor(s)); save.far = Math.max(save.far, Math.floor(p.s)); close(run, paid); if (against && s > against.score) challenge = null }
  function on() { used = true; banked = true; save.rs += p.coins - 100; const had = p.coins; p.coins = 0; run.had = (run.had || 0) + had; keep(); again(p, course); p.near = 0; p.lane = Math.round(p.x / LANE); p.x = p.lane * LANE; if (p.y > ROOF - .2) p.y = ROOF; else p.y = 0; p.air = false; p.vy = 0; p.score += had / times(); course.things = course.things.filter((t) => !t.hit); mode = 'play'; stars.visible = false; copS = p.s - 9; $('#menu').hidden = true; $('#hud').hidden = false; body('play'); sound.music(true); ctl.fresh() }
  async function share() { const u = link(seed, all(), save.loot), b = $('#b-dare'), t = `I ran ${fmt(all())} points in Chor Sipahi. Same tracks, your turn:`; sound.event('tap'); try { if (navigator.share && TOUCH) { await navigator.share({ text: t, url: u }); return } await navigator.clipboard.writeText(t + ' ' + u); b.textContent = 'Link copied' } catch (e) { if (e?.name === 'AbortError') return; let n = $('#link'); if (!n) { n = document.createElement('input'); n.id = 'link'; n.readOnly = true; b.after(n) } n.value = u; n.focus(); n.select() } }
  const buttons = (list) => { $('#acts').innerHTML = ''; for (const q of list) { if (!q) continue; const b = document.createElement('button'); b.id = 'b-' + q[0]; b.innerHTML = q[1]; if (q[3]) b.className = q[3]; b.onclick = q[2]; $('#acts').append(b) } }
  function pause() { if (mode !== 'play') return; mode = 'pause'; sound.hold(true); body('pause'); $('#menu').hidden = false; $('#menu').className = 'pause'; $('#say').textContent = 'Short break'; $('#sub').textContent = `${placeAt(p.s).name}, ${fmt(p.s)} m`; $('#sum').hidden = true; jobs('#jobs2'); buttons([['on', 'Run on', resume, 'main'], ['again', 'Start again', () => { sound.hold(false); begin() }], ['home', 'Start page', () => { sound.hold(false); home() }]]); lock(); focus() }
  function resume() { if (mode !== 'pause') return; mode = 'play'; last = 0; hush = .25; sound.hold(false); $('#menu').hidden = true; body('play'); ctl.fresh() }

  // ---- hints on the first runs, while running
  let show = {}; const HOW = () => ctl.on ? { side: 'Left stick or arrows: change track', up: `${ctl.names.ok} Jump`, down: `${ctl.names.back} Duck` } : TOUCH ? { side: 'Swipe left or right', up: 'Swipe up to jump', down: 'Swipe down to duck' } : { side: '<kbd>←</kbd> <kbd>→</kbd> Change track', up: '<kbd>↑</kbd> Jump', down: '<kbd>↓</kbd> Duck' }
  function hint() { const s = p.s, w = mode !== 'play' || against || save.seen.how > 1 ? '' : s < 45 ? 'side' : s > 62 && s < 88 ? 'up' : s > 94 && s < 118 ? 'down' : ''; if (w !== show.w) { show.w = w; $('#how').innerHTML = w ? HOW()[w] : ''; $('#how').hidden = !w; if (s > 118 && !show.ok) { show.ok = true; save.seen.how = (save.seen.how || 0) + 1 } } }

  // ---- hands: whatever was used last
  const hand = (t) => { if (TOUCH !== t) { TOUCH = t; document.body.classList.toggle('touch', t); show.w = 0 } }, act = (k) => { if (mode === 'play' && !hush) push(p, k) }
  let down = null; const ui = (e) => e.target.closest?.('button, a, input')
  addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') hand(true); if (ctl.on) offPad(); if (!ui(e)) { down = { id: e.pointerId, x: e.clientX, y: e.clientY }; if (mode === 'play') e.preventDefault() } if (mode === 'play') sound.start() })
  addEventListener('pointermove', (e) => { if (!down || e.pointerId !== down.id) return; const dx = e.clientX - down.x, dy = e.clientY - down.y, far = mode === 'play' ? 22 : 40; if (Math.max(Math.abs(dx), Math.abs(dy)) < far) return; const side = Math.abs(dx) > Math.abs(dy); if (mode === 'home') { if (side && down.y < $('#board').getBoundingClientRect().top + innerHeight * (innerHeight < 480 ? 1 : 0)) choose(pick + (dx < 0 ? 1 : -1)); down = null; return } if (mode === 'play' && !down.did) { act(side ? dx < 0 ? 'left' : 'right' : dy < 0 ? 'up' : 'down'); down.did = side ? dx < 0 ? 'left' : 'right' : dy < 0 ? 'up' : 'down'; down.x = e.clientX; down.y = e.clientY } else if (down.did) { const d = side ? dx < 0 ? 'left' : 'right' : dy < 0 ? 'up' : 'down'; if (d !== down.did && Math.max(Math.abs(dx), Math.abs(dy)) > 30) { act(d); down.did = d } down.x = e.clientX; down.y = e.clientY } })
  for (const k of ['pointerup', 'pointercancel']) addEventListener(k, (e) => { if (down?.id === e.pointerId) down = null }); addEventListener('contextmenu', (e) => e.preventDefault()); document.addEventListener('touchmove', (e) => { if (mode === 'play') e.preventDefault() }, { passive: false })
  const KEY = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', Space: 'up', ArrowDown: 'down', KeyS: 'down' }
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return; const k = KEY[e.code]; if (e.code !== 'Tab') hand(false); if (ctl.on) offPad(); if (e.code === 'KeyM') return mute()
    if (mode === 'play') { if (k) { e.preventDefault(); if (!e.repeat) act(k) } else if (e.code === 'Escape' || e.code === 'KeyP') pause(); return } if (mode === 'pause' && (e.code === 'Escape' || e.code === 'KeyP')) return resume()
    if (e.target.tagName === 'INPUT') return; if (mode === 'home') { if (k === 'left' || k === 'right') { e.preventDefault(); choose(pick + (k === 'left' ? -1 : 1)) } else if ((e.code === 'Enter' || e.code === 'Space') && !e.target.closest?.('button, a')) { e.preventDefault(); go() } } else if (k === 'up' && e.code !== 'Space' || k === 'down') { e.preventDefault(); walk(k) }
  })
  const list = () => [...document.querySelectorAll(mode === 'home' ? '#home button:not(:disabled), #home a' : '#menu button')].filter((b) => b.offsetParent), walk = (d) => { const l = list(), f = l.includes(document.activeElement) ? document.activeElement : null; next(f, d, l)?.focus() }, focus = () => { if (!TOUCH || ctl.on) (mode === 'home' ? $('#go') : $('#acts .main'))?.focus({ preventScroll: true }) }
  const offPad = () => { ctl.on = false; document.body.classList.remove('pad'); show.w = 0 }, mute = () => { sound.start(); sound.mute(Tunes.turn(sound.off)); muted() }; for (const q of document.querySelectorAll('.sound')) q.onclick = mute
  function pad(dt) {
    const was = ctl.dir; ctl.read(dt); if (ctl.lost) { offPad(); pause() } if (!ctl.used) return; if (!ctl.on) { ctl.on = true; document.body.classList.add('pad'); show.w = 0; if (mode !== 'play') { focus(); keys() } } const h = (n) => ctl.hits.includes(n); if (h(3)) mute()
    if (mode === 'play') { if (ctl.dir && ctl.dir !== was) act(ctl.dir); if (h(0) || h(7)) act('up'); if (h(1) || h(6)) act('down'); if (h(4)) act('left'); if (h(5)) act('right'); if (h(9)) pause(); return }
    if (mode === 'fall') return; if (ctl.go) { if (mode === 'home' && (ctl.go === 'left' || ctl.go === 'right') && !/side/.test(document.activeElement?.dataset.nav || '')) choose(pick + (ctl.go === 'left' ? -1 : 1)); else walk(ctl.go) } if (mode === 'home') { if (h(4)) choose(pick - 1); if (h(5)) choose(pick + 1) } if (h(0)) { const l = list(), f = document.activeElement; (l.includes(f) ? f : mode === 'home' ? $('#go') : $('#acts .main'))?.click() } else if (h(1) || h(9)) { if (mode === 'pause') resume(); else if (mode === 'end' && h(1)) $('#b-home')?.click() }
  }
  const keys = () => { $('#with').innerHTML = `<span>${ctl.names.ok} Choose</span><span>${ctl.names.back} Back</span><span>${ctl.names.mute} Sound</span>` }
  $('#prev').onclick = () => choose(pick - 1); $('#next').onclick = () => choose(pick + 1); $('#go').onclick = go; $('#stop').onclick = pause; document.addEventListener('visibilitychange', () => { if (document.hidden) pause() }); addEventListener('blur', () => { if (!MAN) pause() })

  // ---- one picture
  const bends = (s) => { U.bend.value.set(.00013 * Math.sin(s / 210) + .00009 * Math.sin(s / 83 + 2), -.00021, 0) }
  function actorsMove(dt) {
    const over = mode === 'fall' || mode === 'end' || mode === 'pause' && p.dead, v = mode === 'play' ? p.v : 0, lean = clamp((p.lane * LANE - p.x) * .1, -.3, .3), T = thief, C = cop
    let pose = 'stand', o = {}; if (mode === 'play' || mode === 'pause') { pose = p.patang > 0 ? 'fly' : stumbleT > 0 ? 'trip' : p.slide > 0 ? 'slide' : p.air ? 'tuck' : 'run'; if (p.slide > 0) o = { fast: 24 }; if (p.loot === 'patang' && p.air && p.vy < 0) pose = 'fly' } else if (over) pose = p.dead === 'crash' ? 'sit' : 'ears'; if (pose === 'ears' || pose === 'sit') o = { fast: 8, shiver: pose === 'ears' ? 1 : 0 }
    if (mode === 'home') { o = { look: .55 * Math.sin(time * .8) + .1 } } T.move(dt, pose, v, lean, o); kite.visible = p.patang > 0 || p.loot === 'patang' && pose === 'fly'; if (p.loot === 'patang') carried.visible = !kite.visible; kite.scale.setScalar(p.patang > 0 ? 2.5 : 1.6); kite.position.y = p.patang > 0 ? 2.85 : 2.5; kite.rotation.z = .1 * Math.sin(time * 2.3) - lean
    const back = mode === 'fall' || mode === 'end'; T.g.position.set(p.x, p.y, -p.s + (back && p.dead === 'crash' ? .9 : 0)); const face = mode === 'home' ? Math.PI : Math.PI + (p.x - p.lane * LANE) * .16; T.g.rotation.y += ((back ? .25 * (p.x > 1 ? -1 : 1) : face) - T.g.rotation.y) * Math.min(1, dt * 12 + (mode === 'home' ? 1 : 0)); drop(back && time > endAt - 1.25); stars.visible = back && p.dead === 'crash'; stars.rotation.y = time * 3
    // the sipahi: right behind at the start and after a stumble, and there at once when the run is over
    const near = p.near, sleepy = mode === 'home'; let cp = 'run', oc = {}, want = p.s - (near > 0 ? 2.1 + 9 * Math.max(0, 1.1 - near) : 13), wx = p.x * .8 + (p.x > 1 ? -1.1 : 1.1)
    if (sleepy) { cp = 'hip'; copS = innerHeight > innerWidth ? -6.6 : -6.2; copX = innerHeight > innerWidth ? -1.9 : -3.5; oc = { look: -.8 + .3 * Math.sin(time * .6) } } else if (back) { want = p.s - (p.dead === 'crash' ? .5 : .2); wx = p.x + (p.x > 1 ? -.95 : .95); const d = Math.hypot(want - copS, wx - copX); cp = d > .5 ? 'run' : endAt - time > .2 ? 'grab' : 'hip' } if (mode === 'pause') cp = C.last || 'run'
    if (!sleepy && mode !== 'pause') { copS = copS + clamp(want - copS, -dt * 30, dt * (v + (back || near > 0 ? 16 : 4))); if (mode === 'play') copS = Math.max(copS, p.s - 14); copX += (wx - copX) * Math.min(1, dt * 5) } C.last = cp; const roof = back ? p.y : copFloor(copS, copX); C.y = mix(C.y ?? 0, roof, Math.min(1, dt * 12)); C.g.visible = sleepy || copS > p.s - 12.5 || back; C.g.position.set(copX, C.y, -copS)
    C.move(dt, cp, v + 2, 0, { wild: 1.1, ...oc, more: (A) => { if (cp === 'run') { A.armR[0] = -2.4 + .35 * Math.sin(time * 9); A.armR[2] = -.25; A.foreR[0] = -.5 } else if (cp === 'hip') { A.foreR[0] += .3 * Math.sin(time * 5) } } }); C.g.rotation.y = sleepy ? Math.PI * .72 : back && cp === 'hip' ? (copX > p.x ? -.5 : .5) : back && cp === 'grab' ? (copX > p.x ? -1.5 : 1.5) : Math.PI
  }
  function copFloor(s, x) { let g = 0; for (const t of course.things) { if (t.k !== 'train' && t.k !== 'ramp' || t.run) continue; if (s > t.a && s < t.b && Math.abs(x - t.lane * LANE) < 1.6 && p.y > 1) g = Math.max(g, t.k === 'ramp' ? (s - t.a) / 6 * ROOF : ROOF) } return g }
  // how far the camera stands on the first page, so that the thief fills what the board leaves free
  const room = () => { const b = $('#board').getBoundingClientRect(), free = b.left > innerWidth * .2 ? 1 : clamp(b.top / innerHeight, .3, 1); return clamp(2.75 / (2 * Math.tan((innerHeight > innerWidth ? 52 : 44) * Math.PI / 360)) / free, 3, 9) }; let far0 = 4.4
  function look(dt) {
    const tall = innerHeight > innerWidth, W = innerWidth / innerHeight, z = -p.s; floorY += (p.y - floorY) * Math.min(1, dt * (p.patang > 0 ? 3 : p.air ? 2.2 : 7)); camX += (p.x - camX) * Math.min(1, dt * 11)
    const wide = clamp(W, .46, 2), high = tall ? 4.1 : 3.35, backw = tall ? 6.6 : 5.5; eye.set(camX * .78, floorY + high, z + backw); aim.set(camX * .9, floorY * .92 + 1.25, z - 7.5); let fov = tall ? 66 : 58; fov += (p.v - 12) * .45
    if (mode === 'home' || turn < 1) { const u = turn < 1 && mode === 'play' ? (turn = Math.min(1, turn + dt / 1.25), turn * turn * (3 - 2 * turn)) : 0, a = -.42 + .1 * Math.sin(time * .25) - u * 2.72, r = mix(mode === 'home' ? far0 = room() : far0, backw, u); e1.set(p.x + Math.sin(a) * r + (1 - u) * 0, mix(1.5, high, u), z - Math.cos(a) * r); a1.set(mix(p.x, camX * .9, u), mix(1.12, 1.25, u), mix(z, z - 7.5, u)); eye.copy(e1); aim.copy(a1); fov = mix(tall ? 52 : 44, fov, u) }
    if (mode === 'fall' || mode === 'end') { sync = Math.min(1, sync + dt / 1.1); const u = sync * sync * (3 - 2 * sync), a = .42 * (p.x > 1 ? -1 : 1) * u, r = mix(backw, tall ? 6.3 : 4.7, u); e1.set(p.x + Math.sin(a) * r, p.y + mix(high, 1.7, u), z + Math.cos(a) * r); a1.set(p.x + .45 * u * (p.x > 1 ? -1 : 1), p.y + mix(1.25, p.dead === 'crash' ? .75 : 1, u), mix(z - 6.5, z, u)); eye.lerp(e1, Math.min(1, u * 1.4)); aim.lerp(a1, u); fov = mix(fov, 50, u) } else sync = 0
    shake = Math.max(0, shake - dt * 2); const k = shake * shake * .32; camera.position.copy(eye); camera.position.x += k * Math.sin(time * 61); camera.position.y += k * Math.sin(time * 73 + 1); camera.lookAt(aim); roll += (clamp((p.lane * LANE - p.x) * .012, -.04, .04) - roll) * Math.min(1, dt * 8); camera.rotateZ(roll); if (Math.abs(camera.fov - fov) > .05) { camera.fov = fov; camera.updateProjectionMatrix() } void wide
    // the start picture sits above or beside the board
    const b = mode === 'home' || mode === 'end' ? $(mode === 'home' ? '#board' : '#menu .in').getBoundingClientRect() : null, ox = b ? (b.width < innerWidth * .9 ? (b.left > innerWidth * .2 ? b.width / 2 : -(b.width + b.left) / 2) : 0) : 0, oy = b && !ox ? (innerHeight - b.top) / 2 : 0, q = look.v ||= { x: 0, y: 0 }, f = b ? 1 : Math.min(1, dt * 5); q.x += (ox - q.x) * (mode === 'end' ? Math.min(1, dt * 5) : f); q.y += (oy - q.y) * (mode === 'end' ? Math.min(1, dt * 5) : f); if (Math.abs(q.x) + Math.abs(q.y) > 1) camera.setViewOffset(innerWidth, innerHeight, q.x, q.y, innerWidth, innerHeight); else if (camera.view) camera.clearViewOffset()
  }
  const PW = ['magnet', 'khussa', 'chai', 'patang']; $('#pow').innerHTML = PW.map((k) => `<div id="p-${k}" hidden>${ICON[k]}<i></i></div>`).join(''); let shown = {}
  function hud() {
    const put = (q, v) => { if (shown[q] !== v) { shown[q] = v; $(q).textContent = v } }; put('#pts', fmt(all())); put('#rs b', fmt(p.coins)); put('#mul', p.chai > 0 ? `×${times() * 2}` : `×${times()}`); for (const k of PW) { const on = p[k] > 0, n = $('#p-' + k); if (shown[k] !== on) { shown[k] = on; n.hidden = !on } if (on) n.lastChild.style.transform = `scaleX(${p[k] / POWER[k]})` }
    const q = placeAt(p.s); if (q.name !== place) { place = q.name; $('#place').innerHTML = `<span lang="ur" dir="rtl">${q.ur}</span>${q.name}`; $('#place').classList.remove('new'); void $('#place').offsetWidth; $('#place').classList.add('new') }
    if (against && p.dead === '' && !shown.won && all() > against.score) { shown.won = true; say("You passed your friend's score", 2); sound.event('task') } $('#hud').classList.toggle('danger', p.near > 0 && p.s > 60 && !p.dead)
  }
  function tell() { // the next train that comes: its horn in time, and its rumble
    let k = 0, x = 0; for (const t of course.things) { if (!t.run) continue; const d = front(t, p.s) - p.s, e = d + t.b - t.a; if (d < 95 && d > 0 && !met.has(t.id)) { met.add(t.id); sound.event('horn') } if (e > -6 && d < 60) { const q = d > 0 ? 1 - d / 60 : 1; if (q > k) { k = q; x = (t.lane * LANE - p.x) / 4 } if (d < -1 && !met.has('p' + t.id)) { met.add('p' + t.id); run.train = (run.train || 0) + 1 } } } sound.rumble(k * k, x)
  }
  let bad = 0, good = 0; function frame(dt, draw = true) {
    time += dt; if (!MAN) pad(dt); hush = Math.max(0, hush - dt); const on = mode === 'play'
    if (on) {
      let left = dt; course.more(p.s + 300); while (left > 1e-4 && !p.dead) { const d = Math.min(left, 1 / 90); step(p, course, d); left -= d; if (bot) { botT -= d; if (botT <= 0) { botT = .1; const m = plan(p, course); if (m) push(p, m) } } } course.tidy(p.s); const ev = p.ev; p.ev = []; for (const e of ev) event(e)
      run.far = p.s; run.clean = Math.max(run.clean || 0, p.s - (run.from || 0)); if (p.y > 2.9 && p.patang <= 0) run.roof = (run.roof || 0) + p.v * dt; stumbleT = Math.max(0, stumbleT - dt); if (mode === 'play') { hint(); tell(); hud(); sound.tempo(p.v, p.near) } run.coins = p.coins + (run.had || 0); const ok = check(run, paid); for (const j of ok) { say(`Done: ${j[2]}. +50 rupees`, 2.4); sound.event('task'); keep() }
    } else if (mode === 'fall' && time > endAt) end()
    if (note > 0 && (note -= dt) <= 0) $('#note').classList.remove('on')
    const still = mode === 'pause', d = still ? 0 : dt; U.time.value += d; if (!still) { actorsMove(dt); look(dt) } world.update(mode === 'home' ? -48 : p.s); line.draw(course, p, time); sk.at(p.s, sky0); sk.follow(-p.s + (mode === 'home' ? 14 : 0)); bends(p.s); fx.update(d, p, on && !p.air && p.y < 1); picture.mat.uniforms.uLight.value = sk.expo * 1.22; lamp.position.set(p.x, p.y + 2, -p.s + 1)
    if (draw) picture.draw()
  }
  // the brake: when the pictures come too slowly the scene is drawn with fewer points, and then with a coarser shadow
  function brake(ms) { if (mode !== 'play' && mode !== 'home') return; if (ms > 21) { bad += ms; good = 0 } else { good += ms; bad = Math.max(0, bad - ms * .5) } if (bad > 1100) { bad = 0; if (picture.share > .55) picture.size(picture.share - .12); else if (sk.sun.shadow.mapSize.x > 1024) sk.fine(1024); else if (picture.share > .42) picture.size(.42) } }
  let last = 0, bot = false, botT = 0; if (TOUCH) sk.fine(1024); picture.size(+(Q.get('share') || (TOUCH ? .8 : 1))); addEventListener('resize', () => { picture.size(); look.v = null }); home(); $('#home').classList.remove('loading')
  frame(1 / 60, false); camera.updateMatrixWorld(); await renderer.compileAsync(scene, camera).catch(() => {}); const loop = (t) => { const ms = last ? t - last : 16; last = t; if (ms > 0) { frame(Math.min(ms, 50) / 1000); if (ms < 200) brake(ms) } if (!MAN) requestAnimationFrame(loop) }; if (MAN) frame(1 / 60); else requestAnimationFrame(loop)
  window.G = { get p() { return p }, get course() { return course }, get mode() { return mode }, set bot(v) { bot = v }, set course(c) { course = c }, frame, begin, home, end, choose, scene, camera, renderer, picture, world, line, thief, cop, fx, sk, sound, ctl, save, pad, run: () => run, seed: () => seed, jump(s) { course = new Course(3); course.things = []; course.coins = []; course.s = s + 20; course.p = 0; p.s = s; p.near = 0; p.v = speed(s) }, runner, LANE, COACH, PLACES, THREE, Kit, dare: (d) => { challenge = d } }; window.READY = true
}
