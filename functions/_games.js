// The games moved to playgalli.com (Ather, 2027-01-02). Progress is saved in the player's browser under startupxo.dk,
// so a plain redirect would lose it. The old game pages answer with a small page that sends the progress along behind the
// # of the new address, where only the player's own browser sees it (playgalli/public/carry.js takes it), and moves on.
// The old progress stays where it is. The typed player name is left out. Everything else under /games/ gets a 301.
const NEW = "https://playgalli.com";
const NAMES = { "": "PlayGalli", bandarkilla: "Bandar Killa", garamjalebi: "Garam Jalebi", pithugaram: "Pithu Garam", chorsipahi: "Chor Sipahi" };

function carry(to) {
  let hash = "";
  try {
    const d = {};
    for (const k of Object.keys(localStorage)) if (/^(garam-jalebi|jalebi-mute|chor-|bk|pg)[\w-]*$/.test(k) && k !== "bkName") d[k] = localStorage.getItem(k);
    if (d.pgSet) try { const s = JSON.parse(d.pgSet); delete s.name; d.pgSet = JSON.stringify(s); } catch { delete d.pgSet; }
    if (Object.keys(d).length) hash = "#carry=" + btoa(Array.from(new TextEncoder().encode(JSON.stringify(d)), (b) => String.fromCharCode(b)).join("")).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  } catch {}
  location.replace(to + location.search + hash);
}

export function games(url) {
  const key = url.pathname.replace(/^\/games\/?/, "").replace(/\/?(index\.html)?$/, "");
  const name = Object.hasOwn(NAMES, key) && NAMES[key];
  if (!name) return Response.redirect(NEW + (key === "squishymaker" ? "/" : url.pathname.slice(6)) + url.search, 301);
  const to = `${NEW}/${key ? key + "/" : ""}`;
  return new Response(`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${name} has moved to PlayGalli</title><link rel="canonical" href="${to}">
<meta property="og:title" content="${name}"><meta property="og:url" content="${to}"><meta property="og:image" content="${to}cover.jpg"><meta name="twitter:card" content="summary_large_image">
<noscript><meta http-equiv="refresh" content="0;url=${to}"></noscript>
<script>(${carry})(${JSON.stringify(to)})</script></head>
<body style="font:18px/1.5 system-ui,sans-serif;margin:2em"><p>${name === "PlayGalli" ? "The games have" : name + " has"} moved to <a href="${to}">playgalli.com</a>.</p></body></html>`, {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache", "referrer-policy": "strict-origin-when-cross-origin" },
  });
}
