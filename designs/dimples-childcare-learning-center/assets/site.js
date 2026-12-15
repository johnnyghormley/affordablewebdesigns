// Dimples Childcare Learning Center free design: mobile menu, footer year, contact form (opens a text or email, sends nothing elsewhere).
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
        "Hi Ms. Phillips, I'm " + (v("name") || "a parent") + ".",
        v("ages") ? "My child's age(s): " + v("ages") + "." : "",
        v("start") ? "Care needed starting: " + v("start") + "." : "",
        v("msg"),
        v("phone") ? "You can reach me at " + v("phone") + "." : ""
      ].filter(Boolean).join(" ");
    };
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const how = (e.submitter && e.submitter.value) || "text";
      if (how === "email" && "ms.galephillips@gmail.com") {
        location.href = "mailto:ms.galephillips@gmail.com?subject=" + encodeURIComponent("Question about openings") + "&body=" + encodeURIComponent(body());
      } else {
        location.href = "sms:+18322989621?&body=" + encodeURIComponent(body());
      }
    });
  }
})();
