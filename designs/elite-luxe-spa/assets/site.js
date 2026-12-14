(function () {
  var y = document.getElementById("yr"); if (y) y.textContent = new Date().getFullYear();
  var b = document.getElementById("menuBtn"), m = document.getElementById("menu");
  if (b && m) b.addEventListener("click", function () {
    var o = m.classList.toggle("open"); b.setAttribute("aria-expanded", o ? "true" : "false");
  });
  var f = document.getElementById("qform");
  if (f) f.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var d = new FormData(f), n = (d.get("name") || "").trim(), c = (d.get("contact") || "").trim(), t = (d.get("msg") || "").trim();
    if (!n || !c || !t) { alert("Please fill in your name, contact and message."); return; }
    var body = "Hi Elite Luxe, this is " + n + " (" + c + "). " + t;
    location.href = "sms:" + f.getAttribute("data-sms") + "?&body=" + encodeURIComponent(body);
  });
})();
