// Send www.startupxo.dk to https://startupxo.dk with a permanent (301) redirect,
// so search engines see one address. Pages that have moved get a 301 to their new place.
// (A _redirects file would not work: Cloudflare Pages skips it when a Function handles the request.)
import { games } from "./_games.js";

const CANONICAL = "startupxo.dk";
const MOVED = {
  "/industries": "/#industry-cases", // removed 2026-12-30: the cases are on the front page
  "/managed-services": "/services/#managed-services", // merged 2026-12-31: a section of the services page
};

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const www = url.hostname === "www." + CANONICAL;
  if (www) {
    url.hostname = CANONICAL;
    url.protocol = "https:";
  }
  const moved = MOVED[url.pathname.replace(/\/(index\.html)?$/, "")];
  if (moved) return Response.redirect(new URL(moved, url.origin).toString(), 301);
  if (www) return Response.redirect(url.toString(), 301);
  if (/^\/games(\/|$)/.test(url.pathname)) return games(url);
  return context.next();
}
