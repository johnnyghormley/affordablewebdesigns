// Industrial Gen free design: phone menu, footer year, inquiry form.
(function () {
  var b = document.getElementById("menuBtn"), m = document.getElementById("menu");
  if (b && m) b.addEventListener("click", function () {
    b.setAttribute("aria-expanded", m.classList.toggle("open") ? "true" : "false");
  });
  var y = document.getElementById("yr"); if (y) y.textContent = new Date().getFullYear();

  // On the business's own address this is the real site, so the AWD preview bar is left off there.
  if (/(^|\.)industrialgen\.net$/.test(location.hostname)) document.querySelectorAll(".preview").forEach(function (e) { e.remove(); });

  // Generator pictures fade in once as they scroll into view. Without script or with reduced motion they simply show.
  var figs = document.querySelectorAll(".room figure");
  if (figs.length && "IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.documentElement.classList.add("anim");
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    figs.forEach(function (g) { io.observe(g); });
  }

  // Phone quote bar: appears once the visitor scrolls past the top of the page.
  var bar = document.querySelector(".stick");
  if (bar) {
    var paint = function () { bar.classList.toggle("on", window.scrollY > 450); };
    window.addEventListener("scroll", paint, { passive: true }); paint();
  }

  var f = document.getElementById("askForm"), done = document.getElementById("done");
  if (!f) return;
  var el = f.elements;

  // Choices made on another page arrive as ?type=&size=&fuel= (never personal details).
  var q = new URLSearchParams(location.search);
  ["type", "size", "fuel"].forEach(function (n) {
    var v = q.get(n);
    if (v && Array.prototype.some.call(el[n].options, function (o) { return o.value === v; })) el[n].value = v;
  });

  function val(n) { return el[n].value.trim(); }
  function shown(n) { return el[n].tagName === "SELECT" ? (el[n].value ? el[n].options[el[n].selectedIndex].text : "") : val(n); }
  var checks = {
    name: function () { return val("name").length < 2 ? "Enter your name." : ""; },
    phone: function () {
      var d = val("phone").replace(/\D/g, "");
      return !d ? "Enter a phone number." : (d.length === 10 || (d.length === 11 && d[0] === "1")) ? "" : "Enter a 10-digit phone number, like (555) 123-4567.";
    },
    email: function () { return val("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val("email")) ? "Check the email address. It should look like name@company.com." : ""; },
    type: function () { return val("type") ? "" : "Choose a generator type, or \"Not sure\"."; },
    state: function () { return val("state") ? "" : "Choose the state where the generator will be used."; }
  };
  function check(n) {
    var msg = checks[n](), e = document.getElementById(n + "-err");
    e.textContent = msg; e.hidden = !msg;
    if (msg) el[n].setAttribute("aria-invalid", "true"); else el[n].removeAttribute("aria-invalid");
    return !msg;
  }
  Object.keys(checks).forEach(function (n) {
    function again() { if (el[n].getAttribute("aria-invalid")) check(n); }
    el[n].addEventListener("input", again); el[n].addEventListener("change", again);
  });

  var LABELS = [["name", "Name"], ["company", "Company"], ["phone", "Phone"], ["email", "Email"], ["type", "Generator"], ["size", "Size"],
    ["fuel", "Fuel"], ["condition", "Condition"], ["volts", "Voltage"], ["industry", "Industry"], ["when", "Timeline"], ["state", "State"], ["location", "City"], ["msg", "Message"]];

  function add(parent, tag, text, cls) {
    var n = document.createElement(tag); n.textContent = text; if (cls) n.className = cls; parent.appendChild(n); return n;
  }

  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = Object.keys(checks).filter(function (n) { return !check(n); });
    if (bad.length) { el[bad[0]].focus(); return; }
    var rows = LABELS.map(function (l) { return [l[1], shown(l[0])]; }).filter(function (r) { return r[1]; });
    var endpoint = f.getAttribute("data-endpoint"), live = f.getAttribute("data-mode") === "live" && endpoint;
    if (!live) { finish(rows, false); return; }
    var btn = f.querySelector("button[type=submit]"), fail = document.getElementById("sendErr"), data = {};
    LABELS.forEach(function (l) { data[l[0]] = shown(l[0]); });
    data.website = el.website.value;
    btn.disabled = true; btn.textContent = "Submitting..."; fail.hidden = true;
    fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); finish(rows, true); })
      .catch(function (x) {
        fail.textContent = x.message === "429" ? "Too many inquiries were sent from this connection. Please try again in 10 minutes."
          : x.message === "400" ? "Your inquiry was not sent. Please check the form and try again."
          : "Your inquiry was not sent. Please try again in a few minutes.";
        fail.hidden = false;
      })
      .then(function () { btn.disabled = false; btn.textContent = "Submit Inquiry"; });
  });

  function finish(rows, sent) {
    done.textContent = "";
    var first = val("name").split(/\s+/)[0];
    if (sent) {
      add(done, "h2", "Thank you, " + first + ". Your inquiry has been received.");
      add(done, "p", "You will receive a response by phone call or email within 24 to 48 hours. Your submission:");
    } else {
      add(done, "p", "Preview only: this inquiry was not sent or saved.", "pmode");
      add(done, "h2", "Thank you, " + first + ". The form is working.");
      add(done, "p", "Customers will see a confirmation here once the site is live. The inquiry would include:");
    }
    var dl = add(done, "dl", "");
    rows.forEach(function (r) { add(dl, "dt", r[0]); add(dl, "dd", r[1]); });
    if (!sent) {
      var back = add(done, "button", "Edit this inquiry", "btn btn-l"); back.type = "button";
      back.addEventListener("click", function () { done.hidden = true; f.hidden = false; el.name.focus(); });
    }
    f.hidden = true; done.hidden = false; done.focus({ preventScroll: true });
    done.scrollIntoView({ block: "start" });
  }
})();
