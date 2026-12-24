/* Finance & Reporting example. Example, case company: everything is made up, and nothing is saved or sent. */
(function () {
  "use strict";
  var esc = XO.esc;
  var M = window.XOMotion || null;
  var logSeq = 0;
  var USER = "Mette Krogh";   // the person who is signed in

  var INVOICES = [
    { id: "INV-2026-419", supplier: "Casting supplier", po: "PO-7731", amount: "DKK 64,200", status: "ask", label: "Price 4.2% too high", kind: "price too high",
      poAmt: "DKK 61,608", grn: "12 of 12 received", iban: "The one you know",
      note: "12 valve bodies at DKK 5,350 each. The order says DKK 5,134. More than 1% off, so the agent asks first." },
    { id: "INV-2026-421", supplier: "Seal supplier", po: "PO-7740", amount: "DKK 18,950", status: "flag", label: "New bank account", kind: "new bank account",
      poAmt: "DKK 18,950", grn: "200 of 200 received", iban: "New, never used before",
      note: "The supplier sent a new bank account. That can be fraud, so accepting it is not the agent's job. Call a person you know at the supplier." },
    { id: "INV-2026-422", supplier: "Machining supplier", po: "PO-7745", amount: "DKK 42,800", status: "ask", label: "Delivery not booked", kind: "delivery not booked",
      poAmt: "DKK 42,800", grn: "Nothing booked yet", iban: "The one you know",
      note: "The invoice came before the warehouse booked the goods. The agent asks first." },
    { id: "INV-2026-417", supplier: "Fastener supplier", po: "PO-7728", amount: "DKK 14,100", status: "ok", label: "Matched by the agent", kind: "opened again",
      poAmt: "DKK 14,100", grn: "500 of 500 received", iban: "The one you know",
      note: "Order, delivery and price agree, so the agent booked it on its own. A person still releases the payment." }
  ];
  INVOICES.forEach(function (i) { i.orig = i.status; i.origLabel = i.label; });

  var CLOSE_STEPS = [
    { id: "c1", step: "Bank account matches the books", note: "Nothing left over", done: true },
    { id: "c2", step: "Supplier invoices match the ledger", note: "Difference: DKK 0", done: true },
    { id: "c3", step: "Customer invoices are all sent", note: "28 of 28", done: true },
    { id: "c4", step: "Salaries are booked", note: "Matches the salary report", done: true },
    { id: "c5", step: "Value of stock and unfinished work", note: "DKK 118,000 to be booked", done: false },
    { id: "c6", step: "VAT", note: "2 German invoices to look at", done: false }
  ];
  CLOSE_STEPS.forEach(function (c) { c.by = "Finance agent"; });

  var CASH_SCENARIOS = {
    base: { min: "DKK 3.4M", note: "As planned", alert: false, pts: [{w:"Wk 1-2",v:4.2},{w:"Wk 3-4",v:3.8},{w:"Wk 5-6",v:3.4},{w:"Wk 7-8",v:4.0},{w:"Wk 9-10",v:4.5},{w:"Wk 11-12",v:4.8}] },
    late: { min: "DKK 2.1M", note: "If the largest customer pays late", alert: true, pts: [{w:"Wk 1-2",v:4.2},{w:"Wk 3-4",v:2.9},{w:"Wk 5-6",v:2.1},{w:"Wk 7-8",v:3.6},{w:"Wk 9-10",v:4.3},{w:"Wk 11-12",v:4.6}] },
    cost: { min: "DKK 2.6M", note: "If steel and transport cost more", alert: false, pts: [{w:"Wk 1-2",v:4.1},{w:"Wk 3-4",v:3.3},{w:"Wk 5-6",v:2.6},{w:"Wk 7-8",v:3.1},{w:"Wk 9-10",v:3.5},{w:"Wk 11-12",v:3.7}] }
  };

  var selectedInv = "INV-2026-419";
  var reportLocked = false;
  var ar = "none"; // none | drafted | approved | discarded
  var ibanCheck = {};
  var log = [
    { time: "09:22", actor: "Limit check", text: "Stopped INV-2026-421: new bank account." },
    { time: "09:20", actor: "Finance agent", text: "Put INV-2026-422 in the list: delivery not booked." },
    { time: "09:18", actor: "Finance agent", text: "Put INV-2026-419 in the list: price 4.2% too high." },
    { time: "09:14", actor: "Finance agent", text: "Matched INV-2026-417 to its order and booked it." }
  ];
  function addLog(actor, text) {
    var before = M ? M.captureLog(document.getElementById("wsLog")) : null;
    log.unshift({ id: "ws-" + (++logSeq), time: XO.nowTime(), actor: actor, text: text });
    renderLog();
    if (M) M.playLog(document.getElementById("wsLog"), before);
  }
  function renderLog() {
    document.getElementById("wsLog").innerHTML = log.map(function (l) {
      return '<li class="log-item" data-log-id="' + esc(l.id || "") + '"><div class="log-top"><span class="log-actor">' + esc(l.actor) + '</span><span class="log-time">' + esc(l.time) + '</span></div><div style="color:var(--color-text-body);">' + esc(l.text) + "</div></li>";
    }).join("");
  }

  var TABS = ["invoices", "close", "mgmt", "cash"];
  window.switchTab = function (t, fromHash) {
    if (TABS.indexOf(t) < 0) t = "invoices";
    TABS.forEach(function (k) { document.getElementById("tab-" + k).hidden = (k !== t); });
    document.querySelectorAll(".tabs button").forEach(function (b) {
      var on = b.dataset.tab === t; b.classList.toggle("active", on); b.setAttribute("aria-selected", on);
    });
    if (!fromHash && history.replaceState) history.replaceState(null, "", t === "invoices" ? location.pathname : "#" + t);
    if (M) {
      M.moveTabIndicator();
      var panel = document.getElementById("tab-" + t);
      if (panel.dataset.shown) M.viewIn(panel);
      panel.dataset.shown = "1";
      if (t === "cash" && !cashGrown) { cashGrown = true; growBars(); }
    }
  };
  window.jumpTo = function (t) {
    switchTab(t);
    var tb = document.querySelector(".tabs");
    if (tb) tb.scrollIntoView({ block: "start", behavior: M && M.reduced() ? "auto" : "smooth" });
  };
  window.addEventListener("hashchange", function () { switchTab((location.hash || "").slice(1), true); });

  /* ---------- Invoices ---------- */
  function inv(id) { return INVOICES.find(function (x) { return x.id === id; }); }
  function renderInvoices() {
    var before = M ? M.capture(document.getElementById("invTbody"), "data-inv") : null;
    var exc = INVOICES.filter(function (i) { return i.status !== "ok"; }).length;
    document.getElementById("kpiExc").textContent = exc;
    document.getElementById("kpiMatched").textContent = 147 + INVOICES.filter(function (i) { return i.orig === "ok" && i.label === i.origLabel; }).length + " of 151";
    document.getElementById("kpiExcNote").textContent = INVOICES.filter(function (i) { return i.status !== "ok"; }).map(function (i) { return i.kind; }).join(", ").replace(/^./, function (c) { return c.toUpperCase(); }) || "Nothing waits";
    document.getElementById("invTbody").innerHTML = INVOICES.map(function (i) {
      return '<tr data-status="' + i.status + "|" + esc(i.label) + '" class="inv-row ' + (i.id === selectedInv ? "selected" : "") + '" data-inv="' + i.id + '" tabindex="0" role="button" aria-pressed="' + (i.id === selectedInv) + '" onclick="selectInv(\'' + i.id + '\')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();selectInv(\'' + i.id + '\')}">' +
        '<td class="mono">' + i.id + '</td><td><div style="font-weight:500;">' + esc(i.supplier) + '</div><div style="font-size:12px;color:var(--color-text-muted);">' + i.po + "</div></td>" +
        '<td data-l="Amount" class="mono">' + i.amount + '</td><td><span class="badge ' + i.status + '">' + esc(i.label) + "</span></td></tr>";
    }).join("");
    if (M) M.play(document.getElementById("invTbody"), "data-inv", before, { enterNew: false, change: function () { return "pop"; } });
    renderInvDetail();
  }
  window.selectInv = function (id) { selectedInv = id; renderInvoices(); XO.reveal("invDetail"); };

  function renderInvDetail() {
    var i = inv(selectedInv), id = i.id;
    var b = function (cls, fn, label) { return '<button type="button" class="btn ' + cls + ' sm" onclick="' + fn + '">' + label + "</button>"; };
    var actions = "";
    if (i.status === "ask") {
      actions = b("ok", "approveInv('" + id + "')", "Approve and book") + b("subtle", "holdInv('" + id + "')", "Put on hold");
    } else if (i.status === "flag" && i.orig === "flag") {
      actions = ibanCheck[id]
        ? '<span class="badge ask">Being checked by phone, still stopped</span> ' + b("subtle", "resetIban('" + id + "')", "Undo")
        : b("flag", "startIban('" + id + "')", "Call the supplier");
      actions += ' <span style="font-size:12.5px;color:var(--color-text-muted);">There is no approve button here. The invoice stays stopped until the bank account is checked.</span>';
    } else if (i.status === "flag") { // held
      actions = b("ok", "approveInv('" + id + "')", "Approve after all") + b("subtle", "revertInv('" + id + "')", "Undo");
    } else {
      actions = i.orig === "ok" && i.label === i.origLabel
        ? b("subtle", "revertInv('" + id + "')", "Open it again")
        : '<span class="badge ok">' + esc(i.label) + "</span> " + b("subtle", "revertInv('" + id + "')", "Undo");
    }
    var det = document.getElementById("invDetail");
    var prevSig = det.dataset.sig, prevInv = det.dataset.inv;
    det.dataset.sig = i.status + "|" + i.label + "|" + !!ibanCheck[id]; det.dataset.inv = id;
    det.innerHTML =
      '<div class="panel-head"><h2>' + id + '</h2><span class="badge ' + i.status + '">' + esc(i.label) + "</span></div>" +
      '<div class="panel-body"><div style="font-weight:600;font-size:15px;">' + esc(i.supplier) + '</div><div class="diff-box">' +
      '<div class="diff-line"><span>The invoice says</span><strong class="mono">' + i.amount + "</strong></div>" +
      '<div class="diff-line"><span>The order says (' + i.po + ')</span><strong class="mono">' + i.poAmt + "</strong></div>" +
      '<div class="diff-line"><span>The warehouse says</span><span>' + esc(i.grn) + "</span></div>" +
      '<div class="diff-line"><span>Bank account</span><span>' + esc(i.iban) + "</span></div></div>" +
      '<div style="font-size:13px;color:var(--color-text-body);margin-bottom:14px;">' + esc(i.detailNote || i.note) + "</div>" +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">' + actions + "</div></div>";
    det.setAttribute("tabindex", "-1"); det.setAttribute("data-focus-host", "");
    det.setAttribute("aria-label", id + ", details");
    if (M && prevSig !== undefined) {
      if (prevInv !== id) M.viewIn(det);
      else if (prevSig !== det.dataset.sig) {
        var b = det.querySelector(".panel-head .badge");
        if (b) {
          M.animateClass(b, "mo-badge-pop");
          if (i.status === "ok" && /approved/i.test(i.label)) M.tick(b);
        }
      }
    }
  }
  /* M-1 / F1: after a keyboard decision, focus goes to the invoice detail (not to Undo). */
  function invFocus() { if (M) M.focusAfter(document.getElementById("invDetail")); }

  window.approveInv = function (id) {
    var i = inv(id); i.status = "ok"; i.label = "Approved"; i.detailNote = "Approved by " + USER + " and booked. A person still releases the payment.";
    addLog(USER, "Approved " + id + ".");
    renderInvoices(); invFocus(); XO.toast("Approved and booked. It is in the log with your name.");
  };
  window.holdInv = function (id) {
    var i = inv(id); i.status = "flag"; i.label = "On hold"; i.detailNote = "On hold. Nothing is booked until you decide again.";
    addLog(USER, "Put " + id + " on hold.");
    renderInvoices(); invFocus(); XO.toast("On hold. Nothing is booked until you decide again.");
  };
  window.revertInv = function (id) {
    var i = inv(id);
    if (i.orig === "ok") { i.status = "ask"; i.label = "Opened again"; i.detailNote = "Opened again by " + USER + "."; addLog(USER, "Opened " + id + " again."); }
    else { i.status = i.orig; i.label = i.origLabel; i.detailNote = null; addLog(USER, "Undid the decision on " + id + "."); }
    renderInvoices(); invFocus(); XO.toast(i.orig === "ok" ? id + " is open again and waits for you." : "Undid the decision on " + id + ".");
  };
  window.startIban = function (id) {
    ibanCheck[id] = true;
    addLog(USER, "Started a phone check of the bank account for " + id + ". The invoice is still stopped.");
    renderInvDetail(); invFocus(); XO.toast("Noted in the log. The invoice stays stopped, and nothing is paid.");
  };
  window.resetIban = function (id) {
    ibanCheck[id] = false;
    addLog(USER, "Took back the phone check for " + id + ". The invoice is still stopped.");
    renderInvDetail(); invFocus(); XO.toast("Undone. The invoice is still stopped.");
  };

  /* ---------- Month-end close ---------- */
  function renderClose() {
    var tb = document.getElementById("closeTbody");
    var before = M ? M.capture(tb, "data-close-id") : null;
    var doneCount = CLOSE_STEPS.filter(function (c) { return c.done; }).length;
    document.getElementById("kpiClose").textContent = doneCount + " of 6";
    document.getElementById("kpiCloseNote").textContent = doneCount === 6 ? "All signed" : (6 - doneCount) + " ready for you";
    tb.innerHTML = CLOSE_STEPS.map(function (c) {
      return '<tr data-close-id="' + c.id + '" data-status="' + (c.done ? "signed" : "open") + '" tabindex="-1" data-focus-host aria-label="' + esc(c.step) + '"><td style="font-weight:500;">' + esc(c.step) + "</td><td data-l=\"Prepared by\">" + c.by + '</td><td data-l="Result" style="color:var(--color-text-body);">' + esc(c.note) + "</td>" +
        "<td>" + (c.done ? '<span class="badge ok">' + 'Signed</span>' : '<span class="badge ask">Ready to sign</span>') + "</td>" +
        "<td>" + (c.done ? '<button type="button" class="btn subtle xs" onclick="toggleClose(\'' + c.id + '\')">Undo</button>' : '<button type="button" class="btn ok xs" onclick="toggleClose(\'' + c.id + '\')">Sign</button>') + "</td></tr>";
    }).join("");
    if (M) M.play(tb, "data-close-id", before, { enterNew: false, change: function (a, b, el) {
      var badge = el.querySelector(".badge");
      if (badge) { M.animateClass(badge, "mo-badge-pop"); if (b === "signed") M.tick(badge); }
      return "none";
    } });
  }
  window.toggleClose = function (id) {
    var c = CLOSE_STEPS.find(function (x) { return x.id === id; });
    c.done = !c.done;
    if (!c.done && reportLocked) { reportLocked = false; addLog(USER, "The report is a draft again, because a closing step was opened."); }
    addLog(USER, (c.done ? "Signed: " : "Took back the signature: ") + c.step + ".");
    renderClose(); renderReport();
    if (M) M.focusAfter(document.querySelector('#closeTbody [data-close-id="' + id + '"]'));
    XO.toast((c.done ? "Signed: " : "Signature taken back: ") + c.step);
  };

  /* ---------- Management report: can only be signed when every closing step is signed ---------- */
  function openSteps() { return CLOSE_STEPS.filter(function (c) { return !c.done; }).length; }
  function renderReport() {
    var btn = document.getElementById("btnLockReport"), n = openSteps();
    btn.textContent = reportLocked ? "Undo the signature" : "Sign the report";
    btn.className = reportLocked ? "btn subtle sm" : "btn ok sm";
    btn.disabled = !reportLocked && n > 0;
    document.getElementById("reportNote").textContent = reportLocked ? "Signed by " + USER + ". It can go to the board."
      : n ? "Draft. " + n + " closing step" + (n > 1 ? "s need" : " needs") + " a signature before the report can be signed." : "Draft. All closing steps are signed, so you can sign the report.";
    document.getElementById("reportNote").textContent += " The invoices that wait are from December, so they do not change this report.";
  }
  window.lockReport = function () {
    if (!reportLocked && openSteps()) return;
    reportLocked = !reportLocked;
    addLog(USER, reportLocked ? "Signed the November report." : "Took back the signature on the November report.");
    renderReport();
    if (M) M.focusAfter(document.getElementById("btnLockReport"));
    XO.toast(reportLocked ? "Report signed. It can go to the board." : "The report is a draft again.");
  };

  /* ---------- Cash ---------- */
  function renderAr() {
    var host = document.getElementById("arDraft");
    if (!host) {
      host = document.createElement("div"); host.id = "arDraft"; host.tabIndex = -1;
      document.getElementById("cashAlert").insertAdjacentElement("afterend", host);
    }
    host.innerHTML = ar === "drafted" ? '<div class="draft-box" style="margin-bottom:12px"><strong>A person sends this, not the agent</strong><pre>To: two customers with a late invoice\nSubject: Your invoice is past its due date\n\nOur records show that the invoice below has not been paid. When can we expect the payment? Thank you.</pre>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn ok sm" onclick="approveAr()">Approve and send</button><button type="button" class="btn subtle sm" onclick="discardAr()">Throw away</button></div></div>'
      : ar === "approved" ? '<p style="margin:0 0 12px"><span class="badge ok">Two reminders sent by ' + USER + "</span></p>" : "";
    document.getElementById("cashAlertSub").textContent = ar === "approved" ? "Reminders for two late invoices, DKK 1.1 million in all, have been sent." : "The agent suggests a reminder for two late invoices, DKK 1.1 million in all. A person sends it.";
    document.querySelector("#cashAlert button").hidden = ar !== "none";
  }
  window.draftAr = function () { ar = "drafted"; renderAr(); addLog("Finance agent", "Wrote a reminder for two late invoices. Not sent."); if (M) M.focusAfter(document.getElementById("arDraft")); };
  window.approveAr = function () { ar = "approved"; renderAr(); addLog(USER, "Approved and sent two payment reminders."); if (M) M.focusAfter(document.getElementById("arDraft")); XO.toast("Two reminders sent. They are in the log with your name."); };
  window.discardAr = function () { ar = "none"; renderAr(); addLog(USER, "Threw away the reminder. Nothing was sent."); if (M) M.focusAfter(document.getElementById("arDraft")); XO.toast("Nothing was sent."); };
  window.lateCash = function () { jumpTo("cash"); setScenario("late"); };

  window.setScenario = function (key) {
    var sc = CASH_SCENARIOS[key];
    ["base", "late", "cost"].forEach(function (k) {
      document.getElementById("sc-" + k).className = "btn sm " + (k === key ? "" : "subtle");
      document.getElementById("sc-" + k).setAttribute("aria-pressed", k === key);
    });
    document.getElementById("kpiMinCash").textContent = sc.min;
    document.getElementById("kpiCashNote").textContent = sc.note;
    document.getElementById("cashAlert").hidden = !sc.alert;
    if (!sc.alert && ar === "drafted") { ar = "none"; addLog(USER, "Closed the reminder without sending it."); }
    renderAr();
    var bars = document.getElementById("cashBars");
    var prevH = M ? M.$$(".bar-fill", bars).map(function (b) { return b.style.height; }) : [];
    bars.innerHTML = sc.pts.map(function (p) {
      var h = Math.round((p.v / 5.2) * 145);
      var cls = p.v < 2.5 ? "low" : p.v < 3.0 ? "warn" : "";
      return '<div class="bar-col"><div class="bar-val">' + p.v.toFixed(1) + 'M</div><div class="bar-fill ' + cls + '" style="height:' + h + 'px"></div><div class="bar-lbl">' + p.w + "</div></div>";
    }).join("");
    if (M && prevH.length && cashGrown) {
      M.$$(".bar-fill", bars).forEach(function (f, i) {
        if (prevH[i] && prevH[i] !== f.style.height && !M.reduced() && f.animate) {
          f.animate([{ height: prevH[i] }, { height: f.style.height }], { duration: M.token("--mo-slower", 360), easing: "cubic-bezier(.2,.8,.2,1)" });
        }
      });
    }
    placeBuffer();
  };

  /* M-4: the buffer line is placed from the chart's data scale (bar height = v / 5.2 * 145 px),
     never from a bar's animated on-screen size. */
  var CASH_MAX = 5.2, BAR_MAX_PX = 145, BUFFER_M = 2.5;
  var cashGrown = false;
  function placeBuffer() {
    var box = document.getElementById("cashBars"); if (!box) return;
    var fill = box.querySelector(".bar-fill"); if (!fill) return;
    var line = box.querySelector(".mo-buffer");
    if (!line) {
      line = document.createElement("div"); line.className = "mo-buffer"; line.setAttribute("aria-hidden", "true");
      line.innerHTML = "";
      box.appendChild(line);
    }
    // Baseline = bottom padding of the chart + label height + the column gap.
    // Measured from layout sizes only, so growing/morphing bars and column heights never move it.
    var lbl = box.querySelector(".bar-lbl");
    var col = fill.parentNode;
    var gap = parseFloat(getComputedStyle(col).rowGap) || 0;
    var padB = parseFloat(getComputedStyle(box).paddingBottom) || 0;
    var baselineFromBottom = padB + (lbl ? lbl.offsetHeight : 0) + gap;
    line.style.bottom = (baselineFromBottom + BUFFER_M * (BAR_MAX_PX / CASH_MAX)) + "px";
  }
  function growBars() {
    var cols = M ? M.$$("#cashBars .bar-col") : [];
    cols.forEach(function (c, i) { c.style.setProperty("--n", i); if (!M.reduced()) M.animateClass(c, "mo-grow"); });
    placeBuffer();
    var line = document.querySelector("#cashBars .mo-buffer");
    if (line && M && !M.reduced()) M.animateClass(line, "mo-draw");
  }

  // AR draft button in the alert
  document.querySelector("#cashAlert button").setAttribute("onclick", "draftAr()");

  log.forEach(function (l, i) { l.id = "ws-seed-" + i; });
  renderInvoices();
  renderClose();
  renderReport();
  setScenario("base");
  renderLog();
  switchTab((location.hash || "").slice(1) || "invoices", true);
  if ((location.hash || "").slice(1) === "cash") { cashGrown = true; growBars(); }
  window.addEventListener("resize", placeBuffer);
})();
