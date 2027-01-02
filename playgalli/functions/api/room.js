// POST /api/room : the first hello between friends who play Bandar Killa together (D1 binding ROOMS).
// The match itself never passes through here: the browsers connect straight to each other.
// Kept: a room code, and the connection details the browsers need to find each other. Those go as soon as
// they are read, when the room closes, or at the next sweep (four minutes old at least). No names, no scores.
const LETTERS = "BCDFGHJKMNPQRSTVWXZ23456789"; // no vowels and nothing that looks like something else
const ROOM_LIFE = 600, MSG_LIFE = 240, MAX_SDP = 9000, MAX_WAITING = 14;
const now = () => Math.floor(Date.now() / 1000);
const pick = (n, from) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => from[b % from.length]).join("");
const token = () => pick(24, "abcdefghijklmnopqrstuvwxyz0123456789");
const isCode = (c) => typeof c === "string" && /^[A-Z0-9]{4}$/.test(c);
const isToken = (t) => typeof t === "string" && /^[a-z0-9]{24}$/.test(t);
const isSdp = (s) => typeof s === "string" && s.length < MAX_SDP && s.startsWith("v=0") && s.includes("webrtc-datachannel");

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) return json({ ok: false, error: "origin" }, 403);
  const db = env.ROOMS;
  if (!db) return json({ ok: false, error: "busy" }, 503);
  let b;
  try {
    const t = await request.text();
    if (t.length > MAX_SDP + 600) return json({ ok: false, error: "size" }, 413);
    b = JSON.parse(t);
  } catch { return json({ ok: false, error: "bad_json" }, 400); }
  try {
    if (b.op === "open") return await open(db, request, env);
    if (!isCode(b.code)) return json({ ok: false, error: "none" });
    if (b.op === "ice") return await ice(db, request, b, env);
    if (b.op === "join") return await join(db, request, b);
    if (b.op === "look") return await look(db, b);
    if (!isToken(b.key)) return json({ ok: false, error: "none" });
    if (b.op === "take") return await take(db, b);
    if (b.op === "answer") return await answer(db, b);
    if (b.op === "close") return await close(db, b);
    return json({ ok: false, error: "op" }, 400);
  } catch (e) {
    console.error("room", b.op, e && e.message);
    return json({ ok: false, error: "busy" }, 503);
  }
}

export function onRequest() {
  return json({ ok: false, error: "method" }, 405);
}

async function open(db, request, env) {
  const t = now();
  if (!(await allowed(db, request, "open", 12))) return json({ ok: false, error: "many" });
  await sweep(db, t);
  const key = token();
  for (let i = 0; i < 6; i++) {
    const code = pick(4, LETTERS);
    const r = await db.prepare("INSERT OR IGNORE INTO rooms (code, key, seen) VALUES (?, ?, ?)").bind(code, key, t).run();
    if (r.meta.changes) return json({ ok: true, code, key, ice: await relays(env) });
  }
  return json({ ok: false, error: "busy" });
}

// A relay (Cloudflare Realtime TURN) for networks that do not let two devices connect directly. It is used only when
// the secrets TURN_KEY_ID and TURN_KEY_API_TOKEN are set in the Pages project; without them the browsers try directly.
async function relays(env) {
  if (!env.TURN_KEY_ID || !env.TURN_KEY_API_TOKEN) return null;
  try {
    const r = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${env.TURN_KEY_ID}/credentials/generate-ice-servers`, {
      method: "POST", signal: AbortSignal.timeout(4000),
      headers: { Authorization: `Bearer ${env.TURN_KEY_API_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({ ttl: 7200 }),
    });
    return r.ok ? (await r.json()).iceServers || null : null;
  } catch { return null; }
}

// The friend asks how to connect. Counted like a join, so this cannot be used to guess codes either.
async function ice(db, request, b, env) {
  if (!(await allowed(db, request, "join", 80))) return json({ ok: false, error: "many" });
  const room = await db.prepare("SELECT 1 FROM rooms WHERE code = ? AND seen > ?").bind(b.code, now() - ROOM_LIFE).first();
  return room ? json({ ok: true, ice: await relays(env) }) : json({ ok: false, error: "none" });
}

