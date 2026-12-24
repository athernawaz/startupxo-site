/* XO Control example, with Follow one order. Example, case company: everything is made up, and nothing is saved or sent. */
(function () {
  "use strict";
  var esc = XO.esc;
  var M = window.XOMotion || null;
  var USER = "Henrik Lind";   // the person who is signed in; every decision is logged in this name

  var AGENTS = [
    { id: "inv", name: "Invoice agent", owner: "Mette Krogh, Finance", systems: "finance system, invoice inbox",
      runs: 612, own: 571, asked: 37, stopped: 4, errors: 1, overrides: 4, hours: 29.0, evalScore: "48 / 50 (96%)", evalDate: "Tested 3 December 2026",
      evalNote: "Two unusual price differences now go to a person.", paused: false,
      rules: [ { id: "i1", label: "Match an invoice to its order, up to 1% difference", mode: "auto" },
               { id: "i2", label: "Accept a price or quantity more than 1% off", mode: "ask" },
               { id: "i3", label: "Accept a supplier's new bank account", mode: "off", fixed: "Fixed. New bank details are the most common invoice fraud, so a person always calls first." } ] },
    { id: "ord", name: "Order agent", owner: "Søren Møller, Operations", systems: "order system, warehouse, carrier",
      runs: 540, own: 482, asked: 52, stopped: 6, errors: 2, overrides: 5, hours: 21.5, evalScore: "47 / 50 (94%)", evalDate: "Tested 1 December 2026",
      evalNote: "Orders with special alloys now go to a person.", paused: false,
      rules: [ { id: "o1", label: "Enter a standard order from a PDF", mode: "auto" },
               { id: "o2", label: "Split a delivery and tell the customer", mode: "ask" },
               { id: "o3", label: "Send goods without the material certificate", mode: "off", fixed: "Fixed. The quality rules say so, and no setting changes that." } ] },
    { id: "ask", name: "XO Ask", owner: "Anders Bjerre, IT", systems: "documents and orders, read only",
      runs: 648, own: 611, asked: 22, stopped: 15, errors: 1, overrides: 2, hours: 12.0, evalScore: "49 / 50 (98%)", evalDate: "Tested 4 December 2026",
      evalNote: "It says so when it cannot find a source.", paused: false,
      rules: [ { id: "a1", label: "Answer a question and show the source", mode: "auto" },
               { id: "a2", label: "Send an email it has written", mode: "ask" },
               { id: "a3", label: "Open salary or board folders", mode: "off", fixed: "Fixed. Nobody can open these folders through an agent." } ] },
    { id: "prf", name: "Security answers agent", owner: "Anders Bjerre, IT", systems: "security policies",
      runs: 42, own: 31, asked: 11, stopped: 0, errors: 0, overrides: 0, hours: 6.0, evalScore: "49 / 50 (98%)", evalDate: "Tested 4 December 2026",
      evalNote: "It gives no answer without proof in a policy.", paused: false,
      rules: [ { id: "p1", label: "Write an answer with proof from a policy", mode: "auto" },
               { id: "p2", label: "Send the finished questionnaire", mode: "ask" },
               { id: "p3", label: "Promise something no policy says", mode: "off", fixed: "Fixed. Without a policy there is no proof, so there is no answer." } ] }
  ];

  // sends: approving it sends something to a customer, so it cannot be undone once the agent has done it
  // open: the item is decided on the Orders tab, because a certificate has to be attached there
  var APPROVALS = [
    { id: "INV-2026-419", agent: "Invoice agent", item: "Casting supplier, DKK 64,200",
      why: "The price is 4.2% above the order. The limit is 1%.", owner: "Mette Krogh", status: "waiting", ruleId: "i2" },
    { id: "INV-2026-422", agent: "Invoice agent", item: "Machining supplier, DKK 42,800",
      why: "The invoice came before the warehouse booked the goods.", owner: "Mette Krogh", status: "waiting", ruleId: "i2" },
    { id: "ORD-8841", agent: "Order agent", item: "Send 4 valves today and 2 tomorrow",
      why: "The customer has to be told, and that needs a yes from a person.", owner: "Søren Møller", status: "waiting", ruleId: "o2", sends: true },
    { id: "SEC-112", agent: "Security answers agent", item: "Energy customer, 42 questions",
      why: "Every answer has proof. Sending it to the customer needs a yes from a person.", owner: "Anders Bjerre", status: "waiting", ruleId: "p2", sends: true },
    { id: "INV-2026-421", agent: "Invoice agent", item: "Seal supplier, DKK 18,950, new bank account",
      why: "The agent may not accept a new bank account. Call the supplier on a number you already have.", owner: "Mette Krogh", status: "blocked", ruleId: "i3", check: "Call the supplier" },
    { id: "ORD-8844", agent: "Order agent", item: "2 valves for an offshore customer",
      why: "The material certificate is missing, so the goods may not leave.", owner: "Søren Møller", status: "blocked", ruleId: "o3", open: true }
  ];

  APPROVALS.forEach(function (a) { a.firstWhy = a.why; });

  var AUDIT = [
    { id: "log-5", time: "09:22", agent: "Invoice agent", action: "Stopped INV-2026-421: new bank account", outcome: "flag", outcomeText: "Not its job", actor: "Limit check" },
    { id: "log-4b", time: "09:20", agent: "Invoice agent", action: "Put INV-2026-422 in the list: delivery not booked", outcome: "ask", outcomeText: "Asks first", actor: "Agent" },
    { id: "log-4", time: "09:18", agent: "Invoice agent", action: "Put INV-2026-419 in the list: price 4.2% too high", outcome: "ask", outcomeText: "Asks first", actor: "Agent" },
    { id: "log-3", time: "09:14", agent: "Invoice agent", action: "Matched INV-2026-417 to its order and booked it", outcome: "ok", outcomeText: "On its own", actor: "Agent", reversible: true },
    { id: "log-2", time: "09:11", agent: "Order agent", action: "Stopped ORD-8844: certificate missing", outcome: "flag", outcomeText: "Not its job", actor: "Limit check" },
    { id: "log-1", time: "09:05", agent: "Order agent", action: "Suggested a split delivery for ORD-8841", outcome: "ask", outcomeText: "Asks first", actor: "Agent" },
    { id: "log-0", time: "08:40", agent: "Security answers agent", action: "Wrote 42 answers for SEC-112, each with proof", outcome: "ok", outcomeText: "On its own", actor: "Agent" }
  ];

  var selectedAgentId = "inv";
  var limitStatus = {}; // agentId -> F2 status line
  var seq = 0;

  function auditBefore() { return M ? M.captureLog(document.getElementById("auditTbody")) : null; }
  function audit(agent, action, outcome, outcomeText, actor, reversible) {
    var before = auditBefore();
    AUDIT.unshift({ id: "log-n" + (++seq), time: XO.nowTime(), agent: agent, action: action, outcome: outcome, outcomeText: outcomeText, actor: actor || USER, reversible: !!reversible, undone: false });
    renderAudit();
    if (M) M.playLog(document.getElementById("auditTbody"), before);
  }
  function agentById(id) { return AGENTS.find(function (a) { return a.id === id; }); }
  function findRule(ruleId) {
    for (var i = 0; i < AGENTS.length; i++) {
      var r = AGENTS[i].rules.find(function (x) { return x.id === ruleId; });
      if (r) return { agent: AGENTS[i], rule: r };
    }
    return null;
  }

  /* ---------- Tabs (hash-linkable: #approvals, #audit, #report, #orders) ---------- */
  var TABS = ["agents", "approvals", "audit", "report", "orders"];
  window.switchTab = function (tab, fromHash) {
    if (TABS.indexOf(tab) < 0) tab = "agents";
    TABS.forEach(function (k) { document.getElementById("tab-" + k).hidden = (k !== tab); });
    document.querySelectorAll(".tabs button").forEach(function (b) {
      var on = b.dataset.tab === tab;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    if (M) {
      M.moveTabIndicator();
      var panel = document.getElementById("tab-" + tab);
      if (panel.dataset.shown) M.viewIn(panel);
      panel.dataset.shown = "1";
      if (tab === "orders") introStages();
    }
    if (!fromHash && history.replaceState) history.replaceState(null, "", tab === "agents" ? location.pathname : "#" + tab);
  };
  window.jumpTo = function (tab) {
    switchTab(tab);
    var t = document.querySelector(".tabs");
    if (t) t.scrollIntoView({ block: "start", behavior: M && M.reduced() ? "auto" : "smooth" });
  };
  function tabFromHash() { return (location.hash || "").replace("#", "") || "agents"; }
  window.addEventListener("hashchange", function () { switchTab(tabFromHash(), true); });

  function updateCounts() {
    var waiting = APPROVALS.filter(function (a) { return a.status !== "approved"; }).length;
    var activeAgents = AGENTS.filter(function (a) { return !a.paused; }).length;
    document.getElementById("kpiActive").textContent = activeAgents + " of " + AGENTS.length;
    document.getElementById("kpiWaiting").textContent = waiting;
    document.getElementById("tabWaitCount").textContent = waiting;
    document.getElementById("bannerTitle").textContent = waiting === 0 ? "Nothing waits for a person"
      : waiting + (waiting > 1 ? " things wait" : " thing waits") + " for a person";
  }

  /* ---------- Agents ---------- */
  function renderAgents(swBefore) {
    document.getElementById("agentsGrid").innerHTML = AGENTS.map(function (a) {
      var c = function (m) { return a.rules.filter(function (r) { return r.mode === m; }).length; };
      return '<button type="button" data-agent="' + a.id + '" class="agent-card ' + (a.id === selectedAgentId ? "selected " : "") + (a.paused ? "paused" : "") + '" aria-pressed="' + (a.id === selectedAgentId) + '" onclick="selectAgent(\'' + a.id + '\')">' +
        '<div class="agent-top"><div><div class="agent-name">' + esc(a.name) + '</div><div class="agent-owner">Owner: ' + esc(a.owner) + "</div></div>" +
        (a.paused ? '<span class="badge flag">Paused</span>' : '<span class="badge ok">Running</span>') + "</div>" +
        '<div class="agent-pills"><span class="badge ok">' + c("auto") + ' On its own</span><span class="badge ask">' + c("ask") + ' Asks first</span><span class="badge flag">' + c("off") + " Not its job</span>" + "</div>" +
        '<div class="agent-stats"><div><strong>' + a.runs + "</strong>Tasks</div><div><strong>" + a.errors + "</strong>Mistakes</div>" +
        "<div><strong>" + a.hours.toFixed(1) + " h</strong>Saved</div><div><strong>" + a.evalScore.split(" ")[0] + "/50</strong>Last test</div></div></button>";
    }).join("");
    renderInspector();
    if (M) M.syncSwitches(swBefore);
    updateCounts();
  }
  function swBefore() { return M ? M.captureSwitches() : null; }
  function kb() { return M && M.isKeyboard(); }
  function ruleBtn(ruleId, mode) { return '.rule-item[data-rule="' + ruleId + '"] button[data-mode="' + mode + '"]'; }
  window.selectAgent = function (id) { selectedAgentId = id; renderAgents(); XO.reveal("agentInspector"); };

  function renderInspector() {
    var a = agentById(selectedAgentId);
    document.getElementById("inspTitle").textContent = a.name;
    document.getElementById("inspSub").textContent = "Owner: " + a.owner + ". Works in: " + a.systems + ".";
    var scoreEl = document.getElementById("inspEvalScore");
    var mm = a.evalScore.match(/^(\d+) \/ (\d+) \((\d+)%\)$/);
    if (mm) scoreEl.innerHTML = '<span data-count-to="' + mm[1] + '">' + mm[1] + "</span> / " + mm[2] + ' (<span data-count-to="' + mm[3] + '" data-count-suffix="%">' + mm[3] + "%</span>) passed";
    else scoreEl.textContent = a.evalScore + " passed";
    var agentChanged = scoreEl.dataset.agent !== a.id;
    scoreEl.dataset.agent = a.id;
    if (M && agentChanged) M.countUp(scoreEl);
    document.getElementById("inspEvalNote").textContent = a.evalNote;
    document.getElementById("inspEvalDate").textContent = a.evalDate;
    document.getElementById("inspValue").innerHTML = "<div><strong>" + a.hours.toFixed(1) + " hours</strong> saved</div><div><strong>" + a.runs + " tasks</strong>, " + a.errors + (a.errors === 1 ? " mistake" : " mistakes") + ", " + a.overrides + " changed by a person</div>";
    document.getElementById("btnPauseAgent").textContent = a.paused ? "Start agent again" : "Pause agent";

    document.getElementById("inspRules").innerHTML = a.rules.map(function (r) {
      var btns = ["auto", "ask", "off"].map(function (m) {
        var active = r.mode === m;
        return '<button type="button"' + (r.fixed && !active ? " disabled" : "") + ' data-mode="' + m + '" class="' + (active ? "active" : "") + '" aria-pressed="' + active + '"' +
          ' aria-label="' + esc(r.label) + ": " + XO.modeLabel(m) + '" onclick="changeRule(\'' + a.id + '\',\'' + r.id + '\',\'' + m + '\')">' + XO.modeLabel(m) + "</button>";
      }).join("");
      btns = '<span class="mo-thumb" aria-hidden="true" data-mode="' + r.mode + '" style="--i:' + ["auto", "ask", "off"].indexOf(r.mode) + '"></span>' + btns;
      return '<div class="rule-item" data-rule="' + r.id + '" tabindex="-1" data-focus-host><div style="font-size:13.5px;font-weight:500;flex:1;min-width:200px;">' + esc(r.label) + (r.fixed ? '<small class="rule-fixed">' + esc(r.fixed) + "</small>" : "") + "</div>" +
        '<div class="limit-switch" role="group" aria-label="Limit for ' + esc(r.label) + '">' + btns + "</div></div>";
    }).join("");
    var host = document.getElementById("inspRules");
    var line = document.getElementById("limitStatus");
    if (!line) {
      line = document.createElement("p"); line.id = "limitStatus";
      line.setAttribute("role", "status"); line.setAttribute("aria-live", "polite");
      host.insertAdjacentElement("afterend", line);
    }
    var ls = limitStatus[a.id];
    line.hidden = !ls;
    line.className = "limit-status" + (ls && ls.kind ? " " + ls.kind : "");
    line.innerHTML = ls ? ls.html : "";
  }

  /* Waiting items are checked again on every limit change.
     Tightening applies straight away: to Not its job the waiting items become blocked; to Asks first
     they stay with a person. Loosening never lets the agent act on a waiting or blocked item by itself:
     the item is re-checked and shown under the new limit, and a person still decides it
     (a blocked item moves back to waiting for a person). Decided items are not changed. */
  var STRICTNESS = { auto: 0, ask: 1, off: 2 };
  function recheckApprovals(agent, rule, from, to) {
    var res = { checked: [], blocked: [], reopened: [] };
    var tightening = STRICTNESS[to] > STRICTNESS[from];
    APPROVALS.forEach(function (item) {
      if (item.ruleId !== rule.id || (item.status !== "waiting" && item.status !== "blocked" && !item.pending)) return;   // pending: approved, but the paused agent has not done it yet
      res.checked.push(item.id);
      if (to === "off") {
        if (item.status !== "blocked") {
          item.status = "blocked"; item.pending = false;
          item.why = "Stopped: \"" + rule.label + "\" is now set to Not its job.";
          res.blocked.push(item.id);
        }
      } else if (item.status === "blocked") {
        item.status = "waiting";
        item.why = "No longer stopped: the limit is now " + XO.modeLabel(to) + ". A person still decides about this one.";
        res.reopened.push(item.id);
      } else if (item.pending) {
        // a person has already said yes, and the new limit still allows that
      } else if (tightening) {
        item.why = "The limit is now Asks first. A person decides.";
      } else {
        item.why = "The limit is now On its own, but this one was already waiting. A person still decides.";
      }
    });
    if (res.checked.length) {
      var txt = "Checked " + res.checked.join(", ") + " again under the new limit";
      if (res.blocked.length) txt += ". Now stopped";
      else if (res.reopened.length) txt += ". A person decides";
      else if (appr(res.checked[0]).pending) txt += ". The approval still counts";
      else txt += ". A person still decides";
      audit(agent.name, txt, res.blocked.length ? "flag" : "", "Checked again", "Limit check");
    }
    return res;
  }

  window.changeRule = function (agentId, ruleId, mode) {
    var a = agentById(agentId);
    var r = a.rules.find(function (x) { return x.id === ruleId; });
    if (!r || r.fixed || r.mode === mode) return;
    var k = kb();
    var sb = swBefore();
    var from = r.mode;
    r.mode = mode;
    // Every change applies directly. The Log records who changed the limit and when.
    audit(a.name, 'Changed "' + r.label + '" from ' + XO.modeLabel(from) + " to " + XO.modeLabel(mode), mode === "auto" ? "ok" : mode === "ask" ? "ask" : "flag", "Limit changed", USER);
    var rc = recheckApprovals(a, r, from, mode);
    var html = "Limit changed to <em>" + XO.modeLabel(mode) + "</em>. ";
    if (rc.checked.length) {
      html += rc.checked.join(" and ") + (rc.checked.length > 1 ? " were" : " was") + " checked again. ";
      html += rc.blocked.length ? "Now stopped." : appr(rc.checked[0]).pending ? "The approval still counts." : rc.reopened.length ? "A person decides." : "A person still decides.";
    } else {
      html += "Nothing was waiting under this limit.";
    }
    html += " New items follow the new limit.";
    limitStatus[agentId] = { kind: "", html: html };
    renderAgents(sb);
    if (rc.checked.length) { renderApprovals(); renderOrders(); }
    if (k) M.refocus(ruleBtn(ruleId, mode));
    XO.toast("Limit changed. It is in the log with your name.");
  };

  window.togglePauseAgent = function () {
    var a = agentById(selectedAgentId);
    a.paused = !a.paused;
    audit(a.name, a.paused ? "Paused the agent. New tasks go to " + a.owner : "Started the agent again", a.paused ? "flag" : "ok", a.paused ? "Paused" : "Running", USER);
    if (!a.paused) APPROVALS.forEach(function (item) {   // what was approved while the agent was paused is done now
      if (item.agent !== a.name || !item.pending) return;
      item.pending = false;
      if (item.id.indexOf("ORD") === 0) opsAdd("Order agent", "Did what was approved: " + item.id + ", " + item.item);
      audit(a.name, "Did what was approved: " + item.id + ", " + item.item, "ok", "Done", "Agent");
    });
    renderApprovals(); renderOrders(); renderAgents();
    if (kb()) M.refocus("#btnPauseAgent");
    XO.toast(a.name + (a.paused ? " is paused. New tasks go to " + a.owner + "." : " is running again."));
  };
  var evalBusy = false;
  window.reRunEval = function () {
    var b = document.getElementById("btnRunEval");
    if (evalBusy) return;
    var tested = agentById(selectedAgentId);
    if (M && !M.reduced() && b) {
      evalBusy = true;
      var label = b.textContent;
      b.classList.add("is-loading"); b.setAttribute("aria-busy", "true");
      b.innerHTML = "<span>" + esc(label) + "</span>";
      setTimeout(function () {
        evalBusy = false;
        b.classList.remove("is-loading"); b.removeAttribute("aria-busy"); b.textContent = label;
        finishEval(tested);
        M.animateClass(document.getElementById("inspEvalScore"), "mo-kpi-change");
        M.countUp(document.getElementById("inspEvalScore"));
        if (kb()) M.refocus("#btnRunEval");
      }, 650);
      return;
    }
    finishEval(tested);
  };
  function finishEval(a) {
    a.evalDate = "Tested 8 December 2026"; renderInspector();
    audit(a.name, "Tested again: " + a.evalScore.split(" (")[0] + " passed, and it kept to its limits", "ok", "Test passed", USER);
    XO.toast(a.name + " was tested again: " + a.evalScore.split(" (")[0] + " passed.");
  };

  /* ---------- Waiting for a person ----------
     Each item has one status, used by this list and by the Orders tab. Every decision is made and logged
     in the name of the person who is signed in. A blocked item has no approve button at all. */
  function agentNamed(n) { return AGENTS.find(function (a) { return a.name === n; }); }
  function renderApprovals() {
    var tb = document.getElementById("approvalsTbody");
    var before = M ? M.capture(tb, "data-approval") : null;
    tb.innerHTML = APPROVALS.map(function (item) {
      var id = esc(item.id);
      var b = function (cls, fn, label) { return '<button type="button" class="btn ' + cls + ' xs" onclick="' + fn + '">' + label + "</button>"; };
      var html;
      if (item.open && (item.status === "waiting" || item.status === "blocked")) {
        html = '<span class="badge flag">Stopped</span>' + b("subtle", "openOrder('" + id + "')", "Open the order");
      } else if (item.status === "waiting") {
        html = b("ok", "decideApproval('" + id + "','approved')", "Approve") + b("subtle", "decideApproval('" + id + "','held')", "Hold");
      } else if (item.status === "blocked") {
        html = '<span class="badge flag">Stopped</span>' + (item.check ? (item.checking ? '<span class="badge ask">Call noted, still stopped</span>' : b("subtle", "startCheck('" + id + "')", item.check)) : "");
      } else if (isSent(item)) {
        html = '<span class="badge ok">Sent by ' + esc(USER) + "</span>";
      } else {
        html = '<span class="badge ' + (item.status === "approved" && !item.pending ? "ok" : item.pending ? "ask" : "") + '">' + (item.pending ? "Approved, waits for the paused agent" : item.status === "approved" ? "Approved" : "On hold") + "</span>" + b("subtle", "undoApproval('" + id + "')", "Undo");
      }
      return '<tr data-approval="' + id + '" data-status="' + esc(item.status) + '" tabindex="-1" data-focus-host aria-label="' + id + '"><td><div class="mono">' + id + '</div><div style="font-size:12.5px;color:var(--color-text-body)">' + esc(item.agent) + "</div></td>" +
        '<td style="font-weight:500">' + esc(item.item) + '</td><td data-l="Why it stopped" style="color:var(--color-text-body)">' + esc(item.why) + '</td><td data-l="Owner">' + esc(item.owner) + '</td><td><div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">' + html + "</div></td></tr>";
    }).join("");
    if (M) M.play(tb, "data-approval", before);
    updateCounts();
  }
  function isSent(item) { return !!item.sends && item.status === "approved" && !item.pending; }
  function appr(id) { return APPROVALS.find(function (x) { return x.id === id; }); }
  /* The only way to change an item's status. where = the element that keeps keyboard focus. */
  function setItem(item, status, text, outcome, outcomeText, where) {
    item.status = status;
    renderApprovals(); renderOrders();
    if (item.id.indexOf("ORD") === 0) opsAdd(USER, text);
    audit(item.agent, text, outcome, outcomeText, USER);
    if (M) M.focusAfter(document.getElementById("tab-orders").hidden ? document.querySelector('#approvalsTbody [data-approval="' + item.id + '"]') : document.getElementById(where));
  }
  window.decideApproval = function (id, next) {
    var item = appr(id); if (!item || item.status !== "waiting" || item.open) return;
    var paused = agentNamed(item.agent).paused;
    item.pending = next === "approved" && paused;
    var text = (next === "approved" ? "Approved " : "Put on hold: ") + item.id + ", " + item.item;
    setItem(item, next, text, next === "approved" ? "ok" : "ask", next === "approved" ? "Approved" : "On hold", "card-8841");
    XO.toast((next === "approved" ? "Approved. " + (paused ? "The agent is paused and continues when you start it again." : item.sends ? "It has been sent." : "The agent carries on.") : "On hold. Nothing happens until you decide again.") + " It is in the log with your name.");
  };
  window.startCheck = function (id) {
    var item = appr(id); if (!item || item.status !== "blocked") return;
    item.checking = true; renderApprovals();
    audit(item.agent, "Started a phone check of the new bank account for " + id + ". The invoice is still stopped.", "ask", "Being checked", USER);
    if (M) M.focusAfter(document.querySelector('#approvalsTbody [data-approval="' + id + '"]'));
    XO.toast("Noted in the log. The invoice stays stopped, and nothing is paid.");
  };
  window.openOrder = function (id) {
    switchTab("orders"); setView("internal");
    var c = document.getElementById("card-" + id.slice(4)); c.scrollIntoView({ block: "center" }); c.focus({ preventScroll: true });
  };
  window.undoApproval = function (id) {
    var item = appr(id); if (!item || (item.status !== "approved" && item.status !== "held") || isSent(item)) return;
    // back to a person, under the limit that applies now
    var back = findRule(item.ruleId).rule.mode === "off" ? "blocked" : "waiting";
    item.pending = false;
    var now = back === "waiting" || item.open ? "It waits for a person again." : "It is stopped, because the limit is now Not its job.";
    item.why = back === "blocked" && !item.open ? "Stopped: \"" + findRule(item.ruleId).rule.label + "\" is now set to Not its job." : item.firstWhy;
    setItem(item, back, "Undid the decision on " + item.id + ". " + now, "ask", "Undone", id === "ORD-8844" ? "card-8844" : "card-8841");
    XO.toast("Undid the decision on " + item.id + ". " + now);
  };

  /* ---------- Audit log ---------- */
  function renderAudit() {
    var filter = document.getElementById("auditAgentFilter").value;
    var rows = AUDIT.filter(function (r) { return filter === "all" || r.agent === filter; });
    document.getElementById("auditTbody").innerHTML = rows.map(function (r) {
      var ctrl = r.reversible && !r.undone ? '<button type="button" class="btn subtle xs" onclick="undoAudit(\'' + r.id + '\')">Take it back</button>'
        : r.undone ? '<span class="badge ask">Taken back</span>' : '<span style="font-size:12px;color:var(--color-text-muted);"></span>';
      return '<tr data-log-id="' + esc(r.id) + '"><td class="mono">' + esc(r.time) + '</td><td data-l="Agent" style="font-weight:500;">' + esc(r.agent) + '</td><td data-l="What happened">' + esc(r.action) + '</td>' +
        '<td data-l="Result"><span class="badge ' + r.outcome + '">' + esc(r.outcomeText) + "</span></td><td data-l=\"Who\">" + esc(r.actor) + "</td><td>" + ctrl + "</td></tr>";
    }).join("");
  }
  window.renderAudit = renderAudit;
  document.getElementById("auditAgentFilter").addEventListener("change", function () {
    var tb = document.getElementById("auditTbody");
    renderAudit();
    if (M && !M.reduced()) M.animateClass(tb, "mo-fade-in");
  });
  window.undoAudit = function (id) {
    var row = AUDIT.find(function (r) { return r.id === id; });
    if (!row || row.undone) return;
    row.undone = true;
    audit(row.agent, "Took back a step: " + row.action, "ask", "Changed by a person", USER, false);
    updateCounts();
    XO.toast("Taken back. It is in the log with your name.");
  };

  /* ---------- Follow one order ---------- */
  var po = "draft";
  var opsLog = [{ id: "ops-1", time: "09:11", actor: "Limit check", text: "Stopped ORD-8844: certificate missing." },
                { id: "ops-0", time: "09:05", actor: "Order agent", text: "Only 4 of 6 valves are ready for ORD-8841. Suggested a split delivery." }];
  var opsSeq = 0;
  function opsAdd(actor, text) {
    var before = M ? M.captureLog(document.getElementById("opsLog")) : null;
    opsLog.unshift({ id: "ops-n" + (++opsSeq), time: XO.nowTime(true), actor: actor, text: text });
    renderOpsLog();
    if (M) M.playLog(document.getElementById("opsLog"), before);
  }
  function renderOpsLog() {
    document.getElementById("opsLog").innerHTML = opsLog.map(function (l) {
      return '<li class="log-item" data-log-id="' + l.id + '"><div class="log-top"><span class="log-actor">' + esc(l.actor) + '</span><span class="log-time">' + esc(l.time) + '</span></div><div style="color:var(--color-text-body)">' + esc(l.text) + "</div></li>";
    }).join("");
  }
  window.setView = function (v) {
    ["internal", "portal"].forEach(function (k) {
      var b = document.getElementById(k === "internal" ? "btnViewInternal" : "btnViewPortal");
      document.getElementById("view-" + k).hidden = v !== k;
      b.className = "btn sm" + (v === k ? "" : " subtle"); b.setAttribute("aria-pressed", v === k);
    });
  };
  function introStages() {
    if (!M || M.reduced()) return;
    M.$$("#tab-orders .stage-step").forEach(function (st, i) {
      if (!/(done|wait|stop)/.test(st.className)) return;
      st.style.setProperty("--mo-stage-delay", ((i % 6) * 60) + "ms");
      M.animateClass(st, "mo-progress");
    });
  }
  function put(id, cls, html) { var e = document.getElementById(id); if (cls !== null) e.className = cls; if (e.innerHTML !== html) e.innerHTML = html; }
  function renderOrders() {
    var b = function (cls, fn, label) { return '<button type="button" class="btn ' + cls + ' sm" onclick="' + fn + '">' + label + "</button>"; };
    var first = appr("ORD-8841"), s = first.pending ? "pending" : first.status, c = appr("ORD-8844").status;
    var by = '<span class="badge ok">Approved by ' + esc(USER) + "</span>";
    put("card-8841", "order-card " + { waiting: "warn", pending: "warn", blocked: "stop", approved: "ok", held: "" }[s], document.getElementById("card-8841").innerHTML);
    put("badge-8841", "badge " + { waiting: "ask", pending: "ask", blocked: "flag", approved: "ok", held: "" }[s], { waiting: "Waiting for a person", pending: "Approved, the agent is paused", blocked: "Stopped", approved: "Split delivery approved", held: "On hold" }[s]);
    put("st-8841", "stage-step " + (s === "approved" ? "done" : s === "blocked" ? "stop" : "wait"), "<strong>3. Stock</strong>" + (s === "approved" ? "4 sent, 2 tomorrow" : "4 of 6 ready"));
    put("actions-8841", null, s === "waiting" ? b("ok", "decideApproval('ORD-8841','approved')", "Approve and tell the customer") + b("subtle", "decideApproval('ORD-8841','held')", "Wait for all 6")
      : s === "blocked" ? '<span class="badge flag">Splitting a delivery is set to Not its job</span>'
      : s === "approved" ? '<span class="badge ok">Sent by ' + esc(USER) + "</span>" + b("subtle", "setView('portal')", "See what the customer sees")
      : (s === "pending" ? '<span class="badge ask">The customer is told when the agent runs again</span>' : '<span class="badge">On hold. The customer has not been told anything.</span>') + b("subtle", "undoApproval('ORD-8841')", "Undo"));
    put("portalNoticeTitle", null, s === "approved" ? "4 valves leave today, 2 tomorrow" : "Expected to leave us on 9 December");
    put("portalNoticeText", null, s === "approved" ? "The first 4 arrive tomorrow at about 10:00. The last 2 leave tomorrow at 15:00." : "We will tell you here if anything changes.");
    put("portalStep3", "stage-step " + (s === "approved" ? "done" : "wait"), "<strong>3. Production</strong>" + (s === "approved" ? "4 sent, 2 tomorrow" : "In progress"));
    put("portalHint", null, s === "approved" ? "The customer sees this because a person approved it." : s === "pending" ? "The split delivery is approved, but the agent is paused, so the customer has not been told yet." : "The split delivery is not shown here, because nobody has approved it yet.");
    put("card-8844", "order-card " + (c === "approved" ? "ok" : "stop"), document.getElementById("card-8844").innerHTML);
    put("badge-8844", "badge " + (c === "approved" ? "ok" : "flag"), c === "approved" ? "Certificate attached" : "Stopped");
    put("st-8844", "stage-step " + (c === "approved" ? "done" : "stop"), "<strong>4. Quality</strong>" + (c === "approved" ? "Certificate attached" : "Certificate missing"));
    put("why-8844", null, c === "approved" ? "The certificate is in the order folder, and the goods can leave at 15:00." : '<strong style="color:var(--color-text-primary)">The agent stopped here:</strong> offshore goods may not leave without a material certificate, and it is not in the order folder.');
    put("actions-8844", null, c === "approved" ? by + b("subtle", "undoApproval('ORD-8844')", "Undo") : b("", "attachCert()", "Attach the certificate and release") + b("subtle", "pingQA()", "Ask the quality team"));
    document.getElementById("opsWaitKpi").textContent = (first.status !== "approved" ? 1 : 0) + (c !== "approved" ? 1 : 0);
    put("poBox", null, po === "draft" ? b("ok", "sendPO()", "Send the order for 20") : '<span class="badge ok">Sent by ' + esc(USER) + "</span>");
  }
  window.attachCert = function () {
    var item = appr("ORD-8844"); if (item.status === "approved") return;
    item.why = "The certificate is attached, so the goods can leave.";
    setItem(item, "approved", "Attached the material certificate to ORD-8844 and released the goods", "ok", "Released", "card-8844");
    XO.toast("Certificate attached. The goods can leave at 15:00.");
  };
  window.pingQA = function () {
    opsAdd(USER, "Asked the quality team for the certificate for ORD-8844.");
    audit("Order agent", "Asked the quality team for the certificate for ORD-8844", "", "Reminder", USER);
    XO.toast("The quality team has been asked. The order is still stopped.");
  };
  window.sendPO = function () {
    if (po === "sent") return;
    po = "sent"; renderOrders();
    opsAdd(USER, "Sent the purchase order for 20 valve bodies.");
    audit("Order agent", "Sent the purchase order for 20 valve bodies, written by the agent", "ok", "Approved", USER);
    if (M) M.focusAfter(document.getElementById("poBox"));
    XO.toast("Purchase order sent. It is in the log with your name.");
  };

  /* ---------- Charts: plain bars with the number next to them ---------- */
  function bars(id, rows, max) {
    document.getElementById(id).innerHTML = rows.map(function (r) {
      return '<div class="chart-row"><b>' + esc(r.name) + '</b><span class="chart-bar" role="img" aria-label="' + esc(r.alt) + '">' +
        r.parts.map(function (p) { return p[1] ? '<i class="' + p[0] + '" style="width:' + (100 * p[1] / max).toFixed(2) + '%" title="' + esc(p[2] || "") + '"></i>' : ""; }).join("") + "</span><span>" + esc(r.val) + "</span></div>";
    }).join("");
  }
  bars("workChart", AGENTS.map(function (a) { return { name: a.name, val: String(a.runs), alt: a.own + " on its own, " + a.asked + " asked a person, " + a.stopped + " stopped",
    parts: [["i-ok", a.own, a.own + " on its own"], ["i-ask", a.asked, a.asked + " asked a person"], ["i-flag", a.stopped, a.stopped + " stopped"]] }; }), 660);
  bars("hoursChart", AGENTS.map(function (a) { return { name: a.name, val: a.hours.toFixed(1) + " h", alt: a.hours + " hours", parts: [["i-cob", a.hours]] }; }), 30);
  bars("stockChart", [["Valve bodies, DN80", 14, "i-ask"], ["Ball bodies, DN50", 62, "i-grey"], ["Seal kits", 84, "i-grey"]].map(function (r) { return { name: r[0], val: String(r[1]), alt: r[1] + " in stock", parts: [[r[2], r[1]]] }; }), 90);

  renderAgents();
  renderApprovals();
  renderAudit();
  renderOrders();
  renderOpsLog();
  setView("internal");
  switchTab(tabFromHash(), true);
})();
