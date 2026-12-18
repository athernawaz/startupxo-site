// POST /api/lead : stores a Scorecard lead in D1 (binding LEADS). No personal data in logs.
const MAX = 200;
const clean = (v, n = MAX) => (typeof v === "string" ? v.trim().slice(0, n) : "");

export async function onRequestPost({ request, env }) {
  let b;
  try { b = await request.json(); } catch { return json({ ok: false, error: "bad_json" }, 400); }
  if (clean(b.website)) return json({ ok: true }); // honeypot: pretend success for bots
  const email = clean(b.email, 254).toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ ok: false, error: "email" }, 400);
  if (b.consent !== true) return json({ ok: false, error: "consent" }, 400);
  const answers = Array.isArray(b.answers) ? b.answers.slice(0, 20).map((x) => (Number.isInteger(x) && x >= 0 && x <= 3 ? x : null)) : [];
  const score = Number.isInteger(b.score) && b.score >= 0 && b.score <= 30 ? b.score : null;
  if (!env.LEADS) return json({ ok: false, error: "storage" }, 503);
  await env.LEADS.prepare(
    "INSERT INTO leads (kind, name, email, company, role, score, level, answers, consent, page) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)"
  ).bind(clean(b.kind, 40) || "scorecard", clean(b.name), email, clean(b.company), clean(b.role), score, clean(b.level, 40), JSON.stringify(answers), clean(b.page, 200)).run();
  return json({ ok: true });
}

export function onRequest() {
  return json({ ok: false, error: "method" }, 405);
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
}
