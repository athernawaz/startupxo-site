// Send www.startupxo.dk to https://startupxo.dk with a permanent (301) redirect,
// so search engines see one address. Every other host passes through unchanged.
const CANONICAL = "startupxo.dk";

export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname === "www." + CANONICAL) {
    url.hostname = CANONICAL;
    url.protocol = "https:";
    return Response.redirect(url.toString(), 301);
  }
  return context.next();
}
