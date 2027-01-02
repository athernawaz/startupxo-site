// A GAME CONTROLLER, read through the browser. Made for the PlayStation 5 one; others with the usual layout work too.
// The right stick looks around, and holding Create goes back to the last place.
// Riding: R2 or cross rides, L2 or square brakes, left stick or arrows steer, circle or R1 is the horn, Options is a break. Menus: arrows or stick to move, cross to choose, circle to go back
const DEAD = .14, curve = (v) => { const a = Math.abs(v); return a < DEAD ? 0 : Math.sign(v) * Math.min(1, (a - DEAD) / (.94 - DEAD)) ** 1.35 }
const G = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, key = (html, name) => `<kbd${name ? ` aria-label="${name}"` : ''}>${html}</kbd>`
const SONY = { ok: key(G('M6 6l12 12M18 6L6 18'), 'Cross'), back: key(G('M12 5a7 7 0 1 0 .01 0'), 'Circle'), mute: key(G('M12 5l8 14H4z'), 'Triangle'), gas: key('R2'), brake: key('L2'), stop: key('Options'), make: key('Create') }
const OTHER = { ok: key('A'), back: key('B'), mute: key('Y'), gas: key('RT'), brake: key('LT'), stop: key('Menu'), make: key('View') }

export class Pad {
  constructor() { this.i = -1; this.sony = true; this.on = false; this.was = []; this.hold = new Set(); this.steer = this.gas = this.brake = this.horn = this.lx = this.ly = this.make = 0; this.hits = []; this.go = ''; this.wait = 0; this.dir = '' }
  get names() { return this.sony ? SONY : OTHER }
  // reads the controller once per picture. used: the player did something with it now. lost: it was in use and has gone
  read(dt) {
    let all = []; try { all = [...(navigator.getGamepads?.() || [])].filter((p) => p && p.connected && p.buttons.length >= 10) } catch { }
    this.used = this.lost = false; this.hits = []; this.go = ''
    const busy = (p) => p.buttons.some((b) => b.pressed || b.value > .4) || Math.hypot(p.axes[0] || 0, p.axes[1] || 0) > .55
    let p = all.find((q) => q.index === this.i); const other = all.find((q) => q !== p && busy(q)); if (other && !(p && busy(p))) { p = other; this.was = [] }
    if (!p) { this.lost = this.on; this.i = -1; this.was = []; this.steer = this.gas = this.brake = this.horn = this.lx = this.ly = this.make = 0; return }
    if (p.index !== this.i) { this.i = p.index; this.sony = !/xbox|x-?input|045e|nintendo|057e/i.test(p.id) }
    this.pad = p; this.used = busy(p); const val = (n) => { const b = p.buttons[n]; return b ? b.value || (b.pressed ? 1 : 0) : 0 }, now = p.buttons.map((b, n) => val(n) > .4)
    now.forEach((v, n) => { if (v && !this.was[n]) this.hits.push(n); if (!v) this.hold.delete(n) }); this.was = now
    const live = (n) => this.hold.has(n) ? 0 : val(n), trig = (n) => { const v = live(n); return v < .06 ? 0 : Math.min(1, v * 1.15) }
    this.gas = Math.max(trig(7), live(0) > .4 ? 1 : 0); this.brake = Math.max(trig(6), live(2) > .4 ? 1 : 0); this.horn = live(1) > .4 || live(5) > .4 ? 1 : 0
    const x = p.axes[0] || 0, y = p.axes[1] || 0; this.lx = curve(p.axes[2] || 0); this.ly = curve(p.axes[3] || 0); this.make = live(8) > .4 ? 1 : 0; this.steer = now[15] !== now[14] && (now[15] || now[14]) ? now[15] ? 1 : -1 : curve(x)
    // one step in a menu, and more while it is held
    const d = now[12] ? 'up' : now[13] ? 'down' : now[14] ? 'left' : now[15] ? 'right' : Math.max(Math.abs(x), Math.abs(y)) < .55 ? '' : Math.abs(y) >= Math.abs(x) ? y < 0 ? 'up' : 'down' : x < 0 ? 'left' : 'right'
    if (d !== this.dir) { this.dir = d; this.go = d; this.wait = .42 } else if (d && (this.wait -= dt) <= 0) { this.go = d; this.wait = .16 }
  }
  // a button that is down when the screen changes counts only after it has been let go
  fresh() { this.was.forEach((v, n) => v && this.hold.add(n)) }
  shake(strong, weak, ms) { try { this.pad?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak, startDelay: 0 })?.catch?.(() => {}) } catch { } }
}

// the button that lies next in that direction
export function next(from, dir, list) {
  if (!from) return list[0]; const a = from.getBoundingClientRect(), side = dir === 'left' || dir === 'right', sgn = dir === 'right' || dir === 'down' ? 1 : -1; let best = null, low = 1e9
  for (const b of list) { if (b === from) continue; const q = b.getBoundingClientRect(), dx = (q.left + q.right - a.left - a.right) / 2, dy = (q.top + q.bottom - a.top - a.bottom) / 2, along = (side ? dx : dy) * sgn; if (along < 6) continue; const gap = side ? Math.max(0, Math.max(a.top, q.top) - Math.min(a.bottom, q.bottom)) : Math.max(0, Math.max(a.left, q.left) - Math.min(a.right, q.right)); if (side && gap > 0) continue; const cost = along + gap * 3 + (side ? 0 : Math.abs(dx) * .05); if (cost < low) { low = cost; best = b } }
  return best || from
}
