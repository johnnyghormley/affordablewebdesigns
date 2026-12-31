// Promising Child Learning Daycare: "Ask about an opening" form -> Ayesha's WhatsApp, added 2026-12-10.
//
// GET  /api/promising-child-ask   -> { ready }   (ready = WhatsApp sending is turned on)
// POST /api/promising-child-ask   body { name, phone, age, care, start, msg, website }  -> { ok: true }
//
// Parents just fill in the form; they never open WhatsApp and don't need it. The message is sent by
// CallMeBot (free WhatsApp API for your own number, https://www.callmebot.com/blog/free-api-whatsapp-messages/).
// Ayesha does a one-time activation on her phone and gets an API key. It lives in Vercel environment variables:
//   PCLD_CALLMEBOT_KEY   her CallMeBot API key (never sent to the browser)
//   PCLD_WHATSAPP_PHONE  her WhatsApp number in international format (default +18329185965, the daycare phone)
// Until the key is set, ready = false and the form falls back to opening a text message, like before.
// "website" is a hidden trap field: real people leave it empty, spam bots fill it in.

const ALLOWED_ORIGINS = ["https://awd-houston.site", "https://www.awd-houston.site", "https://promisingchilddaycare.com", "https://www.promisingchilddaycare.com"];
const AGES = ["", "Infant", "Toddler", "Pre-K", "School age"];
const key = () => (process.env.PCLD_CALLMEBOT_KEY || "").trim();
const phoneTo = () => (process.env.PCLD_WHATSAPP_PHONE || "+18329185965").trim();
const ready = () => !!key();

// Light flood guard per server instance: at most 5 sends per visitor IP per 10 minutes.
const hits = new Map();
function tooMany(ip) {
  const now = Date.now(), win = 10 * 60 * 1000;
  const list = (hits.get(ip) || []).filter((t) => now - t < win);
  list.push(now); hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 5;
}

function send(res, code, obj) {
  res.statusCode = code;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(obj));
}
async function readJson(req) {
  if (req.body && typeof req.body === "object") return req.body;
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
}
const clean = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "").trim().slice(0, max);

module.exports = async (req, res) => {
  if (req.method === "GET") return send(res, 200, { ready: ready() });
  if (req.method !== "POST") return send(res, 405, { error: "method" });
  if (!ALLOWED_ORIGINS.includes(req.headers.origin || "")) return send(res, 403, { error: "origin" });
  if (!ready()) return send(res, 503, { error: "not_ready" });

  let b;
  try { b = await readJson(req); } catch (e) { return send(res, 400, { error: "bad_json" }); }
  if (clean(b.website, 200)) return send(res, 200, { ok: true });          // bot filled the trap field: pretend it worked
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "?";
  if (tooMany(ip)) return send(res, 429, { error: "slow_down" });

  const name = clean(b.name, 80), phone = clean(b.phone, 30), age = clean(b.age, 20);
  const care = clean(b.care, 40), start = clean(b.start, 60), msg = clean(b.msg, 800);
  if (!name || (phone.replace(/\D/g, "").length < 7) || !AGES.includes(age)) return send(res, 400, { error: "fields" });

  const text = [
    "New request from your website form (Promising Child Learning Daycare)",
    "",
    "Name: " + name,
    "Phone: " + phone,
    age ? "Child's age: " + age : null,
    care ? "Looking for: " + care : null,
    start ? "Start: " + start : null,
    msg ? "Message: " + msg : null,
  ].filter((l) => l !== null).join("\n");

  const url = "https://api.callmebot.com/whatsapp.php?phone=" + encodeURIComponent(phoneTo()) +
    "&text=" + encodeURIComponent(text) + "&apikey=" + encodeURIComponent(key());
  try {
    const r = await fetch(url, { method: "GET" });
    const body = (await r.text()).slice(0, 2000);
    // CallMeBot answers with a short HTML page; a bad key or blocked number still comes back as HTTP 200.
    if (!r.ok || /invalid|error|not allowed|blocked|not activated/i.test(body)) {
      console.error("CallMeBot failed", r.status, body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 300));
      return send(res, 502, { error: "whatsapp" });
    }
    return send(res, 200, { ok: true });
  } catch (e) {
    console.error("CallMeBot request failed", e && e.message);
    return send(res, 502, { error: "whatsapp" });
  }
};
