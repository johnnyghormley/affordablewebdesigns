// Gwendolyn Thomas Home Daycare free design: mobile menu, footer year, contact form (opens your own text/email app, sends nothing elsewhere).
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
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const v = (n) => (f.elements[n] && f.elements[n].value.trim()) || "";
      const body = [
        "Hi, I'm " + (v("name") || "a parent") + ".",
        v("ages") ? "My child's age(s): " + v("ages") + "." : "",
        v("start") ? "Care needed starting: " + v("start") + "." : "",
        v("msg"),
        v("phone") ? "You can reach me at " + v("phone") + "." : ""
      ].filter(Boolean).join(" ");
      location.href = "mailto:Gyftdaycare@gmail.com?subject=" + encodeURIComponent("Question about care") + "&body=" + encodeURIComponent(body);
    });
  }
})();
