// Five insurance sites: "Request a Quote" form -> email, added 2027-01-01.
//
// GET  /api/insurance-quote   -> { ready }   (ready = delivery is switched on and fully set up)
// POST /api/insurance-quote   body { name, company, phone, email, work, state, crew, trucks, when, expires, need, msg, website }  -> { ok: true }
//
// Sent through Resend. This repo is public, so the delivery address is NEVER written here, in the page or in
// an error message. Everything private lives in Vercel environment variables:
//   INSQ_LIVE         "true" switches delivery on; anything else keeps it off
//   INSQ_TO           where requests are delivered
//   INSQ_FROM         sender on a domain verified in Resend, like  Insurance Website <quotes@domain>
//   INSQ_RESEND_KEY   Resend API key with sending access
// { ok: true } is returned only after Resend accepts the email. "website" is a hidden trap field.
// While delivery is off or failing, the form shows the phone number and a ready-to-send text message instead.

const crypto = require("crypto");

const SITES = {
  "trafficinsurance.net": "Traffic control insurance",
  "batchplantinsurance.com": "Mixer truck and batch plant insurance",
  "usatelecominsurance.com": "Telecom contractor insurance",
  "constructioninsurance.us": "Civil contractor insurance",
  "hydroexcavationinsurance.com": "Hydro excavation insurance"
};
const MAX_BODY = 12000;
const env = (n) => (process.env[n] || "").trim();
const ready = () => env("INSQ_LIVE") === "true" && !!env("INSQ_TO") && !!env("INSQ_FROM") && !!env("INSQ_RESEND_KEY");
const siteOf = (origin) => { const m = /^https:\/\/(?:www\.)?([a-z0-9.-]+)$/.exec(origin || ""); return m && Object.hasOwn(SITES, m[1]) ? SITES[m[1]] : ""; };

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
  const site = siteOf(req.headers.origin);
  if (!site) return send(res, 403, { error: "origin" });
  if (!/^application\/json\b/i.test(req.headers["content-type"] || "")) return send(res, 415, { error: "type" });
  if (!ready()) return send(res, 503, { error: "not_ready" });

  let b;
  try { b = await readJson(req); } catch (e) { return send(res, 400, { error: "bad_request" }); }
  if (b.website) return send(res, 400, { error: "fields" });   // trap field filled in: not sent, and not reported as sent

  const v = { msg: block(b.msg, 2000) };
  for (const k of ["name", "company", "phone", "email", "work", "state", "crew", "trucks", "when", "expires", "need"]) v[k] = line(b[k], 120);
  const digits = v.phone.replace(/\D/g, "");
  const phoneOk = digits.length === 10 || (digits.length === 11 && digits[0] === "1");
  const emailOk = /^[^\s@<>,;:"()[\]\\]+@[^\s@<>,;:"()[\]\\]+\.[A-Za-z]{2,}$/.test(v.email);
  if (v.name.length < 2 || v.company.length < 2 || !phoneOk || !emailOk || !v.work || !v.state) return send(res, 400, { error: "fields" });

  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "?";
  if (tooMany(ip)) return send(res, 429, { error: "slow_down" });

  const rows = [["Name", v.name], ["Company", v.company], ["Phone", v.phone], ["Email", v.email], ["Type of work", v.work], ["Main state", v.state],
    ["Employees", v.crew], ["Trucks", v.trucks], ["Coverage needed", v.when], ["Current policy ends", v.expires], ["What they need", v.need]].filter((r) => r[1]);
  const mail = {
    from: env("INSQ_FROM"),
    to: [env("INSQ_TO")],
    reply_to: v.email,
    subject: "Quote request: " + v.company + ", " + v.work + " in " + v.state,
    text: ["New quote request from your " + site + " website", ""].concat(rows.map((r) => r[0] + ": " + r[1]),
      v.msg ? ["", "Message:", v.msg] : [], ["", "Reply to this email to answer the customer."]).join("\n")
  };

  // Same request again (double click, retry after a dropped connection) = same key, so Resend sends it once.
  const key = "insq-" + crypto.createHash("sha256").update(JSON.stringify(mail)).digest("hex").slice(0, 40);
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST", signal: AbortSignal.timeout(8000),
      headers: { Authorization: "Bearer " + env("INSQ_RESEND_KEY"), "Content-Type": "application/json", "Idempotency-Key": key },
      body: JSON.stringify(mail)
    });
    const j = await r.json().catch(() => ({}));
    if (r.ok && j && j.id) return send(res, 200, { ok: true });
    console.error("quote email failed", r.status, String((j && j.name) || "").slice(0, 60));   // never log addresses
  } catch (e) {
    console.error("quote email failed", e && e.name);
  }
  return send(res, 502, { error: "send" });
};
