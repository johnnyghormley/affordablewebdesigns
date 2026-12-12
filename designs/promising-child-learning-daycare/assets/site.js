// Promising Child Learning Daycare: free design, shared script (phone menu, footer year, contact form -> text message).
(() => {
  const btn = document.getElementById("menuBtn"), menu = document.getElementById("menu");
  if (btn && menu) btn.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  const yr = document.getElementById("yr");
  if (yr) yr.textContent = new Date().getFullYear();

  // The request form sends straight to Ayesha's WhatsApp through the AWD site's /api/promising-child-ask
  // (parents don't need WhatsApp). If that isn't turned on yet or a send fails, it opens a text message instead.
  const form = document.getElementById("askForm");
  if (form) {
    const btn = document.getElementById("askBtn"), note = document.getElementById("askNote"), status = document.getElementById("askStatus");
    const phoneInput = form.elements.phone;
    const API = "/api/promising-child-ask";
    let direct = false;
    fetch(API, { cache: "no-store" }).then((r) => r.ok ? r.json() : {}).then((j) => {
      if (!j || !j.ready) return;
      direct = true;
      btn.textContent = "Send to Promising Child";
      note.textContent = "Fill this in and tap send. Your details go straight to Ayesha, and she'll get back to you.";
      if (phoneInput) phoneInput.required = true;
    }).catch(() => {});

    const v = (n) => (form.elements[n] && form.elements[n].value || "").trim();
    const openText = () => {
      const lines = [
        "Hi Promising Child, I'm interested in care at Promising Child Learning Daycare.",
        v("name") && "Name: " + v("name"),
        v("phone") && "My phone: " + v("phone"),
        v("age") && "Child's age: " + v("age"),
        v("care") && "Looking for: " + v("care"),
        v("start") && "Start date: " + v("start"),
        v("msg") && v("msg")
      ].filter(Boolean).join("\n");
      const sep = /iPhone|iPad|iPod/i.test(navigator.userAgent) ? "&" : "?";
      window.location.href = "sms:+18329185965" + sep + "body=" + encodeURIComponent(lines);
    };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!direct) return openText();
      btn.disabled = true; status.style.color = ""; status.textContent = "Sending...";
      try {
        const r = await fetch(API, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: v("name"), phone: v("phone"), age: v("age"), care: v("care"), start: v("start"), msg: v("msg"), website: v("website") })
        });
        if (r.ok) {
          form.reset();
          status.style.color = "#169A5E";
          status.textContent = "Thank you! Your message was sent to Promising Child. Ayesha will get back to you soon.";
          btn.disabled = false;
          return;
        }
        if (r.status === 400) { status.style.color = "#C4541A"; status.textContent = "Please add your name and a phone number we can reach you at."; btn.disabled = false; return; }
        throw new Error("send failed");
      } catch (err) {
        btn.disabled = false;
        status.style.color = "#C4541A";
        status.textContent = "We couldn't send that just now, so we're opening a text message to Promising Child instead.";
        setTimeout(openText, 1200);
      }
    });
  }

  // Franchise inquiry form (About page): only opens a text message to Promising Child with what was typed. Nothing is sent anywhere else.
  const fran = document.getElementById("franForm");
  if (fran) {
    const fs = document.getElementById("franStatus");
    const g = (n) => (fran.elements[n] && fran.elements[n].value || "").trim();
    fran.addEventListener("submit", (e) => {
      e.preventDefault();
      let bad = 0;
      ["name", "phone"].forEach((n) => { const el = fran.elements[n]; const miss = !g(n); el.classList.toggle("bad", miss); el.setAttribute("aria-invalid", miss ? "true" : "false"); if (miss) bad++; });
      const em = fran.elements.email, emBad = !!g("email") && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(g("email"));
      em.classList.toggle("bad", emBad); em.setAttribute("aria-invalid", emBad ? "true" : "false"); if (emBad) bad++;
      if (bad) { fs.style.color = "#C4541A"; fs.textContent = "Please add your name and phone, and check your email if you entered one."; const first = fran.querySelector(".bad"); if (first) first.focus(); return; }
      fs.style.color = "#169A5E"; fs.textContent = "Opening a text message to Promising Child...";
      const lines = [
        "Hi Promising Child, I'm interested in opening a Promising Child location.",
        "Name: " + g("name"),
        "Phone: " + g("phone"),
        g("email") && "Email: " + g("email"),
        g("city") && "City / where I'd open: " + g("city"),
        g("about") && "About me: " + g("about")
      ].filter(Boolean).join("\n");
      const sep = /iPhone|iPad|iPod/i.test(navigator.userAgent) ? "&" : "?";
      window.location.href = "sms:+18329185965" + sep + "body=" + encodeURIComponent(lines);
    });
  }
})();
