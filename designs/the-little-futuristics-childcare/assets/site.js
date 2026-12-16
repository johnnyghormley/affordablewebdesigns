// The Little Futuristics Childcare free design: mobile menu, footer year, contact form (opens a text, sends nothing elsewhere).
(() => {
  const b = document.getElementById("menuBtn"), m = document.getElementById("menu");
  if (b && m) b.addEventListener("click", () => {
    const open = m.classList.toggle("open");
    b.setAttribute("aria-expanded", open ? "true" : "false");
  });
  const y = document.getElementById("yr");
  if (y) y.textContent = new Date().getFullYear();

  const f = document.getElementById("askForm");
  if (f) {
    const body = () => {
      const v = (n) => (f.elements[n] && f.elements[n].value.trim()) || "";
      return [
        "Hi LaShawn, I'm " + (v("name") || "a parent") + ".",
        v("ages") ? "My child's age(s): " + v("ages") + "." : "",
        v("start") ? "Care needed starting: " + v("start") + "." : "",
        v("msg"),
        v("phone") ? "You can reach me at " + v("phone") + "." : ""
      ].filter(Boolean).join(" ");
    };
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const how = (e.submitter && e.submitter.value) || "text";
      {
        location.href = "sms:+17139795838?&body=" + encodeURIComponent(body());
      }
    });
  }
})();

/* Slideshow */
(function () {
  document.querySelectorAll("[data-slideshow]").forEach(function (box) {
    var slides = box.querySelectorAll(".slide"), dotsBox = box.querySelector(".show-dots"), pauseBtn = box.querySelector(".show-pause");
    var i = 0, timer = null, userPaused = false, reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var dots = [];
    slides.forEach(function (s, n) {
      var d = document.createElement("button");
      d.type = "button"; d.className = "show-dot"; d.setAttribute("role", "tab"); d.setAttribute("aria-label", "Photo " + (n + 1) + " of " + slides.length);
      d.addEventListener("click", function () { go(n); restart(); });
      dotsBox.appendChild(d); dots.push(d);
    });
    function go(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle("is-active", k === i); var im = s.querySelector("img"); if (k === i && im && im.loading === "lazy") im.loading = "eager"; });
      dots.forEach(function (d, k) { d.setAttribute("aria-selected", k === i ? "true" : "false"); });
    }
    function start() { if (reduce || userPaused || timer) return; timer = setInterval(function () { go(i + 1); }, 5500); }
    function stop() { clearInterval(timer); timer = null; }
    function restart() { stop(); start(); }
    box.querySelector(".prev").addEventListener("click", function () { go(i - 1); restart(); });
    box.querySelector(".next").addEventListener("click", function () { go(i + 1); restart(); });
    pauseBtn.addEventListener("click", function () {
      userPaused = !userPaused; pauseBtn.textContent = userPaused ? "Play" : "Pause";
      pauseBtn.setAttribute("aria-label", userPaused ? "Play slideshow" : "Pause slideshow");
      userPaused ? stop() : start();
    });
    box.addEventListener("mouseenter", stop); box.addEventListener("mouseleave", start);
    box.addEventListener("focusin", stop); box.addEventListener("focusout", start);
    box.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") { go(i - 1); restart(); } if (e.key === "ArrowRight") { go(i + 1); restart(); } });
    var x0 = null;
    box.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener("touchend", function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) { go(i + (dx < 0 ? 1 : -1)); restart(); } x0 = null; }, { passive: true });
    box.goTo = function (n) { go(n); restart(); };
    if (reduce) { pauseBtn.style.display = "none"; }
    go(0); start();
  });
  document.querySelectorAll("[data-go]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var box = document.querySelector("[data-slideshow]"); if (!box || !box.goTo) return;
      e.preventDefault(); box.goTo(parseInt(a.getAttribute("data-go"), 10)); box.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });
})();
