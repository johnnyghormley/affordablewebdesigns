// Promising Child Learning Daycare: free design, shared script (phone menu, footer year, contact form -> WhatsApp message).
(() => {
  const btn = document.getElementById("menuBtn"), menu = document.getElementById("menu");
  if (btn && menu) btn.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  const yr = document.getElementById("yr");
  if (yr) yr.textContent = new Date().getFullYear();

  // The request form opens a WhatsApp message to the daycare's own number. Nothing is sent anywhere else.
  const form = document.getElementById("askForm");
  if (form) form.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = (n) => (form.elements[n] && form.elements[n].value || "").trim();
    const lines = [
      "Hi Promising Child, I'm interested in care at Promising Child Learning Daycare.",
      v("name") && "Name: " + v("name"),
      v("phone") && "My phone: " + v("phone"),
      v("age") && "Child's age: " + v("age"),
      v("care") && "Looking for: " + v("care"),
      v("start") && "Start date: " + v("start"),
      v("msg") && v("msg")
    ].filter(Boolean).join("\n");
    // Opens WhatsApp (the app on a phone, WhatsApp Web on a computer) with the message ready to send to the daycare's WhatsApp.
    window.location.href = "https://wa.me/18329185965?text=" + encodeURIComponent(lines);
  });
})();
