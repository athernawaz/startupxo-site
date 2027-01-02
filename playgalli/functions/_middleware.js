// www.playgalli.com goes to playgalli.com with a permanent redirect, so there is one address.
export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname !== "www.playgalli.com") return context.next();
  url.hostname = "playgalli.com";
  url.protocol = "https:";
  return Response.redirect(url.toString(), 301);
}
