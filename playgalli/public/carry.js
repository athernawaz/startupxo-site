// The games lived on startupxo.dk until January 2027. The old pages send a player's saved progress along once,
// behind the # of the address, so it never reaches a server. It is taken only from there, and never replaces anything already saved here.
(function () {
  if (location.hash.indexOf("#carry=") !== 0) return;
  try {
    if (/^https:\/\/startupxo\.dk\//.test(document.referrer)) {
      var t = atob(location.hash.slice(7).replace(/-/g, "+").replace(/_/g, "/"));
      var d = JSON.parse(new TextDecoder().decode(Uint8Array.from(t, function (c) { return c.charCodeAt(0); })));
      Object.keys(d).forEach(function (k) {
        if (/^(garam-jalebi|jalebi-mute|chor-|bk|pg)[\w-]*$/.test(k) && typeof d[k] === "string" && localStorage.getItem(k) === null) localStorage.setItem(k, d[k]);
      });
    }
  } catch (e) {}
  history.replaceState(null, "", location.pathname + location.search);
})();
