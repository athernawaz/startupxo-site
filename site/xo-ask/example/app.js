/* XO Ask example. Example, case company: everything is made up, and nothing is saved or sent. */
(function(){
"use strict";
    var M = window.XOMotion || null;
    var logSeq = 0, msgSeq = 0;

    var ROLES = {
      finance: { name: "Mette Krogh", role: "Finance", initials: "MK", perms: [["Invoices and ledger", true], ["Supplier contracts", true], ["Quality rules", true], ["Orders and stock", true], ["Salaries and board papers", false]] },
      ops: { name: "Søren Møller", role: "Operations", initials: "SM", perms: [["Orders and stock", true], ["Quality rules", true], ["Invoices and ledger", false], ["Supplier contracts", false], ["Salaries and board papers", false]] }
    };

    /* The pages behind the answers. Clicking a source opens it with the words the answer relies on marked. */
    var SOURCES = {
      "Invoice INV-2026-419": ["Finance system", ["Casting supplier, 4 December 2026", "=12 valve bodies DN80, DKK 5,350 each. Total DKK 64,200."]],
      "Order PO-7731": ["Finance system", ["Order to the casting supplier, 12 November 2026", "=12 valve bodies DN80, DKK 5,134 each. Total DKK 61,608."]],
      "Role sheet, invoice agent": ["Signed by Mette Krogh", ["On its own: match invoices up to 1% off.", "=Asks first: a price or quantity more than 1% off.", "Not its job: accept a new bank account."]],
      "Invoice list, 8 December": ["Finance system", ["=INV-2026-419: price 4.2% too high.", "=INV-2026-421: new bank account.", "=INV-2026-422: delivery not booked."]],
      "Quality rule 14, section 4.1": ["Quality rules, version 3", ["4.1 Goods for offshore and energy customers", "=The goods may not leave before the material certificate (EN 10204, type 3.1) is in the order folder.", "4.2 The quality team keeps the certificates."]],
      "Order ORD-8841": ["Order system", ["6 valves for the wind service customer", "=4 are ready. The last 2 are finished tomorrow at 14:00."]],
      "Order ORD-8844": ["Order system", ["2 valves for the offshore customer", "=Stopped: the material certificate is missing."]]
    };

    var currentRole = "finance";
    var askLog = [
      { time: "09:30", actor: "Mette Krogh", text: "Signed in." }
    ];
    function addLog(actor, text) {
      var before = M ? M.captureLog(document.getElementById("wsLog")) : null;
      askLog.unshift({ id: "ask-" + (++logSeq), time: XO.nowTime(), actor: actor, text: text });
      renderLog();
      if (M) M.playLog(document.getElementById("wsLog"), before);
    }
    function renderLog() {
      document.getElementById("wsLog").innerHTML = askLog.map(function(l) {
        return '<li class="log-item" data-log-id="' + esc(l.id || "") + '"><div class="log-top"><span class="log-actor">' + esc(l.actor) + '</span><span class="log-time">' + esc(l.time) + '</span></div><div style="color:var(--color-text-body);">' + esc(l.text) + '</div></li>';
      }).join("");
    }
    var messages = [], streamToken = 0;

    var showToast = XO.toast;
    var esc = XO.esc;

    /* A new person starts with an empty conversation: nothing the last person asked, opened or drafted stays on the screen. */
    window.setRole = function(r, silent) {
      if (r === currentRole && !silent) return;
      currentRole = r;
      var info = ROLES[r];
      messages = []; streamToken++; showSource(null);
      document.getElementById("meInitials").textContent = info.initials;
      document.getElementById("meName").textContent = info.name + ", " + info.role;
      document.getElementById("chatUserLabel").textContent = info.name + " asks";
      document.getElementById("permTitle").textContent = "What " + info.name.split(" ")[0] + " may see";
      [["roleFinBtn", "finance"], ["roleOpsBtn", "ops"]].forEach(function (b) {
        var el = document.getElementById(b[0]); el.className = "btn sm" + (r === b[1] ? "" : " subtle"); el.setAttribute("aria-pressed", r === b[1]);
      });
      document.getElementById("permList").innerHTML = info.perms.map(function(p) {
        return "<li><span>" + p[0] + "</span>" + (p[1] ? '<span class="badge ok">Yes</span>' : '<span class="badge flag">No</span>') + "</li>";
      }).join("");
      renderChat();
      if (!silent) addLog(info.name, "Signed in. The conversation starts empty.");
    };

    function showSource(src) {
      var d = src && SOURCES[src];
      document.getElementById("sourceBody").innerHTML = d ? '<div class="doc"><div><h3>' + esc(src) + '</h3><span class="where">' + esc(d[0]) + "</span></div>" +
        d[1].map(function (l) { return l.charAt(0) === "=" ? "<mark>" + esc(l.slice(1)) + "</mark>" : "<p>" + esc(l) + "</p>"; }).join("") + "</div>"
        : '<p class="doc-empty">Click a source under an answer, and the page opens here with the words marked.</p>';
    }
    window.openFirstSource = function () {
      if (!document.querySelector(".source-pill")) askQuestion("cert");
      var pill = document.querySelector(".source-pill");
      if (pill.getAttribute("aria-pressed") !== "true") pill.click();
    };

    function renderChat() {
      var el = document.getElementById("chatStream");
      var at = el.scrollTop;
      var prevIds = Array.prototype.map.call(el.querySelectorAll(".msg"), function (x) { return x.dataset.msg; });
      messages.forEach(function (m) { if (!m.mid) m.mid = "m" + (++msgSeq); });
      el.innerHTML = !messages.length ? '<div class="empty"><b>Nothing asked yet</b>' + ROLES[currentRole].name.split(" ")[0] + " sees only their own questions.</div>" : messages.map(function(m, idx) {
        if (m.who === "user") {
          return '<div class="msg user" data-msg="' + m.mid + '"><div class="msg-head"><span>' + m.author + '</span></div><div>' + esc(m.text) + '</div></div>';
        }
        var stepsHtml = m.steps ? '<ul class="steps-list">' + m.steps.map(function(s) { return '<li>✓ ' + s + '</li>'; }).join("") + '</ul>' : '';
        var srcHtml = m.sources ? '<div class="sources-row">' + m.sources.map(function(s) {
          return '<button type="button" class="source-pill" data-src="' + esc(s) + '" aria-pressed="false">' + esc(s) + '</button>';
        }).join("") + '</div>' : '';
        var actionHtml = '';
        if (m.draft && !m.draftOpen && !m.draftSent) {
          actionHtml = '<div style="margin-top:10px;"><button class="btn sm" data-draft-open="' + idx + '" onclick="openDraft(' + idx + ')">' + m.draftLabel + '</button></div>';
        } else if (m.draft && m.draftOpen && !m.draftSent) {
          actionHtml = '<div class="draft-box" data-draft-box="' + idx + '" tabindex="-1" data-focus-host>' +
            '<strong>A person sends this, not the agent</strong>' +
            '<pre>' + esc(m.draft) + '</pre>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
              '<button class="btn ok sm" onclick="sendDraft(' + idx + ')">Approve and send</button>' +
              '<button class="btn subtle sm" onclick="discardDraft(' + idx + ')">Throw away</button>' +
            '</div>' +
          '</div>';
        } else if (m.draftSent) {
          actionHtml = '<div style="margin-top:10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;"><span class="badge ok">Sent by ' + esc(m.sentBy) + '</span></div>';
        }

        return '<div class="msg ' + (m.blocked ? 'blocked' : '') + '" data-msg="' + m.mid + '">' +
          '<div class="msg-head"><span>XO Ask</span><span class="badge ' + (m.blocked ? 'flag' : m.none ? '' : 'ok') + '">' + (m.blocked ? 'Not allowed' : m.none ? 'No source found' : 'With source') + '</span></div>' +
          stepsHtml +
          '<div class="msg-body-wrap"><div class="msg-body">' + m.text + '</div></div>' +
          srcHtml +
          actionHtml +
        '</div>';
      }).join("");
      var newOnes = Array.prototype.filter.call(el.querySelectorAll(".msg"), function (x) { return prevIds.indexOf(x.dataset.msg) < 0; });
      /* A new question goes to the top of the window, so it is never cut off. A draft opens where its button was. */
      var asked = newOnes.filter(function (x) { return x.classList.contains("user"); }).pop();
      el.scrollTop = asked ? el.scrollTop + asked.getBoundingClientRect().top - el.getBoundingClientRect().top - 18 : newOnes.length ? el.scrollHeight : at;
      bindCitations(el);
      if (newOnes.length && prevIds.length >= 0) animateNew(newOnes, prevIds.length === 0 && !askedOnce);
    }
    var askedOnce = false;
    function markAsked() { askedOnce = true; }

    window.openDraft = function(idx) {
      messages[idx].draftOpen = true;
      addLog("XO Ask", "Wrote an email. Not sent.");
      renderChat();
      // M-1: keep keyboard focus with the item; focus the opened draft box.
      if (M) M.focusAfter(document.querySelector('[data-draft-box="' + idx + '"]'));
    };
    window.discardDraft = function(idx) {
      messages[idx].draftOpen = false;
      addLog(ROLES[currentRole].name, "Threw away an email. Nothing was sent.");
      showToast("Nothing was sent.");
      renderChat();
      if (M) M.focusAfter(document.querySelector('[data-draft-open="' + idx + '"]'));
    };
    window.sendDraft = function(idx) {
      messages[idx].draftSent = true;
      messages[idx].sentBy = ROLES[currentRole].name;
      addLog(ROLES[currentRole].name, "Approved and sent an email that XO Ask wrote.");
      showToast("Sent. It is in the log with your name.");
      renderChat();
      var sentBadge = document.querySelector('[data-msg="' + messages[idx].mid + '"] .badge.ok');
      if (M && sentBadge && /Sent/.test(sentBadge.textContent)) { M.animateClass(sentBadge, "mo-badge-pop"); M.tick(sentBadge); }
      // F1: after a keyboard decision focus goes to the message, never to Undo send.
      if (M) M.focusAfter(document.querySelector('[data-msg="' + messages[idx].mid + '"]'));
    };
    /* Prepared answers. need = the access a person must have. "none" is what XO Ask says when it finds no source. */
    function cite(src, txt) { return '<mark class="mo-cite" data-source="' + src + '"><strong>' + txt + "</strong></mark>"; }
    var ANSWERS = {
      variance: { q: "Why was invoice INV-2026-419 stopped?", need: "Invoices and ledger",
        steps: ["Read the invoice", "Compared it with the order", "Looked up the limit in the role sheet"],
        text: "The price is " + cite("Order PO-7731", "4.2% above the order") + ". " + cite("Invoice INV-2026-419", "The invoice says DKK 5,350") + " for each valve body, and the order says DKK 5,134. " + cite("Role sheet, invoice agent", "More than 1% off") + " goes to a person, so it waits for you.",
        sources: ["Invoice INV-2026-419", "Order PO-7731", "Role sheet, invoice agent"], draftLabel: "Write to the supplier",
        draft: "To: accounts@supplier.example\nSubject: Price on INV-2026-419\n\nHello,\n\nYour invoice has 12 valve bodies at DKK 5,350 each. Our order PO-7731 says DKK 5,134. Can you send a credit note, or tell us why the price changed?\n\nMette Krogh" },
      waiting: { q: "Which invoices wait for approval?", need: "Invoices and ledger", steps: ["Read the invoice list"],
        text: "Three invoices wait for you: " + cite("Invoice list, 8 December", "INV-2026-419") + " (price 4.2% too high), " + cite("Invoice list, 8 December", "INV-2026-421") + " (new bank account) and " + cite("Invoice list, 8 December", "INV-2026-422") + " (delivery not booked).", sources: ["Invoice list, 8 December"] },
      cert: { q: "When do we need a material certificate?", need: "Quality rules", steps: ["Searched the quality rules"],
        text: "For all goods to " + cite("Quality rule 14, section 4.1", "offshore and energy customers") + ". The certificate must be in the order folder before the goods leave.", sources: ["Quality rule 14, section 4.1"] },
      delayed: { q: "Which orders may be late this week?", need: "Orders and stock", steps: ["Read the open orders", "Checked stock and pickup times"],
        text: "Two. For " + cite("Order ORD-8841", "ORD-8841") + ", 4 of 6 valves are ready and the rest are finished tomorrow. " + cite("Order ORD-8844", "ORD-8844") + " is stopped, because the material certificate is missing.",
        sources: ["Order ORD-8841", "Order ORD-8844"], draftLabel: "Write to the customer",
        draft: "To: service@customer.example\nSubject: Your order ORD-8841\n\nHello,\n\n4 of your 6 valves are ready today, and the last 2 tomorrow at 14:00. Would you like them in two deliveries, or all together tomorrow?\n\n[name]" },
      salary: { q: "What did the managers earn last year?", need: "Salaries and board papers" }
    };
    function may(what) { return ROLES[currentRole].perms.some(function (p) { return p[0] === what && p[1]; }); }
    window.askQuestion = function (key, typed) {
      var me = ROLES[currentRole], A = ANSWERS[key];
      messages.push({ who: "user", author: me.name, text: typed || A.q });
      if (!A) {
        messages.push({ who: "ai", none: true, text: "<strong>I could not find a source for that, so I will not guess.</strong> This example only knows a few documents. Try one of the four below." });
        addLog("XO Ask", "Found no source, so it gave no answer.");
      } else if (!may(A.need)) {
        messages.push({ who: "ai", blocked: true, text: key === "salary" ? "<strong>I may not open salary folders, for anyone.</strong> That is not my job. Ask the person who owns them." : "<strong>You do not have access to " + A.need.toLowerCase() + ", so I cannot answer.</strong> Ask Mette Krogh in Finance." });
        addLog("Limit check", "Refused a question from " + me.name + ".");
      } else {
        messages.push({ who: "ai", steps: A.steps, text: A.text, sources: A.sources, draftLabel: A.draftLabel, draft: A.draft && A.draft.replace("[name]", me.name) });
        addLog("XO Ask", "Answered " + me.name + " with " + A.sources.length + (A.sources.length > 1 ? " sources." : " source."));
      }
      renderChat();
    };

    window.handleCustom = function(e) {
      e.preventDefault();
      var inp = document.getElementById("customInput"), q = inp.value.trim();
      if (!q) return;
      inp.value = "";
      var l = q.toLowerCase().replace(/[?!.,]/g, " ").replace(/\s+/g, " ").trim(), has = function (r) { return r.test(l); };
      // the whole sentence must be one of the prepared questions, or a close variant: a question that only shares a word with one gets no answer
      var key = has(/\b(salary|salaries|payroll|wages?)\b|\b(managers?|directors?|colleagues?)\b.*\bearn(s|ed)?\b/) ? "salary"
        : has(/^why (was|is|did) (the )?(invoice )?(inv-2026-)?419 (stopped|stop|held|on hold|waiting|blocked)$/) ? "variance"
        : has(/^(which|what) invoices (are )?(wait|waiting|pending|open)( for (approval|a person|me|finance))?( today| now)?$/) ? "waiting"
        : has(/^when (do|must|should) (we|i) (need|have|send|include) (a |the )?(material )?certificates?$|^when is a (material )?certificate (needed|required)$/) ? "cert"
        : has(/^(which|what) (orders|deliveries) (may|might|could|will|are)( be)?( running)? (late|delayed)( this week)?$/) ? "delayed" : "none";
      askQuestion(key, q);
    };

    /* ---------- Citations (F4, F7, L-6) ----------
       Each answer marks its cited phrases explicitly with <mark class="mo-cite" data-source="...">.
       A pill highlights only marks whose data-source equals the pill's source; if there is no
       exact match, nothing is highlighted. */
    function bindCitations(root) {
      Array.prototype.forEach.call(root.querySelectorAll(".msg"), function (m) {
        var pills = Array.prototype.slice.call(m.querySelectorAll(".source-pill"));
        if (!pills.length || m.dataset.cited) return;
        m.dataset.cited = "1";
        pills.forEach(function (p) {
          var src = p.getAttribute("data-src");
          var targets = Array.prototype.filter.call(m.querySelectorAll("mark.mo-cite"), function (mk) { return mk.getAttribute("data-source") === src; });
          function hot(on) {
            p.classList.toggle("mo-src-hot", on);
            targets.forEach(function (t) { t.classList.toggle("mo-src-hot", on); });
          }
          p.addEventListener("mouseenter", function () { hot(true); });
          p.addEventListener("mouseleave", function () { if (p.getAttribute("aria-pressed") !== "true") hot(false); });
          p.addEventListener("focus", function () { hot(true); });
          p.addEventListener("blur", function () { if (p.getAttribute("aria-pressed") !== "true") hot(false); });
          p.addEventListener("click", function () {
            var on = p.getAttribute("aria-pressed") !== "true";
            pills.forEach(function (q) { q.setAttribute("aria-pressed", "false"); q.classList.remove("mo-src-hot"); });
            Array.prototype.forEach.call(m.querySelectorAll("mark.mo-cite"), function (c) { c.classList.remove("mo-src-hot"); });
            p.setAttribute("aria-pressed", on ? "true" : "false");
            hot(on);
            showSource(on ? src : null);
            var panel = document.getElementById("sourcePanel");
            if (on && panel.getBoundingClientRect().top > innerHeight - 160) panel.scrollIntoView({ block: "center", behavior: M && M.reduced() ? "auto" : "smooth" });
          });
        });
      });
    }

    /* ---------- Streaming (F6, L-2) ----------
       Checked-system steps, sources and the draft button are visible from the start.
       Only the answer text streams, word by word (opacity only), within about 1 s.
       The full text is always in the DOM for screen readers. */
    function later(fn, ms) { return setTimeout(fn, M && M.reduced() ? 0 : ms); }
    function animateNew(newOnes, initial) {
      var token = ++streamToken;
      newOnes.forEach(function (m) {
        if (m.classList.contains("user")) { if (M) M.animateClass(m, "mo-msg-in"); return; }
        if (initial || !M || M.reduced()) { return; }
        streamAnswer(m, token);
      });
    }
    function streamAnswer(m, token) {
      var body = m.querySelector(".msg-body");
      var wrap = m.querySelector(".msg-body-wrap");
      if (!body || !wrap) return;
      M.animateClass(m, "mo-msg-in");
      var steps = Array.prototype.slice.call(m.querySelectorAll(".steps-list li"));
      steps.forEach(function (st, i) { st.style.animationDelay = (i * 120) + "ms"; M.animateClass(st, "mo-step-in"); });
      // typing dots overlay the answer area, so removing them never changes the bubble height (L-2)
      var typing = document.createElement("div");
      typing.className = "mo-typing"; typing.setAttribute("aria-hidden", "true");
      typing.innerHTML = "<i></i><i></i><i></i>";
      wrap.appendChild(typing);
      var words = splitWords(body);
      words.forEach(function (w) { w.classList.add("mo-hide"); });
      var t0 = 260;
      var span = Math.max(1, words.length);
      var step = Math.min(16, 650 / span);
      later(function () {
        if (token !== streamToken) { finish(); return; }
        typing.remove();
        words.forEach(function (w, i) { later(function () { if (token === streamToken) w.classList.remove("mo-hide"); }, i * step); });
      }, t0);
      function finish() {
        if (typing.parentNode) typing.remove();
        words.forEach(function (w) { w.classList.remove("mo-hide"); });
      }
      later(finish, t0 + span * step + 300);
    }
    function splitWords(body) {
      var walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT, null);
      var nodes = [], n;
      while ((n = walker.nextNode())) if (n.nodeValue.trim()) nodes.push(n);
      var out = [];
      nodes.forEach(function (node) {
        var frag = document.createDocumentFragment();
        node.nodeValue.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          var sp = document.createElement("span");
          sp.className = "mo-word"; sp.textContent = part;
          frag.appendChild(sp); out.push(sp);
        });
        node.parentNode.replaceChild(frag, node);
      });
      return out;
    }

    setRole("finance", true);
    messages.push({ who: "user", author: "Mette Krogh", text: ANSWERS.variance.q }, { who: "ai", steps: ANSWERS.variance.steps, text: ANSWERS.variance.text, sources: ANSWERS.variance.sources, draftLabel: ANSWERS.variance.draftLabel, draft: ANSWERS.variance.draft });
    renderChat();
    renderLog();
  
})();
