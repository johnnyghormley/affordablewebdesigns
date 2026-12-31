// Industrial Gen: "Request a Quote" form -> email, added 2026-12-29.
//
// GET  /api/industrial-gen-inquiry   -> { ready }   (ready = delivery is switched on and fully set up)
// POST /api/industrial-gen-inquiry   body { name, company, phone, email, type, size, fuel, condition, volts,
//                                          industry, when, state, location, msg, website }  -> { ok: true }
//
// Sent through Resend. This repo is public, so the delivery address is NEVER written here, in the page or in
// an error message. Everything private lives in Vercel environment variables:
//   IGEN_INQUIRY_LIVE   "true" switches delivery on; anything else keeps it off
//   IGEN_INQUIRY_TO     where inquiries are delivered
//   IGEN_INQUIRY_FROM   sender on a domain verified in Resend, like  Industrial Gen Website <inquiries@domain>
//   IGEN_RESEND_KEY     Resend API key with sending access
// { ok: true } is returned only after Resend accepts the email. "website" is a hidden trap field.

const crypto = require("crypto");

const ALLOWED_ORIGINS = ["https://awd-houston.site", "https://www.awd-houston.site", "https://industrialgen.net", "https://www.industrialgen.net"];
const MAX_BODY = 12000;
const env = (n) => (process.env[n] || "").trim();
const ready = () => env("IGEN_INQUIRY_LIVE") === "true" && !!env("IGEN_INQUIRY_TO") && !!env("IGEN_INQUIRY_FROM") && !!env("IGEN_RESEND_KEY");

// The form's choices, exactly as shown on the page.
const CHOICES = {
  type: ["Diesel standby", "Natural gas standby", "Prime or continuous power", "Not sure"],
  size: ["Under 50 kW", "50 to 100 kW", "101 to 250 kW", "251 to 500 kW", "501 to 1,000 kW", "1,001 to 2,000 kW", "Over 2,000 kW", "Not sure"],
  fuel: ["Diesel", "Natural gas", "No preference"],
  condition: ["New", "Used", "Rebuilt", "No preference"],
  volts: ["120/240 V, single phase", "120/208 V, three phase", "277/480 V, three phase", "Other", "Not sure"],
  industry: ["Construction", "Data center or telecom", "Healthcare", "Oil and gas", "Manufacturing or industrial", "Commercial building or facility", "Government or utility", "Agriculture", "Marine", "Other"],
  state: ["Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware", "District of Columbia", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Puerto Rico", "Rhode Island", "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming", "Other US territory"],
  when: ["Immediately", "Within 30 days", "1 to 3 months", "More than 3 months", "Planning or budgeting"]
};

// Flood guard per server instance: 5 inquiries per visitor and 40 in total per 10 minutes.
const WIN = 10 * 60 * 1000;
const hits = new Map();
let all = [];
function tooMany(ip) {
  const now = Date.now();
  all = all.filter((t) => now - t < WIN);
  const list = (hits.get(ip) || []).filter((t) => now - t < WIN);
  if (list.length >= 5 || all.length >= 40) return true;
  if (hits.size > 5000) hits.clear();
  list.push(now); all.push(now); hits.set(ip, list);
  return false;
}

function send(res, code, obj) {
  res.statusCode = code;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(obj));
}
async function readJson(req) {
  let b = req.body;
  if (b === undefined) {
    const chunks = []; let size = 0;
    for await (const c of req) { size += c.length; if (size > MAX_BODY) throw new Error("size"); chunks.push(c); }
    b = Buffer.concat(chunks).toString("utf8");
  }
  if (Buffer.isBuffer(b)) b = b.toString("utf8");
  if (typeof b === "string") { if (b.length > MAX_BODY) throw new Error("size"); b = JSON.parse(b); }
  if (!b || typeof b !== "object" || Array.isArray(b)) throw new Error("shape");
  return b;
}
const text = (v) => (typeof v === "string" ? v : "");
const line = (v, max) => text(v).replace(/[\u0000-\u001F\u007F\u2028\u2029]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
const block = (v, max) => text(v).replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, " ").trim().slice(0, max);

module.exports = async (req, res) => {
  if (req.method === "GET") return send(res, 200, { ready: ready() });
  if (req.method !== "POST") return send(res, 405, { error: "method" });
  if (!ALLOWED_ORIGINS.includes(req.headers.origin || "")) return send(res, 403, { error: "origin" });
  if (!/^application\/json\b/i.test(req.headers["content-type"] || "")) return send(res, 415, { error: "type" });
  if (!ready()) return send(res, 503, { error: "not_ready" });

  let b;
  try { b = await readJson(req); } catch (e) { return send(res, 400, { error: "bad_request" }); }
  if (b.website) return send(res, 400, { error: "fields" });   // trap field filled in: not sent, and not reported as sent

  const v = {
    name: line(b.name, 80), company: line(b.company, 100), phone: line(b.phone, 30), email: line(b.email, 120),
    location: line(b.location, 100), msg: block(b.msg, 1500)
  };
  for (const k of Object.keys(CHOICES)) {
    v[k] = line(b[k], 80);
    if (v[k] && !CHOICES[k].includes(v[k])) return send(res, 400, { error: "fields" });
  }
  const digits = v.phone.replace(/\D/g, "");
  const phoneOk = digits.length === 10 || (digits.length === 11 && digits[0] === "1");
  const emailOk = !v.email || /^[^\s@<>,;:"()[\]\\]+@[^\s@<>,;:"()[\]\\]+\.[A-Za-z]{2,}$/.test(v.email);
  if (v.name.length < 2 || !phoneOk || !emailOk || !v.type || !v.state) return send(res, 400, { error: "fields" });

  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "?";
  if (tooMany(ip)) return send(res, 429, { error: "slow_down" });

  const rows = [["Name", v.name], ["Company", v.company], ["Phone", v.phone], ["Email", v.email || "Not given"], ["Generator type", v.type],
    ["Size", v.size], ["Fuel", v.fuel], ["Condition", v.condition], ["Voltage and phase", v.volts], ["Industry", v.industry],
    ["Date required", v.when], ["Project state", v.state], ["Project city", v.location]].filter((r) => r[1]);
  const mail = {
    from: env("IGEN_INQUIRY_FROM"),
    to: [env("IGEN_INQUIRY_TO")],
    subject: "Generator inquiry: " + v.type + " in " + v.state + " (" + v.name + ")",
    text: ["New inquiry from the Industrial Gen website", ""].concat(rows.map((r) => r[0] + ": " + r[1]),
      v.msg ? ["", "Additional requirements:", v.msg] : [],
      ["", "The website told this customer to expect a phone call or email within 24 to 48 hours.",
        v.email ? "Reply to this email to answer the customer." : "No email was given. Please call the customer."]).join("\n")
  };
  if (v.email) mail.reply_to = v.email;

  // Same inquiry again (double click, retry after a dropped connection) = same key, so Resend sends it once.
  const key = "igen-" + crypto.createHash("sha256").update(JSON.stringify(mail)).digest("hex").slice(0, 40);
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST", signal: AbortSignal.timeout(8000),
      headers: { Authorization: "Bearer " + env("IGEN_RESEND_KEY"), "Content-Type": "application/json", "Idempotency-Key": key },
      body: JSON.stringify(mail)
    });
    const j = await r.json().catch(() => ({}));
    if (r.ok && j && j.id) return send(res, 200, { ok: true });
    console.error("inquiry email failed", r.status, String((j && j.name) || "").slice(0, 60));   // never log addresses
  } catch (e) {
    console.error("inquiry email failed", e && e.name);
  }
  return send(res, 502, { error: "send" });
};
