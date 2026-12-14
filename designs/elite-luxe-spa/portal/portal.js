/* Elite Luxe provider portal PREVIEW. Sample data only, kept in this browser (localStorage).
   Not secure and not for real patient information. The live version needs a server (see login screen note).
   All data access goes through the Store object so it can later be swapped for a secure API. */
(function () {
  "use strict";
  var KEY = "elp-preview-v1", SESSION = "elp-preview-session";
  var IDLE_MS = 15 * 60 * 1000;
  // Demo accounts (preview only): the sign-in buttons fill these in.
  var USERS = {
    provider: { pw: "preview-provider", name: "Provider (demo)", role: "provider" },
    frontdesk: { pw: "preview-frontdesk", name: "Front desk (demo)", role: "staff" }
  };
  // Treatments / medications named on the Elite Luxe services page (editable in Settings by a provider).
  var DEFAULT_MEDS = ["Botox", "Xeomin", "Lip filler (HA)", "Liquid BBL filler (HA)", "Radiesse (Liquid BBL)"];

  var $ = function (s, r) { return (r || document).querySelector(s); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function uid() { return "x" + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4); }
  function today() { return new Date().toISOString().slice(0, 10); }
  function fmt(d) { if (!d) return "—"; var x = /^\d{4}-\d\d-\d\d$/.test(d) ? ELB.parseYmd(d) : new Date(d); return isNaN(x) ? d : x.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }); }
  function fmtT(d) { var x = new Date(d); return x.toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }); }

  /* ---------- Store ---------- */
  var Store = {
    load: function () {
      try { var j = JSON.parse(localStorage.getItem(KEY)); if (j && j.patients) return j; } catch (e) {}
      var s = seed(); this.save(s); return s;
    },
    save: function (s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} },
    reset: function () { localStorage.removeItem(KEY); }
  };
  function seed() {
    var d = new Date(); function ago(n) { var x = new Date(d); x.setDate(x.getDate() - n); return x.toISOString(); }
    var p1 = { id: uid(), name: "Sample Patient A (fictional)", phone: "555-0101", email: "sample.a@example.com", status: "Active", gfe: "complete", gfeDate: ago(20).slice(0, 10), notes: "Sample record for the preview.", created: ago(25) };
    var p2 = { id: uid(), name: "Sample Patient B (fictional)", phone: "555-0102", email: "sample.b@example.com", status: "Active", gfe: "pending", gfeDate: "", notes: "Waiting on Good Faith Exam.", created: ago(6) };
    var p3 = { id: uid(), name: "Sample Patient C (fictional)", phone: "555-0103", email: "sample.c@example.com", status: "Lead", gfe: "none", gfeDate: "", notes: "Asked about body contouring.", created: ago(2) };
    var ap = [
      { id: uid(), patientId: p1.id, med: "Botox", detail: "Forehead and glabella", requestedBy: "Front desk (demo)", requestedAt: ago(19), status: "approved", decidedBy: "Provider (demo)", decidedAt: ago(18), expires: ago(-180).slice(0, 10), note: "Approved after GFE." },
      { id: uid(), patientId: p2.id, med: "Lip filler (HA)", detail: "1 mL", requestedBy: "Front desk (demo)", requestedAt: ago(1), status: "pending", decidedBy: "", decidedAt: "", expires: "", note: "" },
      { id: uid(), patientId: p3.id, med: "Liquid BBL filler (HA)", detail: "Consult first", requestedBy: "Front desk (demo)", requestedAt: ago(0), status: "pending", decidedBy: "", decidedAt: "", expires: "", note: "" }
    ];
    var lg = [
      { t: ago(19), who: "Front desk (demo)", msg: "Requested Botox for Sample Patient A (fictional)" },
      { t: ago(18), who: "Provider (demo)", msg: "Approved Botox for Sample Patient A (fictional)" },
      { t: ago(1), who: "Front desk (demo)", msg: "Requested Lip filler (HA) for Sample Patient B (fictional)" }
    ];
    return { patients: [p1, p2, p3], approvals: ap, log: lg, meds: DEFAULT_MEDS.slice() };
  }

  var S = null, me = null, view = "overview", idleT = null, filter = "pending", q = "";

  function addLog(msg) { S.log.unshift({ t: new Date().toISOString(), who: me.name, msg: msg }); S.log = S.log.slice(0, 300); Store.save(S); }
  function pname(id) { var p = S.patients.filter(function (x) { return x.id === id; })[0]; return p ? p.name : "(removed patient)"; }
  function toast(m) { var t = $("#toast"); t.textContent = m; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(function () { t.hidden = true; }, 2600); }
  function badge(st) { return '<span class="badge b-' + esc(st) + '">' + esc(st) + "</span>"; }
  function can() { return me && me.role === "provider"; }

  /* ---------- Auth (preview only) ---------- */
  function signIn(u, p) {
    var a = USERS[(u || "").trim().toLowerCase()];
    if (!a || a.pw !== p) return false;
    me = { user: u.trim().toLowerCase(), name: a.name, role: a.role };
    sessionStorage.setItem(SESSION, JSON.stringify(me));
    return true;
  }
  function start() {
    S = Store.load();
    syncBookings();
    $("#login").hidden = true; $("#app").hidden = false;
    $("#whoTxt").textContent = me.name + (can() ? " · can approve" : " · view / request");
    resetIdle(); go(view);
  }
  function signOut(msg) {
    sessionStorage.removeItem(SESSION); me = null;
    $("#app").hidden = true; $("#login").hidden = false; $("#p").value = "";
    if (msg) { var e = $("#loginErr"); e.textContent = msg; e.hidden = false; }
  }
  function resetIdle() { clearTimeout(idleT); idleT = setTimeout(function () { signOut("You were signed out after 15 minutes of inactivity."); }, IDLE_MS); }
  ["click", "keydown", "touchstart"].forEach(function (ev) { document.addEventListener(ev, function () { if (me) resetIdle(); }, { passive: true }); });

  $("#loginForm").addEventListener("submit", function (e) {
    e.preventDefault(); var er = $("#loginErr"); er.hidden = true;
    if (signIn($("#u").value, $("#p").value)) start(); else { er.textContent = "Wrong username or password."; er.hidden = false; }
  });
  $("#demoProvider").addEventListener("click", function () { $("#u").value = "provider"; $("#p").value = USERS.provider.pw; signIn("provider", USERS.provider.pw); start(); });
  $("#demoStaff").addEventListener("click", function () { $("#u").value = "frontdesk"; $("#p").value = USERS.frontdesk.pw; signIn("frontdesk", USERS.frontdesk.pw); start(); });
  $("#signOut").addEventListener("click", function () { signOut(); });
  $("#tabs").addEventListener("click", function (e) { var b = e.target.closest("button[data-v]"); if (b) go(b.getAttribute("data-v")); });

  /* ---------- Views ---------- */
  function go(v) {
    view = v;
    syncBookings();
    [].forEach.call(document.querySelectorAll("#tabs button"), function (b) { b.setAttribute("aria-selected", b.getAttribute("data-v") === v ? "true" : "false"); });
    var pend = S.approvals.filter(function (a) { return a.status === "pending"; }).length;
    $("#pendCount").textContent = pend;
    var el = $("#view");
    el.innerHTML = ({ overview: vOverview, calendar: vCalendar, approvals: vApprovals, patients: vPatients, activity: vActivity, settings: vSettings })[v]();
    wire(el);
  }

  function vOverview() {
    var pend = S.approvals.filter(function (a) { return a.status === "pending"; });
    var ok = S.approvals.filter(function (a) { return a.status === "approved"; }).length;
    var h = "<h1>Welcome, " + esc(me.name) + "</h1><p class='muted'>Review requests and keep patient approvals in one place.</p>";
    h += '<div class="stats"><div class="stat"><b>' + pend.length + "</b><span>Waiting for approval</span></div>" +
      '<div class="stat"><b>' + ok + "</b><span>Approved</span></div>" +
      '<div class="stat"><b>' + S.patients.length + "</b><span>Patients &amp; leads</span></div>" +
      '<div class="stat"><b>' + S.patients.filter(function (p) { return p.gfe === "pending"; }).length + "</b><span>GFE pending</span></div>" + '<div class="stat"><b>' + upcoming().length + "</b><span>Upcoming appointments</span></div></div>";
    h += upcomingHtml();
    h += '<div class="two"><div><h2>Needs a decision</h2>';
    h += pend.length ? '<ul class="log">' + pend.slice(0, 6).map(function (a) { return "<li><b>" + esc(a.med) + "</b> for " + esc(pname(a.patientId)) + '<time>Requested ' + fmtT(a.requestedAt) + "</time></li>"; }).join("") + "</ul><p><button class='btn sm' data-go='approvals'>Open approvals</button></p>" : "<p class='empty'>Nothing waiting. 🎉</p>";
    h += "</div><div><h2>Recent activity</h2><ul class='log'>" + S.log.slice(0, 6).map(function (l) { return "<li>" + esc(l.msg) + "<time>" + esc(l.who) + " · " + fmtT(l.t) + "</time></li>"; }).join("") + "</ul></div></div>";
    return h;
  }

  function approvalRows(list) {
    if (!list.length) return "<p class='empty'>No approvals in this view.</p>";
    var h = '<div class="tbl-wrap"><table class="stack"><thead><tr><th>Patient</th><th>Treatment / medication</th><th>Status</th><th>Requested</th><th>Decision</th><th></th></tr></thead><tbody>';
    list.forEach(function (a) {
      var exp = a.status === "approved" && a.expires && a.expires < today();
      var st = exp ? "expired" : a.status;
      h += "<tr><td data-l='Patient'><a href='#' data-pat='" + a.patientId + "'>" + esc(pname(a.patientId)) + "</a></td>" +
        "<td data-l='Medication'><b>" + esc(a.med) + "</b><div class='sm-text'>" + esc(a.detail) + "</div></td>" +
        "<td data-l='Status'>" + badge(st) + (a.expires && a.status === "approved" ? "<div class='sm-text'>until " + fmt(a.expires) + "</div>" : "") + "</td>" +
        "<td data-l='Requested'>" + fmt(a.requestedAt) + "<div class='sm-text'>" + esc(a.requestedBy) + "</div></td>" +
        "<td data-l='Decision'>" + (a.decidedBy ? esc(a.decidedBy) + "<div class='sm-text'>" + fmt(a.decidedAt) + (a.note ? " · " + esc(a.note) : "") + "</div>" : "—") + "</td><td>";
      if (a.status === "pending") h += can() ? "<button class='btn sm' data-dec='approve' data-id='" + a.id + "'>Review</button>" : "<span class='sm-text'>Provider only</span>";
      else if (can() && a.status === "approved") h += "<button class='btn ghost sm' data-dec='revoke' data-id='" + a.id + "'>Revoke</button>";
      h += "</td></tr>";
    });
    return h + "</tbody></table></div>";
  }

  function vApprovals() {
    var chips = ["pending", "approved", "denied", "all"];
    var list = S.approvals.filter(function (a) { return filter === "all" || a.status === filter; })
      .sort(function (a, b) { return b.requestedAt.localeCompare(a.requestedAt); });
    return "<h1>Medication approvals</h1><p class='muted'>Each approval is tied to a named patient and a specific treatment. Only a provider can approve or deny.</p>" +
      "<div class='row'><div class='chips'>" + chips.map(function (c) { return "<button type='button' data-f='" + c + "' aria-pressed='" + (filter === c) + "'>" + c[0].toUpperCase() + c.slice(1) + "</button> "; }).join("") + "</div>" +
      "<span class='grow'></span><button class='btn sm' data-new='approval'>+ Request approval</button></div>" + approvalRows(list);
  }

  function vPatients() {
    var list = S.patients.filter(function (p) { return !q || (p.name + " " + p.phone + " " + p.email).toLowerCase().indexOf(q.toLowerCase()) > -1; });
    var h = "<h1>Patients &amp; leads</h1><div class='row'><input class='grow' id='q' type='search' placeholder='Search name, phone or email' value='" + esc(q) + "' aria-label='Search patients'><button class='btn sm' data-new='patient'>+ Add patient</button><button class='btn ghost sm' id='csv'>Export CSV</button></div>";
    if (!list.length) return h + "<p class='empty'>No patients match.</p>";
    h += '<div class="tbl-wrap"><table class="stack"><thead><tr><th>Name</th><th>Contact</th><th>Status</th><th>GFE</th><th>Approved treatments</th><th></th></tr></thead><tbody>';
    list.forEach(function (p) {
      var ok = S.approvals.filter(function (a) { return a.patientId === p.id && a.status === "approved" && !(a.expires && a.expires < today()); }).map(function (a) { return esc(a.med); });
      h += "<tr><td data-l='Name'><b>" + esc(p.name) + "</b></td><td data-l='Contact'>" + esc(p.phone) + "<div class='sm-text'>" + esc(p.email) + "</div></td><td data-l='Status'>" + esc(p.status) + "</td><td data-l='GFE'>" + badge(p.gfe) + "</td><td data-l='Approved'>" + (ok.length ? ok.join(", ") : "<span class='sm-text'>None</span>") + "</td><td><button class='btn ghost sm' data-open='" + p.id + "'>Open</button></td></tr>";
    });
    return h + "</tbody></table></div>";
  }

  function vActivity() {
    return "<h1>Activity log</h1><p class='muted'>Who did what, and when.</p><ul class='log card'>" + S.log.map(function (l) { return "<li>" + esc(l.msg) + "<time>" + esc(l.who) + " · " + fmtT(l.t) + "</time></li>"; }).join("") + "</ul>";
  }

  function vSettings() {
    var h = "<h1>Settings</h1><div class='two'><div class='card'><h2>Medication list</h2><p class='sm-text'>The treatments staff can request approvals for." + (can() ? "" : " Only a provider can edit this list.") + "</p><ul class='log'>";
    S.meds.forEach(function (m, i) { h += "<li>" + esc(m) + (can() ? " <button class='btn ghost sm' data-delmed='" + i + "'>Remove</button>" : "") + "</li>"; });
    h += "</ul>" + (can() ? "<form id='medForm' class='row'><input class='grow' id='newMed' placeholder='Add a medication or treatment' required><button class='btn sm' type='submit'>Add</button></form>" : "") + "</div>";
    var Bs = ELB.load();
    h += "<div class='card'><h2>Online booking</h2><p class='sm-text'>How many appointments can share the same time. Keep at 1 so two people can never book the same day and time." + (can() ? "" : " Only a provider can change this.") + "</p><form id='capForm' class='row'><select id='cap' " + (can() ? "" : "disabled") + ">" + [1, 2, 3].map(function (n) { return "<option" + (Bs.cap === n ? " selected" : "") + ">" + n + "</option>"; }).join("") + "</select><button class='btn sm' type='submit'" + (can() ? "" : " disabled") + ">Save</button></form><p class='sm-text'>Hours (from the current site): Mon–Fri 10–7, Sat 9:30–5, Sun 11:30–4.</p><button class='btn ghost sm' id='resetBk'>Reset sample bookings</button></div>";
    h += "<div class='card'><h2>Preview data</h2><p class='sm-text'>This preview keeps its sample data in this browser only.</p><button class='btn ghost sm' id='resetData'>Reset sample data</button></div></div>";
    return h;
  }

  /* ---------- Dialogs ---------- */
  function dlg(html, onSubmit) {
    var d = $("#dlg"), f = $("#dlgForm"); f.innerHTML = html;
    f.onsubmit = function (e) { e.preventDefault(); var btn = e.submitter; if (btn && btn.value === "cancel") { d.close(); return; } if (onSubmit(new FormData(f), btn && btn.value) !== false) d.close(); };
    f.querySelector("[data-close]") && f.querySelector("[data-close]").addEventListener("click", function () { d.close(); });
    d.showModal();
  }
  function patientOptions(sel) { return S.patients.map(function (p) { return "<option value='" + p.id + "'" + (p.id === sel ? " selected" : "") + ">" + esc(p.name) + "</option>"; }).join(""); }
  function medOptions() { return S.meds.map(function (m) { return "<option>" + esc(m) + "</option>"; }).join(""); }

  function newApproval(pid) {
    if (!S.patients.length) { toast("Add a patient first."); return; }
    dlg("<h3>Request approval</h3><label>Patient<select name='pid' required>" + patientOptions(pid) + "</select></label><label>Treatment / medication<select name='med'>" + medOptions() + "</select></label><label>Details (area, amount)<input name='detail'></label><div class='dlg-actions'><button class='btn ghost sm' type='button' data-close>Cancel</button><button class='btn sm' value='ok'>Send request</button></div>", function (fd) {
      var a = { id: uid(), patientId: fd.get("pid"), med: fd.get("med"), detail: (fd.get("detail") || "").trim(), requestedBy: me.name, requestedAt: new Date().toISOString(), status: "pending", decidedBy: "", decidedAt: "", expires: "", note: "" };
      S.approvals.push(a); addLog("Requested " + a.med + " for " + pname(a.patientId)); toast("Request sent to the provider."); go(view);
    });
  }
  function newPatient() {
    dlg("<h3>Add patient</h3><label>Name<input name='name' required></label><label>Phone<input name='phone'></label><label>Email<input name='email' type='email'></label><label>Status<select name='status'><option>Lead</option><option>Active</option></select></label><label>Notes<textarea name='notes' rows='3'></textarea></label><p class='sm-text'>Preview only: use fictional names.</p><div class='dlg-actions'><button class='btn ghost sm' type='button' data-close>Cancel</button><button class='btn sm' value='ok'>Save</button></div>", function (fd) {
      var p = { id: uid(), name: fd.get("name").trim(), phone: fd.get("phone") || "", email: fd.get("email") || "", status: fd.get("status"), gfe: "none", gfeDate: "", notes: fd.get("notes") || "", created: new Date().toISOString() };
      S.patients.unshift(p); addLog("Added patient " + p.name); toast("Patient added."); go("patients");
    });
  }
  function decide(id, mode) {
    var a = S.approvals.filter(function (x) { return x.id === id; })[0]; if (!a) return;
    if (mode === "revoke") {
      dlg("<h3>Revoke approval</h3><p>Revoke <b>" + esc(a.med) + "</b> for " + esc(pname(a.patientId)) + "?</p><label>Reason<input name='note' required></label><div class='dlg-actions'><button class='btn ghost sm' type='button' data-close>Cancel</button><button class='btn sm' value='ok'>Revoke</button></div>", function (fd) {
        a.status = "denied"; a.decidedBy = me.name; a.decidedAt = new Date().toISOString(); a.note = "Revoked: " + fd.get("note"); addLog("Revoked " + a.med + " for " + pname(a.patientId)); go(view);
      }); return;
    }
    var exp = new Date(); exp.setMonth(exp.getMonth() + 6);
    dlg("<h3>Review request</h3><p><b>" + esc(a.med) + "</b> for " + esc(pname(a.patientId)) + "<br><span class='sm-text'>" + esc(a.detail) + " · requested by " + esc(a.requestedBy) + "</span></p><label>Approval valid until<input type='date' name='exp' value='" + exp.toISOString().slice(0, 10) + "'></label><label>Note (optional)<input name='note'></label><div class='dlg-actions'><button class='btn ghost sm' type='button' data-close>Cancel</button><button class='btn ghost sm' value='deny'>Deny</button><button class='btn sm' value='approve'>Approve</button></div>", function (fd, val) {
      if (val !== "approve" && val !== "deny") return false;
      a.status = val === "approve" ? "approved" : "denied"; a.decidedBy = me.name; a.decidedAt = new Date().toISOString(); a.expires = val === "approve" ? fd.get("exp") : ""; a.note = (fd.get("note") || "").trim();
      addLog((val === "approve" ? "Approved " : "Denied ") + a.med + " for " + pname(a.patientId)); toast(val === "approve" ? "Approved." : "Denied."); go(view);
    });
  }
  function openPatient(id) {
    var p = S.patients.filter(function (x) { return x.id === id; })[0]; if (!p) return;
    var aps = S.approvals.filter(function (a) { return a.patientId === id; }).sort(function (a, b) { return b.requestedAt.localeCompare(a.requestedAt); });
    var h = "<h3>" + esc(p.name) + "</h3><p class='sm-text'>" + esc(p.phone) + " · " + esc(p.email) + " · " + esc(p.status) + "</p><label>Notes<textarea name='notes' rows='3'>" + esc(p.notes) + "</textarea></label><label>Good Faith Exam (GFE)<select name='gfe'>" + ["none", "pending", "complete"].map(function (g) { return "<option value='" + g + "'" + (p.gfe === g ? " selected" : "") + ">" + g + "</option>"; }).join("") + "</select></label><h4>Treatment approvals</h4>";
    h += aps.length ? "<ul class='log'>" + aps.map(function (a) { var ex = a.status === "approved" && a.expires && a.expires < today(); return "<li><b>" + esc(a.med) + "</b> " + badge(ex ? "expired" : a.status) + "<time>" + esc(a.detail) + " · " + fmt(a.requestedAt) + (a.decidedBy ? " · " + esc(a.decidedBy) : "") + "</time></li>"; }).join("") + "</ul>" : "<p class='sm-text'>None yet.</p>";
    h += "<div class='dlg-actions'><button class='btn ghost sm' type='button' data-close>Close</button><button class='btn ghost sm' type='button' id='reqFor'>Request approval</button><button class='btn sm' value='ok'>Save</button></div>";
    dlg(h, function (fd) { p.notes = fd.get("notes"); p.gfe = fd.get("gfe"); if (p.gfe === "complete" && !p.gfeDate) p.gfeDate = today(); addLog("Updated " + p.name); toast("Saved."); go(view); });
    var r = $("#reqFor"); if (r) r.addEventListener("click", function () { $("#dlg").close(); newApproval(id); });
  }

  /* ---------- Bookings & calendar ---------- */
  var wkStart = null;
  function medFor(name) { return /botox/i.test(name) ? "Botox" : /lip filler \(1/i.test(name) ? "Lip filler (HA)" : /liquid bbl/i.test(name) ? "Liquid BBL filler (HA)" : ""; }
  // Online bookings become CRM leads, and treatments that need provider approval are queued automatically.
  function syncBookings() {
    var B = ELB.load(), bc = false, sc = false;
    B.appts.forEach(function (a) {
      if (a.patientId || a.sample) return;
      var p = S.patients.filter(function (x) { return (a.email && x.email && x.email.toLowerCase() === a.email.toLowerCase()) || (a.phone && x.phone === a.phone); })[0];
      if (!p) { p = { id: uid(), name: a.name, phone: a.phone, email: a.email, status: "Lead", gfe: "none", gfeDate: "", notes: "Booked online: " + a.svcNames.join(", "), created: a.created }; S.patients.unshift(p); }
      a.patientId = p.id; bc = true; sc = true;
      S.log.unshift({ t: a.created, who: "Online booking", msg: "New booking: " + a.name + " · " + a.svcNames.join(", ") + " · " + fmt(a.date) + " " + ELB.label(ELB.mm(a.time)) });
      a.svcNames.forEach(function (n) { var med = medFor(n); if (med && !S.approvals.some(function (x) { return x.patientId === p.id && x.med === med && x.status === "pending"; })) S.approvals.push({ id: uid(), patientId: p.id, med: med, detail: n + " (booked online)", requestedBy: "Online booking", requestedAt: a.created, status: "pending", decidedBy: "", decidedAt: "", expires: "", note: "" }); });
    });
    if (bc) ELB.save(B); if (sc) Store.save(S);
  }
  function upcoming() {
    var now = new Date(), B = ELB.load();
    return B.appts.filter(function (a) { return a.status === "booked" && new Date(a.date + "T" + a.time) >= new Date(now.getTime() - 3600000); }).sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); });
  }
  function upcomingHtml() {
    var u = upcoming().slice(0, 6), h = "<h2>Upcoming appointments</h2>";
    if (!u.length) return h + "<p class='empty'>No upcoming appointments.</p>";
    h += '<ul class="log">' + u.map(function (a) { return "<li><b>" + esc(a.name) + "</b> · " + esc(a.svcNames.join(", ")) + "<time>" + fmt(a.date) + " · " + ELB.label(ELB.mm(a.time)) + (a.deposit ? " · $" + a.deposit + " deposit" : "") + (a.source === "online" ? " · booked online" : "") + "</time></li>"; }).join("") + "</ul><p><button class='btn sm' data-go='calendar'>Open calendar</button></p>";
    return h;
  }
  var ROW0 = 570, ROWS = 19; // 9:30 AM, 30-minute rows to 7 PM
  function vCalendar() {
    var B = ELB.load();
    if (!wkStart) { var t = new Date(); t.setHours(0, 0, 0, 0); t.setDate(t.getDate() - t.getDay()); wkStart = t; }
    var days = [], i;
    for (i = 0; i < 7; i++) { var d = new Date(wkStart); d.setDate(d.getDate() + i); days.push(d); }
    var tz = ELB.ymd(new Date());
    var title = days[0].toLocaleDateString(undefined, { month: "short", day: "numeric" }) + " – " + days[6].toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
    var h = "<h1>Calendar</h1><p class='muted'>Booked and blocked times. Clients can only book open times, so two people can't book the same day and time. Click an open cell to add an appointment or block time off.</p>";
    h += "<div class='row'><button class='btn ghost sm' data-wk='-1'>‹ Prev</button><button class='btn ghost sm' data-wk='0'>This week</button><button class='btn ghost sm' data-wk='1'>Next ›</button><b class='grow wk-t'>" + title + "</b><span class='legend'><i class='lg ap'></i>Booked <i class='lg bl'></i>Blocked <i class='lg cl'></i>Closed</span></div>";
    h += "<div class='cal-wrap'><div class='cal' style='grid-template-columns:54px repeat(7,minmax(96px,1fr));grid-template-rows:auto repeat(" + ROWS + ",30px)'>";
    h += "<div class='ch corner' style='grid-column:1;grid-row:1'></div>";
    days.forEach(function (d, c) { h += "<div class='ch" + (ELB.ymd(d) === tz ? " today" : "") + "' style='grid-column:" + (c + 2) + ";grid-row:1'>" + d.toLocaleDateString(undefined, { weekday: "short" }) + "<b>" + d.getDate() + "</b></div>"; });
    for (var r = 0; r < ROWS; r++) {
      var m = ROW0 + r * 30;
      h += "<div class='ct' style='grid-column:1;grid-row:" + (r + 2) + "'>" + (m % 60 === 0 ? ELB.label(m) : "") + "</div>";
      days.forEach(function (d, c) {
        var ds = ELB.ymd(d), hr = ELB.HOURS[d.getDay()], open = hr && m >= hr[0] && m < hr[1];
        h += open ? "<button class='cc' data-slot='" + ds + "|" + m + "' style='grid-column:" + (c + 2) + ";grid-row:" + (r + 2) + "' aria-label='Open " + ds + " " + ELB.label(m) + "'></button>" : "<div class='cc closed' style='grid-column:" + (c + 2) + ";grid-row:" + (r + 2) + "'></div>";
      });
    }
    days.forEach(function (d, c) {
      var ds = ELB.ymd(d);
      B.appts.forEach(function (a) {
        if (a.date !== ds || a.status === "cancelled") return;
        var s0 = ELB.mm(a.time), row = Math.max(0, Math.floor((s0 - ROW0) / 30)) + 2, span = Math.max(2, Math.ceil(a.dur / 30));
        h += "<button class='ap st-" + esc(a.status) + (a.sample ? " sample" : "") + "' data-appt='" + a.id + "' style='grid-column:" + (c + 2) + ";grid-row:" + row + " / span " + span + "'><b>" + ELB.label(s0) + "</b> " + esc(a.name.replace(" (fictional)", "")) + "<span>" + esc(a.svcNames.join(", ")) + "</span></button>";
      });
      B.blocks.forEach(function (b) {
        if (b.date !== ds) return;
        var s0 = ELB.mm(b.start), row = Math.max(0, Math.floor((s0 - ROW0) / 30)) + 2, span = Math.max(1, Math.ceil((ELB.mm(b.end) - s0) / 30));
        h += "<button class='ap blk' data-appt='blk:" + b.id + "' style='grid-column:" + (c + 2) + ";grid-row:" + row + " / span " + span + "'><b>Blocked</b><span>" + esc(b.note || "Time off") + "</span></button>";
      });
    });
    h += "</div></div>";
    h += "<h2>Waitlist</h2>" + (B.waitlist.length ? "<ul class='log'>" + B.waitlist.map(function (w) { return "<li><b>" + esc(w.name) + "</b> · " + esc(w.phone) + (w.email ? " · " + esc(w.email) : "") + "<time>" + esc((w.svc || []).join(", ")) + (w.when ? " · " + esc(w.when) : "") + " · <button class='btn ghost sm' data-dwl='" + w.id + "'>Remove</button></time></li>"; }).join("") + "</ul>" : "<p class='empty'>Nobody on the waitlist.</p>");
    return h;
  }
  function calNav(k) { if (k === "0") wkStart = null; else { var d = new Date(wkStart); d.setDate(d.getDate() + 7 * +k); wkStart = d; } go("calendar"); }

  function slotDialog(v) {
    var p = v.split("|"), ds = p[0], m = +p[1], B = ELB.load();
    var opts = ELB.SERVICES.map(function (s) { return "<option value='" + s.id + "'>" + esc(s.name) + " (" + s.dur + " min)</option>"; }).join("");
    var endOpts = ""; for (var e = m + 30; e <= 1140; e += 30) endOpts += "<option value='" + e + "'>" + ELB.label(e) + "</option>";
    dlg("<h3>" + fmt(ds) + " · " + ELB.label(m) + "</h3><label>What would you like to add?<select name='kind'><option value='appt'>Appointment</option><option value='block'>Block time off</option></select></label>" +
      "<label>Client name<input name='name'></label><label>Phone<input name='phone' type='tel'></label><label>Service<select name='svc'>" + opts + "</select></label>" +
      "<label>Block until<select name='end'>" + endOpts + "</select></label><label>Note<input name='note' placeholder='e.g. Lunch, training'></label>" +
      "<p class='sm-text'>For an appointment, fill in name, phone and service. For time off, pick \"Block time off\" and an end time.</p><div class='dlg-actions'><button class='btn ghost sm' type='button' data-close>Cancel</button><button class='btn sm' value='ok'>Save</button></div>", function (fd) {
      var Bn = ELB.load();
      if (fd.get("kind") === "block") {
        var end = +fd.get("end"); if (end <= m) { toast("Pick a later end time."); return false; }
        Bn.blocks.push({ id: ELB.uid(), date: ds, start: ELB.hhmm(m), end: ELB.hhmm(end), note: (fd.get("note") || "").trim() }); ELB.save(Bn); addLog("Blocked " + fmt(ds) + " " + ELB.label(m) + "–" + ELB.label(end)); toast("Time blocked."); go("calendar"); return;
      }
      var nm = (fd.get("name") || "").trim(); if (!nm) { toast("Add the client's name."); return false; }
      var sv = ELB.byId(fd.get("svc"));
      var res = ELB.addAppt({ svcIds: [sv.id], svcNames: [sv.name], date: ds, time: ELB.hhmm(m), dur: sv.dur, name: nm, phone: (fd.get("phone") || "").trim(), email: "", visit: "studio", address: "", promo: "", sms: false, deposit: sv.deposit || 0, source: "staff" });
      if (!res.ok) { toast("That time is not open (" + sv.dur + " min needed)."); return false; }
      addLog("Added appointment: " + nm + " · " + sv.name + " · " + fmt(ds) + " " + ELB.label(m)); toast("Appointment added."); go("calendar");
    });
  }
  function apptDialog(id) {
    var B = ELB.load();
    if (id.indexOf("blk:") === 0) {
      var bid = id.slice(4), b = B.blocks.filter(function (x) { return x.id === bid; })[0]; if (!b) return;
      dlg("<h3>Blocked time</h3><p>" + fmt(b.date) + " · " + ELB.label(ELB.mm(b.start)) + " – " + ELB.label(ELB.mm(b.end)) + "<br><span class='sm-text'>" + esc(b.note || "Time off") + "</span></p><div class='dlg-actions'><button class='btn ghost sm' type='button' data-close>Close</button><button class='btn sm' value='rm'>Remove block</button></div>", function (fd, val) {
        if (val !== "rm") return false; var Bn = ELB.load(); Bn.blocks = Bn.blocks.filter(function (x) { return x.id !== bid; }); ELB.save(Bn); addLog("Removed a time block on " + fmt(b.date)); toast("Block removed."); go("calendar");
      }); return;
    }
    var a = B.appts.filter(function (x) { return x.id === id; })[0]; if (!a) return;
    dlg("<h3>" + esc(a.name) + "</h3><p><b>" + esc(a.svcNames.join(", ")) + "</b><br>" + fmt(a.date) + " · " + ELB.label(ELB.mm(a.time)) + " – " + ELB.label(ELB.mm(a.time) + a.dur) + "</p>" +
      "<p class='sm-text'>" + esc(a.phone) + (a.email ? " · " + esc(a.email) : "") + "<br>" + (a.visit === "house" ? "House call: " + esc(a.address) : "In studio") + (a.deposit ? "<br>Deposit: $" + a.deposit : "") + (a.promo ? "<br>Promo: " + esc(a.promo) : "") + (a.source === "online" ? "<br>Booked online " + fmtT(a.created) : "") + "</p><p>Status: " + badge(a.status === "booked" ? "pending" : a.status === "completed" ? "complete" : "denied") + " " + esc(a.status) + "</p>" +
      "<div class='dlg-actions'><button class='btn ghost sm' type='button' data-close>Close</button>" + (a.patientId ? "<button class='btn ghost sm' value='client'>Open client</button>" : "") + "<button class='btn ghost sm' value='noshow'>No-show</button><button class='btn ghost sm' value='cancelappt'>Cancel appointment</button><button class='btn sm' value='done'>Mark completed</button></div>", function (fd, val) {
      var Bn = ELB.load(), x = Bn.appts.filter(function (y) { return y.id === id; })[0]; if (!x) return;
      if (val === "client") { setTimeout(function () { openPatient(a.patientId); }, 50); return; }
      if (val === "cancelappt") { x.status = "cancelled"; addLog("Cancelled " + x.name + "'s appointment (" + fmt(x.date) + " " + ELB.label(ELB.mm(x.time)) + "); the time is open again"); toast("Cancelled. That time is open again."); }
      else if (val === "noshow") { x.status = "noshow"; addLog("Marked " + x.name + " as a no-show"); toast("Marked no-show."); }
      else if (val === "done") { x.status = "completed"; addLog("Completed: " + x.name + " · " + x.svcNames.join(", ")); toast("Marked completed."); }
      else return false;
      ELB.save(Bn); go("calendar");
    });
  }

  /* ---------- Wiring ---------- */
  function wire(el) {
    el.addEventListener("click", function (e) {
      var t = e.target.closest("[data-go],[data-f],[data-new],[data-dec],[data-open],[data-pat],[data-delmed],[data-wk],[data-slot],[data-appt],[data-dwl]"); if (!t) return;
      if (t.dataset.go) go(t.dataset.go);
      else if (t.dataset.f) { filter = t.dataset.f; go("approvals"); }
      else if (t.dataset.new === "approval") newApproval();
      else if (t.dataset.new === "patient") newPatient();
      else if (t.dataset.dec) decide(t.dataset.id, t.dataset.dec);
      else if (t.dataset.open) openPatient(t.dataset.open);
      else if (t.dataset.pat) { e.preventDefault(); openPatient(t.dataset.pat); }
      else if (t.dataset.wk) { calNav(t.dataset.wk); }
      else if (t.dataset.slot) { slotDialog(t.dataset.slot); }
      else if (t.dataset.appt) { apptDialog(t.dataset.appt); }
      else if (t.dataset.dwl) { var Bw = ELB.load(); Bw.waitlist = Bw.waitlist.filter(function (w) { return w.id !== t.dataset.dwl; }); ELB.save(Bw); go("calendar"); }
      else if (t.dataset.delmed !== undefined && can()) { var m = S.meds.splice(+t.dataset.delmed, 1)[0]; addLog("Removed " + m + " from the medication list"); go("settings"); }
    });
    var qi = $("#q"); if (qi) qi.addEventListener("input", function () { q = qi.value; var pos = q.length; var el2 = $("#view"); el2.innerHTML = vPatients(); wire(el2); var n = $("#q"); n.focus(); n.setSelectionRange(pos, pos); });
    var mf = $("#medForm"); if (mf) mf.addEventListener("submit", function (e) { e.preventDefault(); var v = $("#newMed").value.trim(); if (v && S.meds.indexOf(v) < 0) { S.meds.push(v); addLog("Added " + v + " to the medication list"); } go("settings"); });
    var rs = $("#resetData"); if (rs) rs.addEventListener("click", function () { Store.reset(); S = Store.load(); toast("Sample data reset."); go("overview"); });
    var cf = $("#capForm"); if (cf) cf.addEventListener("submit", function (e) { e.preventDefault(); if (!can()) return; var Bc = ELB.load(); Bc.cap = +$("#cap").value; ELB.save(Bc); addLog("Set online booking capacity to " + Bc.cap); toast("Saved."); });
    var rb = $("#resetBk"); if (rb) rb.addEventListener("click", function () { ELB.reset(); addLog("Reset sample bookings"); toast("Sample bookings reset."); go("settings"); });
    var cv = $("#csv"); if (cv) cv.addEventListener("click", function () {
      var rows = [["Name", "Phone", "Email", "Status", "GFE", "Approved treatments"]].concat(S.patients.map(function (p) { return [p.name, p.phone, p.email, p.status, p.gfe, S.approvals.filter(function (a) { return a.patientId === p.id && a.status === "approved"; }).map(function (a) { return a.med; }).join("; ")]; }));
      var csv = rows.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(","); }).join("\n");
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "patients-sample.csv"; a.click(); addLog("Exported patient list (CSV)");
    });
  }

  // Replace stacked listeners safely: wire() is called on a fresh innerHTML each time, but the container persists,
  // so keep a single delegated handler by cloning the node before wiring.
  var _wire = wire; wire = function (el) { var c = el.cloneNode(true); el.parentNode.replaceChild(c, el); _wire(c); };

  // Restore a session in this tab
  try { var ss = JSON.parse(sessionStorage.getItem(SESSION)); if (ss && USERS[ss.user]) { me = ss; start(); } } catch (e) {}
})();
