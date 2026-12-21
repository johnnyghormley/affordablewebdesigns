// First Prep Academy free design: mobile menu, footer year, contact form (opens your own email app; sends nothing anywhere else).
(() => {
  const b = document.getElementById("menuBtn"), m = document.getElementById("menu");
  if (b && m) b.addEventListener("click", () => { const o = m.classList.toggle("open"); b.setAttribute("aria-expanded", o ? "true" : "false"); });
  const y = document.getElementById("yr"); if (y) y.textContent = new Date().getFullYear();
  const f = document.getElementById("askForm");
  if (f) f.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = (n) => (f.elements[n] && f.elements[n].value.trim()) || "";
    const body = ["Hi, I'm " + (v("name") || "a parent") + ".", v("ages") ? "My child's age(s): " + v("ages") + "." : "", v("start") ? "Care needed starting: " + v("start") + "." : "", v("msg"), v("phone") ? "You can reach me at " + v("phone") + "." : "", v("email") ? "My email is " + v("email") + "." : ""].filter(Boolean).join(" ");
    location.href = "mailto:firstprepacademy@gmail.com?subject=" + encodeURIComponent("Question about care") + "&body=" + encodeURIComponent(body);
  });
})();

// photo slideshow: auto-advances, pauses on hover/focus, arrows and dots work, no autoplay with reduced motion
(function(){var box=document.querySelector('[data-slides]');if(!box)return;var f=box.querySelectorAll('figure'),d=box.querySelectorAll('.sl-dot'),i=0,t=null;
function show(n){i=(n+f.length)%f.length;f.forEach(function(x,k){x.classList.toggle('on',k===i)});d.forEach(function(x,k){if(k===i)x.setAttribute('aria-current','true');else x.removeAttribute('aria-current')})}
function play(){if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;stop();t=setInterval(function(){show(i+1)},4500)}function stop(){if(t){clearInterval(t);t=null}}
box.querySelector('.sl-prev').addEventListener('click',function(){show(i-1);play()});box.querySelector('.sl-next').addEventListener('click',function(){show(i+1);play()});
d.forEach(function(x,k){x.addEventListener('click',function(){show(k);play()})});box.addEventListener('mouseenter',stop);box.addEventListener('mouseleave',play);box.addEventListener('focusin',stop);box.addEventListener('focusout',play);play()})();

/* ===== Customer reviews carousel (Dex kit, 2026-12-11) =====
   Append to the design's assets/site.js. Turns each [data-rv-carousel] into an auto-advancing slideshow:
   - moves one card every 6 s, only while on screen; loops back to the first card at the end
   - pauses on hover, keyboard focus, touch, and when the tab is hidden; Pause/Play button (WCAG 2.2.2)
   - no autoplay when the visitor prefers reduced motion
   - arrows, dots, and the track still swipes/scrolls by hand. Without JS the cards are a swipeable row. */
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ICON = {
    prev: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M12.5 4 6.5 10l6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    next: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="m7.5 4 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    pause: '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M6 4h3v12H6zM11 4h3v12h-3z" fill="currentColor"/></svg>',
    play: '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M6 4l10 6-10 6z" fill="currentColor"/></svg>'
  };
  function btn(cls, label, icon) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "rv-btn " + cls; b.setAttribute("aria-label", label); b.innerHTML = icon;
    return b;
  }
  document.querySelectorAll("[data-rv-carousel]").forEach(function (root) {
    var track = root.querySelector(".rv-track");
    var cards = Array.prototype.slice.call(track.querySelectorAll(".rv-card"));
    var controls = root.querySelector(".rv-controls");
    if (!track || cards.length < 2 || !controls) return;
    root.classList.add("rv-js");

    var prev = btn("rv-prev", "Previous review", ICON.prev);
    var next = btn("rv-next", "Next review", ICON.next);
    var toggle = btn("rv-toggle", reduce ? "Play slideshow" : "Pause slideshow", reduce ? ICON.play : ICON.pause);
    var dots = document.createElement("div"); dots.className = "rv-dots";
    var dotEls = cards.map(function (c, i) {
      var d = document.createElement("button");
      d.type = "button"; d.className = "rv-dot"; d.setAttribute("aria-label", "Show review " + (i + 1));
      d.addEventListener("click", function () { go(i, true); });
      dots.appendChild(d); return d;
    });
    controls.append(prev, dots, toggle, next);

    var stoppedByUser = reduce, hovering = false, focused = false, touched = 0, visible = false, timer = null;
    function current() {
      var x = track.scrollLeft, best = 0, bestD = Infinity;
      cards.forEach(function (c, i) { var d = Math.abs(c.offsetLeft - x); if (d < bestD) { bestD = d; best = i; } });
      return best;
    }
    function atEnd() { return track.scrollLeft + track.clientWidth >= track.scrollWidth - 4; }
    function go(i, user) {
      i = (i + cards.length) % cards.length;
      track.setAttribute("aria-live", user ? "polite" : "off");
      track.scrollTo({ left: cards[i].offsetLeft, behavior: reduce ? "auto" : "smooth" });
    }
    function step(dir) {
      if (dir > 0 && atEnd()) return go(0);
      go(current() + dir);
    }
    function paint() {
      var c = current();
      dotEls.forEach(function (d, i) { d.setAttribute("aria-current", i === c ? "true" : "false"); });
    }
    function running() { return !stoppedByUser && !hovering && !focused && visible && !document.hidden && Date.now() - touched > 8000; }
    function tick() { if (running()) step(1); }
    function start() { if (!timer) timer = setInterval(tick, 6000); }

    prev.addEventListener("click", function () { step(-1); track.setAttribute("aria-live", "polite"); });
    next.addEventListener("click", function () { step(1); track.setAttribute("aria-live", "polite"); });
    toggle.addEventListener("click", function () {
      stoppedByUser = !stoppedByUser;
      toggle.setAttribute("aria-label", stoppedByUser ? "Play slideshow" : "Pause slideshow");
      toggle.innerHTML = stoppedByUser ? ICON.play : ICON.pause;
    });
    root.addEventListener("mouseenter", function () { hovering = true; });
    root.addEventListener("mouseleave", function () { hovering = false; });
    root.addEventListener("focusin", function (e) { if (e.target !== toggle) focused = true; });
    root.addEventListener("focusout", function () { focused = false; });
    track.addEventListener("touchstart", function () { touched = Date.now(); }, { passive: true });
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    });
    var raf = 0;
    track.addEventListener("scroll", function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(paint); }, { passive: true });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.4 }).observe(root);
    } else { visible = true; }
    paint(); start();
  });
})();
