// Industrial Generators free design: phone menu, footer year, inquiry form.
(function () {
  var b = document.getElementById("menuBtn"), m = document.getElementById("menu");
  if (b && m) b.addEventListener("click", function () {
    b.setAttribute("aria-expanded", m.classList.toggle("open") ? "true" : "false");
  });
  var y = document.getElementById("yr"); if (y) y.textContent = new Date().getFullYear();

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
    type: function () { return val("type") ? "" : "Choose a generator type, or \"Not sure\"."; }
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
    ["fuel", "Fuel"], ["condition", "New or used"], ["when", "Timeline"], ["location", "Location"], ["msg", "Message"]];

  function add(parent, tag, text, cls) {
    var n = document.createElement(tag); n.textContent = text; if (cls) n.className = cls; parent.appendChild(n); return n;
  }

  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = Object.keys(checks).filter(function (n) { return !check(n); });
    if (bad.length) { el[bad[0]].focus(); return; }
    var rows = LABELS.map(function (l) { return [l[1], shown(l[0])]; }).filter(function (r) { return r[1]; });
    var to = f.getAttribute("data-to"), live = f.getAttribute("data-mode") === "live" && to;

    done.textContent = "";
    if (live) {
      // Same approach as other AWD designs: open the visitor's email or text app with the inquiry filled in.
      var body = encodeURIComponent(rows.map(function (r) { return r[0] + ": " + r[1]; }).join("\n"));
      location.href = to.indexOf("@") > 0 ? "mailto:" + to + "?subject=" + encodeURIComponent("Generator inquiry") + "&body=" + body : "sms:" + to + "?&body=" + body;
      add(done, "h2", "Your inquiry is ready to send");
      add(done, "p", "Your email or text app should be open with everything filled in. Press send there to finish.");
    } else {
      add(done, "p", "Preview only: this inquiry was not sent or saved.", "pmode");
      add(done, "h2", "Thanks, " + val("name").split(/\s+/)[0] + ". The form works.");
      add(done, "p", "Once the site is live, customers will see a confirmation here. This is what the inquiry would include:");
    }
    var dl = add(done, "dl", "");
    rows.forEach(function (r) { add(dl, "dt", r[0]); add(dl, "dd", r[1]); });
    var back = add(done, "button", "Edit this inquiry", "btn btn-l"); back.type = "button";
    back.addEventListener("click", function () { done.hidden = true; f.hidden = false; el.name.focus(); });
    f.hidden = true; done.hidden = false; done.focus({ preventScroll: true });
    done.scrollIntoView({ block: "start" });
  });
})();