async function join(db, request, b) {
  if (!isSdp(b.sdp)) return json({ ok: false, error: "sdp" }, 400);
  if (!(await allowed(db, request, "join", 80))) return json({ ok: false, error: "many" });
  const t = now();
  const room = await db.prepare("SELECT (SELECT COUNT(*) FROM hellos h WHERE h.code = r.code AND h.made > ?) AS n FROM rooms r WHERE r.code = ? AND r.seen > ?")
    .bind(t - MSG_LIFE, b.code, t - ROOM_LIFE).first();
  if (!room) return json({ ok: false, error: "none" });
  if (room.n >= MAX_WAITING) return json({ ok: false, error: "full" });
  const id = token();
  await db.prepare("INSERT INTO hellos (id, code, offer, made) VALUES (?, ?, ?, ?)").bind(id, b.code, b.sdp, t).run();
  return json({ ok: true, id });
}

// The friend asks: has the host answered yet?
async function look(db, b) {
  if (!isToken(b.id)) return json({ ok: false, error: "none" });
  const m = await db.prepare("SELECT answer FROM hellos WHERE id = ? AND code = ?").bind(b.id, b.code).first();
  if (!m) return json({ ok: false, error: "none" });
  if (!m.answer) return json({ ok: true });
  await db.prepare("DELETE FROM hellos WHERE id = ?").bind(b.id).run();
  return json({ ok: true, sdp: m.answer });
}

// The host asks: is anyone at the door?
async function take(db, b) {
  const t = now();
  const room = await db.prepare("SELECT seen FROM rooms WHERE code = ? AND key = ?").bind(b.code, b.key).first();
  if (!room) return json({ ok: false, error: "none" });
  if (t - room.seen > 45) {
    await db.prepare("UPDATE rooms SET seen = ? WHERE code = ?").bind(t, b.code).run();
    await sweep(db, t);
  }
  const q = await db.prepare("SELECT id, offer FROM hellos WHERE code = ? AND offer <> '' AND made > ? LIMIT 8").bind(b.code, t - MSG_LIFE).all();
  const offers = q.results.map((m) => ({ id: m.id, sdp: m.offer }));
  if (offers.length) await db.batch(offers.map((o) => db.prepare("UPDATE hellos SET offer = '' WHERE id = ?").bind(o.id)));
  return json({ ok: true, offers });
}

async function answer(db, b) {
  if (!isToken(b.id) || !isSdp(b.sdp)) return json({ ok: false, error: "sdp" }, 400);
  const r = await db.prepare("UPDATE hellos SET answer = ? WHERE id = ? AND code = ? AND EXISTS (SELECT 1 FROM rooms WHERE code = ? AND key = ?)")
    .bind(b.sdp, b.id, b.code, b.code, b.key).run();
  return json({ ok: !!r.meta.changes });
}

async function close(db, b) {
  const r = await db.prepare("DELETE FROM rooms WHERE code = ? AND key = ?").bind(b.code, b.key).run();
  if (r.meta.changes) await db.prepare("DELETE FROM hellos WHERE code = ?").bind(b.code).run();
  return json({ ok: true });
}

// Throws away everything that is out of date, for every room.
const sweep = (db, t) => db.batch([
  db.prepare("DELETE FROM rooms WHERE seen < ?").bind(t - ROOM_LIFE),
  db.prepare("DELETE FROM hellos WHERE made < ?").bind(t - MSG_LIFE),
  db.prepare("DELETE FROM tries WHERE until < ?").bind(t),
]);

// At most `max` calls in ten minutes from one connection, so nobody can guess codes. Only a scrambled value is
// kept, made with a secret that changes every day, and it goes after ten minutes.
async function allowed(db, request, what, max) {
  const t = now(), day = Math.floor(t / 86400);
  let s = await db.prepare("SELECT v FROM salt WHERE day = ?").bind(day).first();
  if (!s) {
    await db.batch([db.prepare("DELETE FROM salt WHERE day < ?").bind(day), db.prepare("INSERT OR IGNORE INTO salt (day, v) VALUES (?, ?)").bind(day, token())]);
    s = await db.prepare("SELECT v FROM salt WHERE day = ?").bind(day).first();
  }
  const ip = request.headers.get("CF-Connecting-IP") || "local";
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s.v + what + ip));
  const who = [...new Uint8Array(h)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("");
  const r = await db.prepare("INSERT INTO tries (who, n, until) VALUES (?, 1, ?) ON CONFLICT (who) DO UPDATE SET n = CASE WHEN until < ? THEN 1 ELSE n + 1 END, until = CASE WHEN until < ? THEN excluded.until ELSE until END RETURNING n")
    .bind(who, t + 600, t, t).first();
  return r.n <= max;
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
}
