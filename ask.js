// Question bubble for the AWD site (2026-12-31, our own; replaces the tawk.to test).
// Round button fixed bottom right. Opens a small form: question, phone, email (phone or email is enough).
// Saves to the CRM's Inquired tab with the same table and add-only public key as the free-design form,
// so Johnny gets the same email alert. To take it off the site, remove the ask.js script tag from the pages.
(function () {
  var CRM_URL = 'https://mrklhkseyynmnjzbiokx.supabase.co/rest/v1/inquiries';
  var CRM_KEY = 'sb_publishable_8SekgbrdzwUzWaMCohwznQ_wPZaOpDo';
  if (document.getElementById('awd-ask')) return;

  var css = '#awd-ask{position:fixed;right:18px;bottom:18px;z-index:50;font-family:Inter,system-ui,sans-serif;color:#1F2937;line-height:1.45;display:flex;flex-direction:column;align-items:flex-end;gap:12px}' +
    '#awd-ask *{box-sizing:border-box}#awd-ask [hidden]{display:none!important}' +
    '#awd-ask button{font:inherit;cursor:pointer;border:0}' +
    '#awd-ask :focus-visible{outline:3px solid #1D4ED8;outline-offset:2px}' +
    '#awd-ask .ask-open{width:60px;height:60px;border-radius:50%;display:grid;place-items:center;background:#FACC15;color:#1F2937;box-shadow:0 0 0 2px #1F2937,0 8px 24px rgba(0,0,0,.3)}' +
    '#awd-ask .ask-open:hover,#awd-ask .ask-send:hover{background:#EAB308}' +
    '#awd-ask .ask-hint{position:relative;background:#1F2937;color:#fff;font-weight:700;font-size:15px;line-height:1.2;padding:11px 16px;border-radius:12px;box-shadow:0 0 0 2px #FACC15,0 8px 24px rgba(0,0,0,.3);margin-bottom:4px}' +
    '.ask-hint::after{content:"";position:absolute;right:23px;bottom:-8px;width:14px;height:14px;background:#1F2937;border:solid #FACC15;border-width:0 2px 2px 0;transform:rotate(45deg)}' +
    '.ask-box{width:340px;max-width:calc(100vw - 36px);max-height:calc(100vh - 108px);max-height:calc(100dvh - 108px);overflow-y:auto;background:#fff;border-radius:16px;box-shadow:0 0 0 1px #E5E7EB,0 16px 44px rgba(0,0,0,.32)}' +
    '.ask-head{background:#1F2937;color:#fff;padding:18px 20px 16px;border-bottom:3px solid #FACC15}' +
    '.ask-head b{display:block;font-family:Montserrat,Inter,sans-serif;font-size:22px;font-weight:800;line-height:1.2}' +
    '.ask-head span{display:block;margin-top:4px;font-size:15px;color:#D1D5DB}' +
    '.ask-form{padding:16px 20px 20px;display:grid;gap:12px;margin:0}' +
    '.ask-form label{font-size:14px;font-weight:600;display:grid;gap:5px}' +
    '.ask-form textarea,.ask-form input{font:inherit;font-weight:400;font-size:16px;width:100%;padding:10px 12px;border:1px solid #9CA3AF;border-radius:10px;background:#fff;color:#1F2937;resize:none}' +
    '#awd-ask .ask-send{background:#FACC15;color:#1F2937;font-weight:700;font-size:16px;padding:13px;border-radius:10px}' +
    '#awd-ask .ask-send:disabled{opacity:.6}' +
    '.ask-err{margin:0;font-size:14px;color:#B91C1C}#awd-ask .ask-hp{position:absolute;left:-9999px}' +
    '.ask-done{padding:22px 20px 24px;outline:none}.ask-done b{display:block;font-family:Montserrat,Inter,sans-serif;font-size:20px;font-weight:800}.ask-done p{margin:6px 0 0;font-size:16px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var CHAT = '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3C6.5 3 2 6.8 2 11.5c0 2.3 1.1 4.4 2.9 5.9L4 21.5l4.600-2.100c1.100.300 2.200.500 3.400.500 5.500 0 10-3.800 10-8.400S17.500 3 12 3z"/></svg>';
  var CLOSE = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg>';
  var root = document.createElement('div'); root.id = 'awd-ask';
  root.innerHTML =
    '<div class="ask-box" id="ask-box" role="dialog" aria-label="Ask us a question" hidden>' +
      '<div class="ask-head"><b>Hi there 👋</b><span>Have a question? Enter it here. (Response will be within 12 hours.)</span></div>' +
      '<form class="ask-form" novalidate>' +
        '<label>Your question<textarea name="question" rows="3" maxlength="1500"></textarea></label>' +
        '<label>Phone number<input name="phone" type="tel" maxlength="40" autocomplete="tel"></label>' +
        '<label>Email<input name="email" type="email" maxlength="200" autocomplete="email"></label>' +
        '<label class="ask-hp" aria-hidden="true">Leave this empty<input name="company_url" tabindex="-1" autocomplete="off"></label>' +
        '<p class="ask-err" role="alert" hidden></p>' +
        '<button type="submit" class="ask-send">Submit</button>' +
      '</form>' +
      '<div class="ask-done" role="status" tabindex="-1" hidden><b>Thank you!</b><p>We\'ll be back with you within 12 hours.</p></div>' +
    '</div>' +
    '<button type="button" class="ask-hint" hidden>Have a question?</button>' +
    '<button type="button" class="ask-open" aria-controls="ask-box" aria-expanded="false" aria-label="Ask a question">' + CHAT + '</button>';
  document.body.appendChild(root);

  var $ = function (s) { return root.querySelector(s); };
  var open = $('.ask-open'), box = $('.ask-box'), form = $('.ask-form'), err = $('.ask-err'), send = $('.ask-send'), doneMsg = $('.ask-done');
  // Home page only: a "Have a question?" label pointing at the button, until the form is opened.
  var hint = $('.ask-hint');
  hint.hidden = !/^\/(index\.html)?$/.test(location.pathname);
  hint.onclick = function () { show(true); };
  function show(on) {
    hint.hidden = true;
    box.hidden = !on; open.innerHTML = on ? CLOSE : CHAT;
    open.setAttribute('aria-expanded', String(on)); open.setAttribute('aria-label', on ? 'Close' : 'Ask a question');
    if (!on) open.focus(); else if (!form.hidden) form.question.focus();
  }
  function fail(msg, field) { err.textContent = msg; err.hidden = false; if (field) field.focus(); }
  open.onclick = function () { show(box.hidden); };
  box.addEventListener('keydown', function (e) { if (e.key === 'Escape') show(false); });

  form.addEventListener('submit', function (e) {
    e.preventDefault(); err.hidden = true;
    if (form.company_url.value) return; // a robot filled the hidden box
    var q = form.question.value.trim(), phone = form.phone.value.trim(), email = form.email.value.trim();
    var digits = phone.replace(/\D/g, '').length;
    if (!q) return fail('Please enter your question.', form.question);
    if (!phone && !email) return fail('Please enter a phone number or email so we can reply.', form.phone);
    if (phone && (digits < 10 || digits > 15)) return fail('Please check the phone number. Include the area code.', form.phone);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail('Please check the email address.', form.email);
    // The CRM needs a name, business and phone; "unknown" is what it already uses (and hides) for a missing phone.
    var row = { name: 'Website visitor', business: 'Website question (' + (phone || email).slice(0, 100) + ')',
                phone: phone || 'unknown', email: email || null, source: 'Website question bubble',
                message: q + '\n\n[Asked on: ' + location.pathname.slice(0, 200) + ']' };
    send.disabled = true; send.textContent = 'Sending…';
    fetch(CRM_URL, { method: 'POST', headers: { apikey: CRM_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(row) })
      .then(function (r) { if (!r.ok) throw new Error('save failed'); form.hidden = true; doneMsg.hidden = false; doneMsg.focus(); })
      .catch(function () { send.disabled = false; send.textContent = 'Submit'; fail("That didn't send. Please try again, or call or text 832-508-0059."); });
  });
})();
