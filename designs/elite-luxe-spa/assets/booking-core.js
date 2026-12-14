/* Elite Luxe booking core (PREVIEW). Shared by the public booking page and the provider portal calendar.
   Bookings live in this browser (localStorage) so the preview works end to end. A live site stores them on a
   server so every visitor sees the same availability (see the notes in the portal). */
(function () {
  "use strict";
  var KEY = "elp-booking-v1";
  var SERVICES = [{"id": "medical-consultation-gfe", "cat": "Consultations", "name": "Medical Consultation (GFE)", "price": "$78.50+", "min": "30+ min", "dur": 30, "plus": true, "from": 78.5, "deposit": 0, "gfe": false, "note": "Includes your Good Faith Exam (GFE). Required before injectables, microneedling, chemical peels and similar treatments. Virtual and in-person options. Consultation fees are non-refundable."}, {"id": "non-medical-consultation", "cat": "Consultations", "name": "Non-Medical Consultation", "price": "$58+", "min": "35 min", "dur": 35, "plus": false, "from": 58.0, "deposit": 28.0, "gfe": false, "note": "For services that don't need medical clearance: facials, dermaplaning, lashes, waxing, permanent makeup and more. $28 deposit required."}, {"id": "lip-filler-medical-consultation", "cat": "Consultations", "name": "Lip Filler Medical Consultation", "price": "$53", "min": "10 min", "dur": 10, "plus": false, "from": 53.0, "deposit": 27.0, "gfe": false, "note": "Only for lip filler patients. $27 deposit for new clients."}, {"id": "botox-injections", "cat": "Injectables", "name": "Botox Injections", "price": "$85+", "min": "10+ min", "dur": 10, "plus": true, "from": 85.0, "deposit": 0, "gfe": true, "note": "8 options. GFE required before treatment."}, {"id": "lip-filler-1-ml", "cat": "Injectables", "name": "Lip Filler (1 mL)", "price": "$200+", "min": "20+ min", "dur": 20, "plus": true, "from": 200.0, "deposit": 0, "gfe": true, "note": "8 options."}, {"id": "botox-facial-refreshed", "cat": "Injectables", "name": "Botox + Facial = Refreshed", "price": "$345+", "min": "90 min", "dur": 90, "plus": false, "from": 345.0, "deposit": 158.0, "gfe": true, "note": "Botox paired with a luxury facial. $158 deposit required."}, {"id": "liquid-bbl-body-sculpting", "cat": "Body contouring", "name": "Liquid BBL & Body Sculpting", "price": "$2,495+", "min": "155+ min", "dur": 155, "plus": true, "from": 2495.0, "deposit": 0, "gfe": true, "note": "Our signature Elite Luxe Body Transformation: a Liquid BBL combined with body-sculpting services. Includes a personalized consultation and assessment, a customized treatment plan, targeted body-sculpting treatment(s) and maintenance recommendations. 3 options."}, {"id": "liquid-bbl-ha-radiesse", "cat": "Body contouring", "name": "Liquid BBL (HA / Radiesse)", "price": "$750+", "min": "15+ min", "dur": 15, "plus": true, "from": 750.0, "deposit": 0, "gfe": true, "note": "Non-surgical glute sculpting to enhance shape and volume. 11 options."}, {"id": "body-sculpting", "cat": "Body contouring", "name": "Body Sculpting", "price": "$125+", "min": "45+ min", "dur": 45, "plus": true, "from": 125.0, "deposit": 0, "gfe": false, "note": "A non-invasive treatment to help contour and tighten targeted areas. 2 options."}, {"id": "vacuum-therapy-bbl-sculpting-package", "cat": "Body contouring", "name": "Vacuum Therapy / BBL Sculpting Package", "price": "$100+", "min": "50+ min", "dur": 50, "plus": true, "from": 100.0, "deposit": 0, "gfe": false, "note": "Sculpt & Lift package. 4 options."}, {"id": "lymphatic-massage-package", "cat": "Body contouring", "name": "Lymphatic Massage / Package", "price": "$125+", "min": "60+ min", "dur": 60, "plus": true, "from": 125.0, "deposit": 0, "gfe": false, "note": "A gentle, therapeutic massage that supports the lymphatic system. 4 options."}, {"id": "elite-signature-facial", "cat": "Facials & skin", "name": "Elite Signature Facial", "price": "$87.60+", "min": "40 min", "dur": 40, "plus": false, "from": 87.6, "deposit": 42.6, "gfe": false, "note": "A condensed express facial that hits the essential steps for a quick boost. Required for all first-time patients so we can assess your skin and plan your care. $42.60 deposit for new clients."}, {"id": "pre-glow-up-skin-prep", "cat": "Facials & skin", "name": "Pre-Glow Up Skin Prep", "price": "$135+", "min": "60 min", "dur": 60, "plus": false, "from": 135.0, "deposit": 33.0, "gfe": false, "note": "Skin-barrier prep for skin that isn't ready for our Glow Up Facial yet. $33 deposit required."}, {"id": "elite-facials", "cat": "Facials & skin", "name": "Elite Facials", "price": "$25+", "min": "10+ min", "dur": 10, "plus": true, "from": 25.0, "deposit": 0, "gfe": false, "note": "Signature facials tailored to your skin. 14 options."}, {"id": "luxe-facial-hydrafacial", "cat": "Facials & skin", "name": "Luxe Facial (HydraFacial)", "price": "$155+", "min": "60+ min", "dur": 60, "plus": true, "from": 155.0, "deposit": 0, "gfe": false, "note": "Our HydraFacial service. 4 options."}, {"id": "facial-cavitation", "cat": "Facials & skin", "name": "Facial Cavitation", "price": "$185+", "min": "45 min", "dur": 45, "plus": false, "from": 185.0, "deposit": 68.0, "gfe": false, "note": "A non-invasive skin treatment using ultrasonic vibrations. $68 deposit required."}, {"id": "elite-timeless-renewal-membership", "cat": "Facials & skin", "name": "Elite Timeless Renewal Membership", "price": "$1,250+", "min": "80+ min", "dur": 80, "plus": true, "from": 1250.0, "deposit": 0, "gfe": false, "note": "Our premier ongoing wellness membership."}, {"id": "full-body-waxing", "cat": "Waxing & intimate care", "name": "Full Body Waxing", "price": "$15+", "min": "10+ min", "dur": 10, "plus": true, "from": 15.0, "deposit": 0, "gfe": false, "note": "Luxury waxing for smooth skin. 15 options."}, {"id": "intimate-skin-enzyme-glow-treatment", "cat": "Waxing & intimate care", "name": "Intimate Skin Enzyme Glow Treatment", "price": "$175+", "min": "55+ min", "dur": 55, "plus": true, "from": 175.0, "deposit": 0, "gfe": false, "note": "Velvet Glow Intimate Treatment, Luxe Bikini Brightening, Elite Intimate Glow and more. 6 options."}, {"id": "male-wax-intimate-brightening", "cat": "Waxing & intimate care", "name": "Male Wax & Intimate Brightening", "price": "$50+", "min": "25+ min", "dur": 25, "plus": true, "from": 50.0, "deposit": 0, "gfe": false, "note": "7 options."}, {"id": "lash-cluster", "cat": "Lashes & lips", "name": "Lash (Cluster)", "price": "$50+", "min": "45+ min", "dur": 45, "plus": true, "from": 50.0, "deposit": 0, "gfe": false, "note": "Cluster lashes. 1 option."}, {"id": "lip-blushing", "cat": "Lashes & lips", "name": "Lip Blushing", "price": "$185+", "min": "10+ min", "dur": 10, "plus": true, "from": 185.0, "deposit": 0, "gfe": false, "note": "A natural-looking tinted flush; a type of permanent makeup. 3 options."}];
  // Opening hours in minutes from midnight (0 = Sunday). Taken from the current GlossGenius site.
  var HOURS = { 0: [690, 960], 1: [600, 1140], 2: [600, 1140], 3: [600, 1140], 4: [600, 1140], 5: [600, 1140], 6: [570, 1020] };
  var STEP = 60, LEAD_MIN = 120, MAX_DAYS = 60;

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function ymd(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parseYmd(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function mm(t) { var p = String(t).split(":"); return +p[0] * 60 + +p[1]; }
  function hhmm(m) { return pad(Math.floor(m / 60)) + ":" + pad(m % 60); }
  function label(m) { var h = Math.floor(m / 60), mi = m % 60, ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return h + ":" + pad(mi) + " " + ap; }
  function uid() { return "b" + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4); }
  function byId(id) { return SERVICES.filter(function (s) { return s.id === id; })[0]; }
  function byName(n) { return SERVICES.filter(function (s) { return s.name.indexOf(n) === 0; })[0]; }

  function busy(store, dateStr) {
    var out = [];
    store.appts.forEach(function (a) { if (a.date === dateStr && a.status !== "cancelled") out.push([mm(a.time), mm(a.time) + a.dur, "appt"]); });
    (store.blocks || []).forEach(function (b) { if (b.date === dateStr) out.push([mm(b.start), mm(b.end), "block"]); });
    return out;
  }
  function overlapCount(store, dateStr, s, e) {
    var n = 0;
    busy(store, dateStr).forEach(function (iv) { if (iv[0] < e && s < iv[1]) n += iv[2] === "block" ? 999 : 1; });
    return n;
  }
  function isFree(store, dateStr, start, dur) {
    var r = HOURS[parseYmd(dateStr).getDay()];
    if (!r || start < r[0] || start + dur > r[1]) return false;
    return overlapCount(store, dateStr, start, start + dur) < (store.cap || 1);
  }
  // Start times offered for a service length on a day. free=false means already booked / blocked.
  function slots(store, dateStr, dur) {
    var d = parseYmd(dateStr), r = HOURS[d.getDay()], out = [], now = new Date();
    if (!r) return out;
    for (var t = r[0]; t + dur <= r[1]; t += STEP) {
      var dt = new Date(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(t / 60), t % 60);
      if (dt - now < LEAD_MIN * 60000) continue;
      out.push({ t: t, free: isFree(store, dateStr, t, dur) });
    }
    return out;
  }
  function hasOpenSlot(store, dateStr, dur) { return slots(store, dateStr, dur).some(function (s) { return s.free; }); }

  function seed() {
    var s = { cap: 1, appts: [], blocks: [], waitlist: [], v: 1 };
    var plan = [[1, 3, "Non-Medical Consultation", "Sample Client A"], [1, 6, "Luxe Facial", "Sample Client B"], [2, 1, "Botox Injections", "Sample Client C"],
      [2, 5, "Lip Filler (1 mL)", "Sample Client D"], [3, 2, "Body Sculpting", "Sample Client E"], [4, 6, "Elite Signature Facial", "Sample Client F"],
      [5, 0, "Lash (Cluster)", "Sample Client G"], [6, 4, "Full Body Waxing", "Sample Client H"]];
    var base = new Date(); base.setHours(0, 0, 0, 0);
    plan.forEach(function (p) {
      var d = new Date(base); d.setDate(d.getDate() + p[0]);
      var sv = byName(p[2]); if (!sv) return;
      var ss = slots(s, ymd(d), sv.dur).filter(function (x) { return x.free; });
      var pick = ss[Math.min(p[1], ss.length - 1)]; if (!pick) return;
      s.appts.push({ id: uid(), svcIds: [sv.id], svcNames: [sv.name], date: ymd(d), time: hhmm(pick.t), dur: sv.dur, name: p[3] + " (fictional)", phone: "555-0100", email: "sample@example.com",
        visit: "studio", address: "", promo: "", sms: false, status: "booked", deposit: sv.deposit || 0, created: new Date().toISOString(), sample: true });
    });
    return s;
  }
  function load() {
    try { var j = JSON.parse(localStorage.getItem(KEY)); if (j && j.appts) { j.blocks = j.blocks || []; j.waitlist = j.waitlist || []; j.cap = j.cap || 1; return j; } } catch (e) {}
    var s = seed(); save(s); return s;
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function reset() { localStorage.removeItem(KEY); return load(); }

  // Re-checks the slot against the freshest data, then saves. Returns {ok:true, appt} or {ok:false, error}.
  function addAppt(a) {
    var s = load();
    if (!isFree(s, a.date, mm(a.time), a.dur)) return { ok: false, error: "That time has just been taken. Please choose another." };
    a.id = a.id || uid(); a.status = a.status || "booked"; a.created = a.created || new Date().toISOString();
    s.appts.push(a); save(s); return { ok: true, appt: a };
  }
  function ics(a) {
    var d = a.date.replace(/-/g, ""), t = a.time.replace(":", "") + "00";
    var e = hhmm(mm(a.time) + a.dur).replace(":", "") + "00";
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Elite Luxe//Booking//EN", "BEGIN:VEVENT", "UID:" + a.id + "@eliteluxe", "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z",
      "DTSTART:" + d + "T" + t, "DTEND:" + d + "T" + e, "SUMMARY:Elite Luxe MedSpa: " + a.svcNames.join(", "),
      "LOCATION:1500 S Dairy Ashford Rd\\, Ste 287\\, Houston\\, TX 77077", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  }

  window.ELB = { SERVICES: SERVICES, HOURS: HOURS, STEP: STEP, MAX_DAYS: MAX_DAYS, LEAD_MIN: LEAD_MIN, pad: pad, ymd: ymd, parseYmd: parseYmd, mm: mm, hhmm: hhmm, label: label, uid: uid, byId: byId, byName: byName,
    load: load, save: save, reset: reset, slots: slots, isFree: isFree, hasOpenSlot: hasOpenSlot, addAppt: addAppt, ics: ics };
})();
