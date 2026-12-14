/* Elite Luxe online booking (PREVIEW). Steps follow the current GlossGenius booking: Select service, Date & time, Your details. */
(function () {
  "use strict";
  var E = window.ELB, root = document.getElementById("bk");
  if (!E || !root) return;
  var CATS = []; E.SERVICES.forEach(function (s) { if (CATS.indexOf(s.cat) < 0) CATS.push(s.cat); });
  var st = { step: 1, sel: [], cat: "All", month: null, date: null, time: null, visit: "studio", info: { first: "", last: "", email: "", phone: "", promo: "", address: "", sms: false, policy: false }, done: null, wait: false };
  var $ = function (s, r) { return (r || root).querySelector(s); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function money(n) { return "$" + (Math.round(n * 100) / 100).toLocaleString(undefined, { minimumFractionDigits: n % 1 ? 2 : 0 }); }

  function chosen() { return st.sel.map(E.byId).filter(Boolean); }
  function totals() {
    var c = chosen(), t = { dur: 0, price: 0, dep: 0, plus: false };
    c.forEach(function (s) { t.dur += s.dur; t.price += s.from; t.dep += s.deposit || 0; if (s.plus) t.plus = true; });
    return t;
  }
  var qs = new URLSearchParams(location.search);
  if (qs.get("s") && E.byId(qs.get("s"))) st.sel = [qs.get("s")];

  function stepper() {
    var names = ["Select service", "Date & time", "Your details"];
    return '<ol class="stepper">' + names.map(function (n, i) {
      var k = i + 1, cls = st.step === k ? "on" : (st.step > k || st.done ? "done" : "");
      return '<li class="' + cls + '"><span>' + (cls === "done" ? "✓" : k) + "</span>" + n + "</li>";
    }).join("") + "</ol>";
  }
  function summary() {
    var c = chosen(), t = totals(), h = '<aside class="sum" aria-label="Your booking"><h3>Your booking</h3>';
    if (!c.length) return h + '<p class="muted">No service selected yet.</p></aside>';
    h += "<ul>" + c.map(function (s) { return "<li><span>" + esc(s.name) + '</span><b>' + esc(s.price) + "</b></li>"; }).join("") + "</ul>";
    h += '<p class="meta">' + t.dur + (t.plus ? "+" : "") + " min total</p>";
    if (st.date && st.time != null) h += '<p class="when">' + fmtDate(st.date) + " · " + E.label(st.time) + "</p>" + '<p class="meta">' + (st.visit === "house" ? "House call" : "In studio, Ste 287") + "</p>";
    h += '<p class="tot">From ' + money(t.price) + '<small>Final price confirmed at checkout</small></p>';
    if (t.dep) h += '<p class="dep">Deposit to hold your time: <b>' + money(t.dep) + "</b></p>";
    return h + "</aside>";
  }
  function fmtDate(s) { return E.parseYmd(s).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }); }

  /* ---------- Step 1 ---------- */
  function step1() {
    var h = '<div class="chips" role="group" aria-label="Filter by category">' + ["All"].concat(CATS).map(function (c) { return '<button type="button" data-cat="' + esc(c) + '" aria-pressed="' + (st.cat === c) + '">' + esc(c) + "</button>"; }).join("") + "</div>";
    var needGfe = chosen().some(function (s) { return s.gfe; }) && !chosen().some(function (s) { return s.cat === "Consultations"; });
    if (needGfe) h += '<div class="notice"><b>Good Faith Exam needed.</b> New to Elite Luxe, or booking injectables? A Medical Consultation (GFE) comes first. <button type="button" class="btn ghost sm" data-addgfe>Add the Medical Consultation</button></div>';
    h += '<ul class="pick">';
    E.SERVICES.filter(function (s) { return st.cat === "All" || s.cat === st.cat; }).forEach(function (s) {
      var on = st.sel.indexOf(s.id) > -1;
      h += '<li><label class="pk' + (on ? " on" : "") + '"><input type="checkbox" data-svc="' + s.id + '"' + (on ? " checked" : "") + '><span class="pk-b"><span class="pk-h"><b>' + esc(s.name) + '</b><span class="pr">' + esc(s.price) + "</span></span>" +
        '<span class="meta">' + esc(s.min) + (s.deposit ? " · " + money(s.deposit) + " deposit" : "") + "</span><span class=\"pk-n\">" + esc(s.note) + "</span></span></label></li>";
    });
    h += "</ul>";
    var t = totals(), n = st.sel.length;
    h += '<div class="bar-b"><span>' + (n ? n + " service" + (n > 1 ? "s" : "") + " · " + t.dur + (t.plus ? "+" : "") + " min · from " + money(t.price) : "Choose one or more services") + '</span><button class="btn" data-next1' + (n ? "" : " disabled") + ">Continue</button></div>";
    return h;
  }

  /* ---------- Step 2 ---------- */
  function step2() {
    var store = E.load(), t = totals(), now = new Date(); now.setHours(0, 0, 0, 0);
    if (!st.month) st.month = new Date(now.getFullYear(), now.getMonth(), 1);
    var first = st.month, y = first.getFullYear(), m = first.getMonth(), startDow = first.getDay(), days = new Date(y, m + 1, 0).getDate();
    var last = new Date(now); last.setDate(last.getDate() + E.MAX_DAYS);
    var h = '<div class="cal-h"><button type="button" class="ic" data-mo="-1" aria-label="Previous month"' + (first <= new Date(now.getFullYear(), now.getMonth(), 1) ? " disabled" : "") + '>‹</button><b>' +
      first.toLocaleDateString(undefined, { month: "long", year: "numeric" }) + '</b><button type="button" class="ic" data-mo="1" aria-label="Next month"' + (new Date(y, m + 1, 1) > last ? " disabled" : "") + ">›</button></div>";
    h += '<div class="cal-g" role="grid">' + "SMTWTFS".split("").map(function (d) { return '<span class="dow">' + d + "</span>"; }).join("");
    for (var i = 0; i < startDow; i++) h += "<span></span>";
    for (var d = 1; d <= days; d++) {
      var dt = new Date(y, m, d), ds = E.ymd(dt), ok = dt >= now && dt <= last && E.hasOpenSlot(store, ds, t.dur);
      h += '<button type="button" class="day' + (st.date === ds ? " on" : "") + '" data-day="' + ds + '"' + (ok ? "" : " disabled") + ">" + d + "</button>";
    }
    h += "</div>";
    h += '<p class="meta center">Greyed days are closed or fully booked. Times are for ' + t.dur + (t.plus ? "+" : "") + " minutes.</p>";
    if (st.date) {
      var sl = E.slots(store, st.date, t.dur).filter(function (x) { return x.free; });
      h += '<h3 class="mt">' + fmtDate(st.date) + "</h3>";
      h += sl.length ? '<div class="times">' + sl.map(function (x) { return '<button type="button" class="tm' + (st.time === x.t ? " on" : "") + '" data-time="' + x.t + '">' + E.label(x.t) + " – " + E.label(x.t + t.dur) + "</button>"; }).join("") + "</div>" : '<p class="notice">No times left that day. Pick another day or join the waitlist below.</p>';
    }
    h += '<fieldset class="visit"><legend>Visit type</legend><label class="vt' + (st.visit === "studio" ? " on" : "") + '"><input type="radio" name="vt" value="studio"' + (st.visit === "studio" ? " checked" : "") + '> In studio<br><small>1500 S Dairy Ashford Rd, Ste 287, Houston, TX 77077</small></label>' +
      '<label class="vt' + (st.visit === "house" ? " on" : "") + '"><input type="radio" name="vt" value="house"' + (st.visit === "house" ? " checked" : "") + '> House call<br><small>We come to you (address next step)</small></label></fieldset>';
    h += '<div class="bar-b"><button class="btn ghost" data-back>Back</button><button class="btn" data-next2' + (st.date && st.time != null ? "" : " disabled") + ">Continue</button></div>";
    h += '<p class="center"><button type="button" class="lnk" data-wait>Can\'t find a time? Join the waitlist</button></p>';
    if (st.wait) h += waitForm();
    return h;
  }
  function waitForm() {
    return '<form class="card form" id="waitForm"><h3>Join the waitlist</h3><p class="meta">We\'ll reach out if a time opens up.</p><div class="g2"><label>Name<input name="n" required></label><label>Phone<input name="p" type="tel" required></label></div>' +
      '<label>Email<input name="e" type="email"></label><label>Preferred days / times<input name="w" placeholder="e.g. weekday afternoons"></label><button class="btn sm">Join waitlist</button></form>';
  }

  /* ---------- Step 3 ---------- */
  function step3() {
    var i = st.info, t = totals();
    var h = '<form class="form" id="detForm" novalidate><div class="g2"><label>First name<input name="first" value="' + esc(i.first) + '" required autocomplete="given-name"></label><label>Last name<input name="last" value="' + esc(i.last) + '" required autocomplete="family-name"></label></div>' +
      '<div class="g2"><label>Email<input name="email" type="email" value="' + esc(i.email) + '" required autocomplete="email"></label><label>Phone<input name="phone" type="tel" value="' + esc(i.phone) + '" required autocomplete="tel"></label></div>';
    if (st.visit === "house") h += '<label>House call address<input name="address" value="' + esc(i.address) + '" required autocomplete="street-address"></label>';
    h += '<label>Promo code (optional)<input name="promo" value="' + esc(i.promo) + '"></label>' +
      '<label class="ck"><input type="checkbox" name="sms"' + (i.sms ? " checked" : "") + '> <span>Get appointment updates from Elite Luxe MedSpa and Cosmetics by text. By checking the box, you consent to receive automated text messages at this number that may include messages on service offers. Consent is not a condition of purchase. Text STOP to stop and HELP for help. Msg frequency varies. Msg &amp; data rates may apply.</span></label>' +
      '<label class="ck"><input type="checkbox" name="policy"' + (i.policy ? " checked" : "") + ' required> <span>I acknowledge &amp; accept the <a href="../about/#policy" target="_blank">Cancellation Policy</a>: 48 hrs advance notice &amp; a 75% cancellation fee.</span></label>';
    if (t.dep) h += '<div class="notice"><b>Deposit: ' + money(t.dep) + '.</b> A deposit holds your time. In this preview no payment is taken; once the studio\'s payment processor is connected, you will pay it here. Prefer to pay over time? <a href="' + "https://pay.withcherry.com/elite-luxe-spa-cosmetics" + '" target="_blank" rel="noopener">Cherry payment plans</a>.</div>';
    h += '<p class="form-err" id="detErr" role="alert" hidden></p><div class="bar-b"><button type="button" class="btn ghost" data-back>Back</button><button class="btn">' + (t.dep ? "Confirm &amp; hold my time" : "Confirm booking") + "</button></div></form>";
    return h;
  }

  /* ---------- Confirmation ---------- */
  function confirmed() {
    var a = st.done;
    return '<div class="ok"><div class="ok-i" aria-hidden="true">✓</div><h2>You\'re booked, ' + esc(a.name.split(" ")[0]) + '.</h2><p class="lead">' + fmtDate(a.date) + " at " + E.label(E.mm(a.time)) + "</p>" +
      '<ul class="sumline"><li>' + a.svcNames.map(esc).join("</li><li>") + "</li></ul><p class=\"meta\">" + (a.visit === "house" ? "House call: " + esc(a.address) : "1500 S Dairy Ashford Rd, Ste 287, Houston, TX 77077") + "</p>" +
      (a.deposit ? '<p class="notice">Deposit due to hold your time: <b>' + money(a.deposit) + "</b>. The studio will confirm how to pay.</p>" : "") +
      '<p class="meta">Need to change something? Call <a href="tel:+15126571271">(512) 657-1271</a>. Reminder: 48 hrs notice, 75% cancellation fee.</p>' +
      '<div class="cta-row"><button class="btn" data-ics>Add to my calendar</button><a class="btn ghost" href="../">Back to home</a><button class="btn ghost" data-again>Book another</button></div>' +
      '<p class="meta">Preview note: this demo keeps bookings in this browser only. The provider portal calendar shows it right away.</p></div>';
  }

  function render() {
    var body = st.done ? confirmed() : (st.step === 1 ? step1() : st.step === 2 ? step2() : step3());
    root.innerHTML = (st.done ? "" : stepper()) + '<div class="bk-grid' + (st.done ? " one" : "") + '"><div class="bk-main">' + body + "</div>" + (st.done ? "" : summary()) + "</div>";
    window.scrollTo({ top: root.getBoundingClientRect().top + window.scrollY - 90, behavior: "smooth" });
  }
  function rerender() { var y = window.scrollY; var h = st.done ? confirmed() : (st.step === 1 ? step1() : st.step === 2 ? step2() : step3()); root.innerHTML = (st.done ? "" : stepper()) + '<div class="bk-grid' + (st.done ? " one" : "") + '"><div class="bk-main">' + h + "</div>" + (st.done ? "" : summary()) + "</div>"; window.scrollTo(0, y); }

  root.addEventListener("click", function (e) {
    var t = e.target.closest("[data-cat],[data-next1],[data-next2],[data-back],[data-mo],[data-day],[data-time],[data-addgfe],[data-wait],[data-ics],[data-again]"); if (!t) return;
    if (t.dataset.cat) { st.cat = t.dataset.cat; rerender(); }
    else if (t.hasAttribute("data-addgfe")) { var g = E.byName("Medical Consultation"); if (g && st.sel.indexOf(g.id) < 0) st.sel.unshift(g.id); st.date = st.time = null; rerender(); }
    else if (t.hasAttribute("data-next1")) { st.step = 2; st.date = st.time = null; render(); }
    else if (t.hasAttribute("data-next2")) { st.step = 3; render(); }
    else if (t.hasAttribute("data-back")) { st.step = Math.max(1, st.step - 1); render(); }
    else if (t.dataset.mo) { st.month = new Date(st.month.getFullYear(), st.month.getMonth() + (+t.dataset.mo), 1); rerender(); }
    else if (t.dataset.day) { st.date = t.dataset.day; st.time = null; rerender(); }
    else if (t.dataset.time) { st.time = +t.dataset.time; rerender(); }
    else if (t.hasAttribute("data-wait")) { st.wait = !st.wait; rerender(); }
    else if (t.hasAttribute("data-ics")) { var a = st.done, b = new Blob([E.ics(a)], { type: "text/calendar" }), l = document.createElement("a"); l.href = URL.createObjectURL(b); l.download = "elite-luxe-appointment.ics"; l.click(); }
    else if (t.hasAttribute("data-again")) { st.done = null; st.sel = []; st.step = 1; st.date = st.time = null; render(); }
  });
  root.addEventListener("change", function (e) {
    var c = e.target;
    if (c.dataset && c.dataset.svc) { var i = st.sel.indexOf(c.dataset.svc); if (c.checked && i < 0) st.sel.push(c.dataset.svc); if (!c.checked && i > -1) st.sel.splice(i, 1); st.date = st.time = null; rerender(); }
    else if (c.name === "vt") { st.visit = c.value; rerender(); }
  });
  root.addEventListener("submit", function (e) {
    var f = e.target;
    if (f.id === "waitForm") {
      e.preventDefault(); var s = E.load(), fd = new FormData(f);
      s.waitlist.push({ id: E.uid(), name: fd.get("n"), phone: fd.get("p"), email: fd.get("e") || "", when: fd.get("w") || "", svc: chosen().map(function (x) { return x.name; }), created: new Date().toISOString() });
      E.save(s); st.wait = false; rerender(); root.insertAdjacentHTML("afterbegin", '<p class="notice" role="status">You\'re on the waitlist. We\'ll be in touch if a time opens.</p>'); return;
    }
    if (f.id !== "detForm") return;
    e.preventDefault();
    var fd2 = new FormData(f), i = st.info, err = $("#detErr");
    ["first", "last", "email", "phone", "promo", "address"].forEach(function (k) { if (fd2.has(k)) i[k] = String(fd2.get(k)).trim(); });
    i.sms = !!fd2.get("sms"); i.policy = !!fd2.get("policy");
    var bad = !i.first || !i.last || !/^\S+@\S+\.\S+$/.test(i.email) || i.phone.replace(/\D/g, "").length < 10 || (st.visit === "house" && !i.address) || !i.policy;
    if (bad) { err.textContent = !i.policy ? "Please accept the cancellation policy to continue." : "Please check your name, email, phone" + (st.visit === "house" ? " and address" : "") + "."; err.hidden = false; return; }
    var t = totals(), c = chosen();
    var res = E.addAppt({ svcIds: st.sel.slice(), svcNames: c.map(function (x) { return x.name; }), date: st.date, time: E.hhmm(st.time), dur: t.dur, name: i.first + " " + i.last, phone: i.phone, email: i.email,
      visit: st.visit, address: i.address, promo: i.promo, sms: i.sms, deposit: t.dep, source: "online" });
    if (!res.ok) { st.step = 2; st.time = null; render(); root.insertAdjacentHTML("afterbegin", '<p class="notice" role="alert">' + res.error + "</p>"); return; }
    st.done = res.appt; render();
  });
  render();
})();
