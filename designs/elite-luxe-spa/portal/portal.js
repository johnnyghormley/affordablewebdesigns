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
      try {
        var j = JSON.parse(localStorage.getItem(KEY));
        if (j && j.patients) {
          // Older saved copies (before the patient file) have no activity or documents yet.
          if (!j.acts) { j.acts = sampleActs(j.patients); }
          if (!j.docs) j.docs = [];
          return j;
        }
      } catch (e) {}
      var s = seed(); this.save(s); return s;
    },
    save: function (s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} },
    reset: function () { localStorage.removeItem(KEY); Docs.clear(); }
  };

  /* ---------- Document files (kept in this browser's IndexedDB, not localStorage, so files can be large) ---------- */
  var Docs = {
    db: function () {
      return new Promise(function (res, rej) {
        if (!window.indexedDB) { rej(new Error("no idb")); return; }
        var r = indexedDB.open("elp-preview-docs", 1);
        r.onupgradeneeded = function () { r.result.createObjectStore("blobs"); };
        r.onsuccess = function () { res(r.result); };
        r.onerror = function () { rej(r.error); };
      });
    },
    tx: function (mode, fn) {
      return this.db().then(function (db) {
        return new Promise(function (res, rej) {
          var t = db.transaction("blobs", mode), st = t.objectStore("blobs"), out = fn(st);
          t.oncomplete = function () { res(out && out.result); };
          t.onerror = function () { rej(t.error); };
        });
      });
    },
    put: function (id, blob) { return this.tx("readwrite", function (st) { return st.put(blob, id); }); },
    get: function (id) { return this.tx("readonly", function (st) { return st.get(id); }); },
    del: function (id) { return this.tx("readwrite", function (st) { return st.delete(id); }); },
    clear: function () { return this.tx("readwrite", function (st) { return st.clear(); }).catch(function () {}); }
  };
  var DOC_MAX = 15 * 1024 * 1024; // 15 MB per file in the preview
  var DOC_CATS = ["Consent form", "Intake form", "Good Faith Exam", "Photo", "ID / insurance", "Other"];
  var CALL_OUTCOMES = ["", "Spoke with patient", "Left voicemail", "No answer", "Wrong number", "Texted"];
  function fmtSize(n) { return n < 1024 ? n + " B" : n < 1048576 ? Math.round(n / 1024) + " KB" : (n / 1048576).toFixed(1) + " MB"; }
  function sampleActs(pats) {
    var d = new Date(); function ago(n) { var x = new Date(d); x.setDate(x.getDate() - n); return x.toISOString(); }
    var out = [], by = function (i) { return pats[i] ? pats[i].id : null; };
    if (by(0)) out.push({ id: uid(), pid: by(0), kind: "Note", outcome: "", note: "Good Faith Exam completed. Cleared for Botox (forehead and glabella).", who: "Provider (demo)", t: ago(18) });
    if (by(1)) out.push({ id: uid(), pid: by(1), kind: "Call", outcome: "Left voicemail", note: "Reminded her the Good Faith Exam is needed before lip filler.", who: "Front desk (demo)", t: ago(6) });
    if (by(2)) {
      out.push({ id: uid(), pid: by(2), kind: "Call", outcome: "Spoke with patient", note: "Asked about Liquid BBL pricing and downtime. Wants a consultation first.", who: "Front desk (demo)", t: ago(2) });
      out.push({ id: uid(), pid: by(2), kind: "Note", outcome: "", note: "Prefers weekday afternoons. Mentioned a wedding in the spring.", who: "Front desk (demo)", t: ago(2) });
    }
    return out;
  }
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
    var pats = [p1, p2, p3];
    var docs = [{ id: "sample-doc-c", pid: p3.id, name: "Sample consent form (fictional).txt", size: 0, type: "text/plain", cat: "Consent form", who: "Front desk (demo)", t: ago(2), sample: true }];
    var acts = sampleActs(pats);
    acts.push({ id: uid(), pid: p3.id, kind: "Document", outcome: "Consent form", note: "Sample consent form (fictional).txt", who: "Front desk (demo)", t: ago(2) });
    return { patients: pats, approvals: ap, log: lg, meds: DEFAULT_MEDS.slice(), acts: acts, docs: docs };
  }

  var S = null, me = null, view = "overview", idleT = null, filter = "pending", q = "", curPat = null, tlTab = "all";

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
    ensureSampleDocs();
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
    var tabKey = v === "patient" ? "patients" : v;
    [].forEach.call(document.querySelectorAll("#tabs button"), function (b) { b.setAttribute("aria-selected", b.getAttribute("data-v") === tabKey ? "true" : "false"); });
    var pend = S.approvals.filter(function (a) { return a.status === "pending"; }).length;
    $("#pendCount").textContent = pend;
    var el = $("#view");
    el.innerHTML = ({ overview: vOverview, calendar: vCalendar, approvals: vApprovals, patients: vPatients, patient: vPatientFile, activity: vActivity, settings: vSettings })[v]();
    wire(el);
  }
  // The sample consent form has no file yet the first time: create a small text file so Open/Download work.
  function ensureSampleDocs() {
    (S.docs || []).forEach(function (d) {
      if (!d.sample) return;
      Docs.get(d.id).then(function (b) {
        if (b) return;
        var blob = new Blob(["Sample consent form (fictional).\nThis is a preview file, not a real document.\n"], { type: "text/plain" });
        d.size = blob.size; Store.save(S);
        return Docs.put(d.id, blob);
      }).catch(function () {});
    });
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
  /* ---------- Patient file (full page, modeled on the AWD CRM lead page: no meetings, call-backs or payment links) ---------- */
  function openPatient(id) { curPat = id; tlTab = "all"; go("patient"); window.scrollTo(0, 0); }
  function patById(id) { return S.patients.filter(function (x) { return x.id === id; })[0]; }
  function addAct(pid, kind, outcome, note) { S.acts.unshift({ id: uid(), pid: pid, kind: kind, outcome: outcome || "", note: note || "", who: me.name, t: new Date().toISOString() }); Store.save(S); }
  var TL_TABS = [["all", "All"], ["Note", "Notes"], ["Call", "Calls"], ["Document", "Documents"]];
  var TL_ICON = { Note: "📝", Call: "📞", Document: "📎" };
  function prop(k, v) { return "<div class='prop'><dt>" + k + "</dt><dd>" + (v || "<span class='sm-text'>—</span>") + "</dd></div>"; }
  function vPatientFile() {
    var p = patById(curPat);
    if (!p) return "<p class='empty'>That patient was not found.</p><p><button class='btn sm' data-go='patients'>Back to patients</button></p>";
    var aps = S.approvals.filter(function (a) { return a.patientId === p.id; }).sort(function (a, b) { return b.requestedAt.localeCompare(a.requestedAt); });
    var acts = S.acts.filter(function (a) { return a.pid === p.id; });
    var docs = S.docs.filter(function (d) { return d.pid === p.id; }).sort(function (a, b) { return b.t.localeCompare(a.t); });
    var tel = (p.phone || "").replace(/[^\d+]/g, "");
    var h = "<p class='crumb'><a href='#' data-go='patients'>‹ All patients</a></p>";
    h += "<div class='pf-head'><div><h1>" + esc(p.name) + "</h1><p class='muted'>" + esc(p.status) + " · GFE " + badge(p.gfe) + "</p></div><div class='pf-quick'>" +
      (tel ? "<a class='btn sm' href='tel:" + esc(tel) + "'>📞 Call</a><a class='btn ghost sm' href='sms:" + esc(tel) + "'>💬 Text</a>" : "") +
      (p.email ? "<a class='btn ghost sm' href='mailto:" + esc(p.email) + "'>✉️ Email</a>" : "") + "</div></div>";
    h += "<div class='pf'>";

    // Left: about + edit
    h += "<aside class='pf-left'><section class='card'><h3 class='sec-h'>About this patient</h3><dl class='props'>" +
      prop("Phone", esc(p.phone)) + prop("Email", esc(p.email)) + prop("Status", esc(p.status)) +
      prop("Good Faith Exam", badge(p.gfe) + (p.gfeDate ? " <span class='sm-text'>" + fmt(p.gfeDate) + "</span>" : "")) +
      prop("Summary", esc(p.notes)) + prop("Added", p.created ? fmt(p.created) : "") + "</dl></section>";
    h += "<details class='card pf-edit'><summary><b>✏️ Edit details</b></summary><form id='pfEdit'>" +
      "<label>Name<input name='name' required value='" + esc(p.name) + "'></label>" +
      "<label>Phone<input name='phone' type='tel' value='" + esc(p.phone) + "'></label>" +
      "<label>Email<input name='email' type='email' value='" + esc(p.email) + "'></label>" +
      "<label>Status<select name='status'>" + ["Lead", "Active", "Inactive"].map(function (s) { return "<option" + (p.status === s ? " selected" : "") + ">" + s + "</option>"; }).join("") + "</select></label>" +
      "<label>Good Faith Exam (GFE)<select name='gfe'>" + ["none", "pending", "complete"].map(function (g) { return "<option value='" + g + "'" + (p.gfe === g ? " selected" : "") + ">" + g + "</option>"; }).join("") + "</select></label>" +
      "<label>Summary note<textarea name='notes' rows='3'>" + esc(p.notes) + "</textarea></label>" +
      "<button class='btn sm' type='submit'>Save changes</button></form></details></aside>";

    // Middle: log activity + timeline
    h += "<div class='pf-mid'><form class='card' id='pfLog'><h3 class='sec-h'>Log activity</h3><div class='pf-grid'>" +
      "<label>Type<select name='kind' id='pfKind'><option>Call</option><option>Note</option></select></label>" +
      "<label id='pfOutWrap'>Outcome<select name='outcome'>" + CALL_OUTCOMES.map(function (o) { return "<option value='" + esc(o) + "'>" + (esc(o) || "—") + "</option>"; }).join("") + "</select></label>" +
      "<label class='wide'>Notes<textarea name='note' rows='3' placeholder='What happened? What is next?' required></textarea></label></div>" +
      "<button class='btn sm' type='submit'>Save</button></form>";
    h += "<section class='card timeline'><div class='tl-tabs' role='tablist'>" + TL_TABS.map(function (t) {
      var n = acts.filter(function (a) { return t[0] === "all" || a.kind === t[0]; }).length;
      return "<button type='button' role='tab' data-tl='" + t[0] + "' class='" + (tlTab === t[0] ? "on" : "") + "'>" + t[1] + " <span>" + n + "</span></button>";
    }).join("") + "</div>";
    var items = acts.filter(function (a) { return tlTab === "all" || a.kind === tlTab; }).sort(function (a, b) { return b.t.localeCompare(a.t); }), month = "";
    h += items.length ? items.map(function (a) {
      var m = new Date(a.t).toLocaleDateString(undefined, { month: "long", year: "numeric" }), head = m !== month ? "<div class='tl-month'>" + (month = m) + "</div>" : "";
      return head + "<div class='tl-item'><div class='tl-ico'>" + (TL_ICON[a.kind] || "•") + "</div><div class='tl-body'><div class='tl-top'><b>" + esc(a.kind) + "</b>" +
        (a.outcome ? " <span class='pill'>" + esc(a.outcome) + "</span>" : "") + "<span class='sm-text'>" + esc(a.who) + " · " + fmtT(a.t) + "</span></div>" +
        (a.note ? "<div class='tl-note'>" + esc(a.note).replace(/\n/g, "<br>") + "</div>" : "") + "</div></div>";
    }).join("") : "<p class='sm-text pf-none'>No " + (tlTab === "all" ? "activity" : TL_TABS.filter(function (t) { return t[0] === tlTab; })[0][1].toLowerCase()) + " yet.</p>";
    h += "</section></div>";

    // Right: documents + approvals
    h += "<aside class='pf-right'><section class='card'><h3 class='sec-h'>📎 Documents</h3>" +
      "<label class='sm-text'>File type<select id='docCat'>" + DOC_CATS.map(function (c) { return "<option>" + esc(c) + "</option>"; }).join("") + "</select></label>" +
      "<div class='drop' id='drop' tabindex='0' role='button' aria-label='Add documents'><b>Drop files here</b><span>or click to choose · up to 15 MB each</span><input type='file' id='docFile' multiple hidden></div>" +
      "<p class='sm-text'>Preview only: files stay in this browser. Use fictional documents, never real patient records.</p>";
    h += docs.length ? "<ul class='docs'>" + docs.map(function (d) {
      var viewable = /^image\/|application\/pdf|text\/plain/.test(d.type);
      return "<li><div class='doc-n'><b>" + esc(d.name) + "</b><span class='sm-text'>" + esc(d.cat) + " · " + fmtSize(d.size) + " · " + esc(d.who) + " · " + fmt(d.t) + "</span></div><div class='doc-b'>" +
        (viewable ? "<button class='btn ghost sm' data-doc='open' data-id='" + d.id + "'>Open</button>" : "") +
        "<button class='btn ghost sm' data-doc='dl' data-id='" + d.id + "'>Download</button>" +
        (can() ? "<button class='btn ghost sm' data-doc='del' data-id='" + d.id + "'>Delete</button>" : "") + "</div></li>";
    }).join("") + "</ul>" : "<p class='sm-text pf-none'>No documents yet.</p>";
    h += "</section><section class='card'><h3 class='sec-h'>Treatment approvals</h3>";
    h += aps.length ? "<ul class='log'>" + aps.map(function (a) { var ex = a.status === "approved" && a.expires && a.expires < today(); return "<li><b>" + esc(a.med) + "</b> " + badge(ex ? "expired" : a.status) + "<time>" + esc(a.detail) + " · " + fmt(a.requestedAt) + (a.decidedBy ? " · " + esc(a.decidedBy) : "") + "</time></li>"; }).join("") + "</ul>" : "<p class='sm-text'>None yet.</p>";
    h += "<p><button class='btn sm' id='pfReq'>Request approval</button></p></section></aside></div>";
    return h;
  }
  function saveFiles(files) {
    var p = patById(curPat); if (!p || !files || !files.length) return;
    var cat = $("#docCat") ? $("#docCat").value : "Other", jobs = [], bad = 0;
    [].forEach.call(files, function (f) {
      if (f.size > DOC_MAX) { bad++; return; }
      var id = uid();
      jobs.push(Docs.put(id, f).then(function () {
        S.docs.unshift({ id: id, pid: p.id, name: f.name, size: f.size, type: f.type || "application/octet-stream", cat: cat, who: me.name, t: new Date().toISOString() });
        addAct(p.id, "Document", cat, f.name); addLog("Added document " + f.name + " to " + p.name);
      }));
    });
    Promise.all(jobs).then(function () { Store.save(S); toast(jobs.length ? (jobs.length === 1 ? "Document added." : jobs.length + " documents added.") + (bad ? " " + bad + " too large." : "") : "That file is over 15 MB."); go("patient"); })
      .catch(function () { toast("This browser would not store the file."); go("patient"); });
  }
  function docAction(kind, id) {
    var d = S.docs.filter(function (x) { return x.id === id; })[0]; if (!d) return;
    if (kind === "del") {
      if (!can()) return;
      dlg("<h3>Delete document</h3><p>Delete <b>" + esc(d.name) + "</b> from " + esc(pname(d.pid)) + "'s file?</p><div class='dlg-actions'><button class='btn ghost sm' type='button' data-close>Cancel</button><button class='btn sm' value='ok'>Delete</button></div>", function () {
        Docs.del(id).catch(function () {}); S.docs = S.docs.filter(function (x) { return x.id !== id; }); addLog("Deleted document " + d.name + " from " + pname(d.pid)); toast("Document deleted."); go("patient");
      }); return;
    }
    Docs.get(id).then(function (b) {
      if (!b) { toast("That file is not stored in this browser."); return; }
      var url = URL.createObjectURL(b);
      if (kind === "open") window.open(url, "_blank");
      else { var a = document.createElement("a"); a.href = url; a.download = d.name; a.click(); }
      setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
    }).catch(function () { toast("Could not read that file."); });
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
      var t = e.target.closest("[data-go],[data-f],[data-new],[data-dec],[data-open],[data-pat],[data-delmed],[data-wk],[data-slot],[data-appt],[data-dwl],[data-tl],[data-doc]"); if (!t) return;
      if (t.dataset.tl) { tlTab = t.dataset.tl; go("patient"); }
      else if (t.dataset.doc) docAction(t.dataset.doc, t.dataset.id);
      else if (t.dataset.go) { e.preventDefault(); go(t.dataset.go); }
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
    // Patient file
    var pk = $("#pfKind"); if (pk) pk.addEventListener("change", function () { $("#pfOutWrap").hidden = pk.value !== "Call"; });
    var pl = $("#pfLog"); if (pl) pl.addEventListener("submit", function (e) {
      e.preventDefault(); var fd = new FormData(pl), note = (fd.get("note") || "").trim(), kind = fd.get("kind"); if (!note) return;
      addAct(curPat, kind, kind === "Call" ? fd.get("outcome") : "", note); addLog("Logged a " + kind.toLowerCase() + " for " + pname(curPat)); toast(kind + " saved."); go("patient");
    });
    var pe = $("#pfEdit"); if (pe) pe.addEventListener("submit", function (e) {
      e.preventDefault(); var p = patById(curPat), fd = new FormData(pe); if (!p) return;
      p.name = fd.get("name").trim() || p.name; p.phone = fd.get("phone") || ""; p.email = fd.get("email") || ""; p.status = fd.get("status"); p.notes = fd.get("notes") || "";
      p.gfe = fd.get("gfe"); if (p.gfe === "complete" && !p.gfeDate) p.gfeDate = today();
      addLog("Updated " + p.name); toast("Saved."); go("patient");
    });
    var pr = $("#pfReq"); if (pr) pr.addEventListener("click", function () { newApproval(curPat); });
    var dz = $("#drop"), df = $("#docFile");
    if (dz && df) {
      dz.addEventListener("click", function () { df.click(); });
      dz.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); df.click(); } });
      df.addEventListener("change", function () { saveFiles(df.files); });
      ["dragenter", "dragover"].forEach(function (n) { dz.addEventListener(n, function (e) { e.preventDefault(); dz.classList.add("over"); }); });
      ["dragleave", "drop"].forEach(function (n) { dz.addEventListener(n, function (e) { e.preventDefault(); dz.classList.remove("over"); }); });
      dz.addEventListener("drop", function (e) { saveFiles(e.dataTransfer && e.dataTransfer.files); });
    }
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
