// Phone menu, footer year and the quote form. data-mode live: sent to /api/insurance-quote; preview: nothing is sent or saved.
(function () {
  var b = document.getElementById("menuBtn"), m = document.getElementById("menu");
  b.addEventListener("click", function () { b.setAttribute("aria-expanded", m.classList.toggle("open") ? "true" : "false"); });
  document.getElementById("yr").textContent = new Date().getFullYear();
  var f = document.getElementById("ask"), done = document.getElementById("done"); if (!f) return;
  var el = f.elements, q = new URLSearchParams(location.search);
  ["work", "when"].forEach(function (n) { var v = q.get(n); if (v && [].some.call(el[n].options, function (o) { return o.value === v; })) el[n].value = v; });
  var val = function (n) { return el[n].value.trim(); };
  var checks = {
    name: function () { return val("name").length < 2 && "Enter your name."; },
    company: function () { return val("company").length < 2 && "Enter your company name."; },
    phone: function () { var d = val("phone").replace(/\D/g, ""); return !(d.length === 10 || (d.length === 11 && d[0] === "1")) && "Enter a 10-digit phone number."; },
    email: function () { return !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val("email")) && "Enter an email address, like name@company.com."; },
    work: function () { return !val("work") && "Choose the type of work you do."; },
    state: function () { return !val("state") && "Choose a state."; }
  };
  function check(n) {
    var t = checks[n]() || "", p = document.getElementById(n + "-err"); p.textContent = t; p.hidden = !t;
    if (t) { el[n].setAttribute("aria-invalid", "true"); el[n].setAttribute("aria-describedby", n + "-err"); } else { el[n].removeAttribute("aria-invalid"); el[n].removeAttribute("aria-describedby"); }
    return !t;
  }
  Object.keys(checks).forEach(function (n) { ["input", "change"].forEach(function (k) { el[n].addEventListener(k, function () { if (el[n].getAttribute("aria-invalid")) check(n); }); }); });
  function add(p, tag, text, cls) { var x = document.createElement(tag); x.textContent = text; if (cls) x.className = cls; p.appendChild(x); return x; }
  f.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var bad = Object.keys(checks).filter(function (n) { return !check(n); }); if (bad.length) { el[bad[0]].focus(); return; }
    if (f.getAttribute("data-mode") !== "live") { preview(); return; }
    var btn = f.querySelector("button"), data = {};
    ["name", "company", "phone", "email", "work", "state", "crew", "trucks", "when", "expires", "need", "msg", "website"].forEach(function (n) { data[n] = shown(n); });
    btn.disabled = true; btn.textContent = "Sending...";
    fetch("/api/insurance-quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
      .then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })
      .then(function (r) { btn.disabled = false; btn.textContent = "Send Request"; if (r.ok === true) sent(); else notSent(); });
  });
  function shown(n) { var x = el[n]; return x.tagName === "SELECT" ? (x.value ? x.options[x.selectedIndex].text : "") : val(n); }
  function show() { f.hidden = true; done.hidden = false; done.focus({ preventScroll: true }); done.scrollIntoView({ block: "start" }); }
  function edit(label) { var back = add(done, "button", label, "btn"); back.type = "button"; back.addEventListener("click", function () { done.hidden = true; f.hidden = false; el.name.focus(); }); }
  function sent() {
    done.textContent = ""; add(done, "h2", "Thank you"); add(done, "p", "Your request was sent to Mark Gilliam, who will contact you by phone or email.");
    add(done, "p", "Sending a request does not start or change coverage.", "hint"); f.reset(); show();
  }
  function notSent() {
    var tel = f.getAttribute("data-tel"), nice = tel.replace(/^\+1(\d{3})(\d{3})(\d{4})$/, "($1) $2-$3");
    var body = "Quote request: " + [val("name"), val("company"), val("phone"), val("email"), shown("work"), shown("state")].join(", ") + (val("msg") ? ". " + val("msg").slice(0, 300) : "");
    done.textContent = ""; add(done, "h2", "Your request was not sent"); add(done, "p", "The online form isn't working right now. Please call or text Mark Gilliam instead.");
    add(done, "p", "").appendChild(link("tel:" + tel, "Call " + nice)); add(done, "p", "").appendChild(link("sms:" + tel + "?&body=" + encodeURIComponent(body), "Text this request"));
    edit("Back to the form"); show();
  }
  function link(href, text) { var a = document.createElement("a"); a.href = href; a.textContent = text; a.className = "btn"; return a; }
  function preview() {
    done.textContent = "";
    add(done, "p", "Preview only: this request was not sent or saved.", "ph"); add(done, "h2", "The form works"); add(done, "p", "Once the site is live, visitors will see a confirmation here. The request would include:");
    var dl = add(done, "dl", "");
    [["name", "Name"], ["company", "Company"], ["phone", "Phone"], ["email", "Email"], ["work", "Work"], ["state", "State"], ["crew", "Employees"], ["trucks", "Trucks"], ["when", "Needed"], ["expires", "Policy ends"], ["need", "Needs"], ["msg", "Message"]].forEach(function (r) {
      var x = el[r[0]], t = x.tagName === "SELECT" ? (x.value && x.options[x.selectedIndex].text) : val(r[0]); if (t) { add(dl, "dt", r[1]); add(dl, "dd", t); }
    });
    edit("Edit this request"); show();
  }
})();
