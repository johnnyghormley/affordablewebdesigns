// Y.T.Lipz card checkout (Stripe Checkout), added 2026-12-06 for the Y.T.Lipz design preview.
//
// GET  /api/yt-lipz-checkout        -> { ready, price_cents, shipping }  (the cart page shows prices from this)
// POST /api/yt-lipz-checkout        body { items: [{ s, sc, c, q }] }  -> { url } of a Stripe Checkout page
//
// The money goes to Yvonne's own Stripe account. Her key is read from the Vercel environment variable
// YTLIPZ_STRIPE_KEY (best: a RESTRICTED key with only "Checkout Sessions: Write"). It is never sent to the browser.
// Prices live HERE, on the server, so nobody can change them in their browser.

// ---- Set these when Yvonne gives her prices (in cents: $12.00 = 1200). null = checkout stays closed. ----
const PRICE_CENTS = null;            // price of one lip gloss, any shade/scent/tube
const SHIPPING = [                   // what customers can pick at checkout; empty = Stripe asks for nothing
  // { label: "Pickup in Texas City", cents: 0 },
  // { label: "Shipping (USPS)", cents: 500, address: true },
];
// ---------------------------------------------------------------------------------------------------------

const SHADES = { clear: "Clear", orange: "Orange Shimmer", pink: "Pink Shimmer", hot: "Hot Pink", red: "Red Shimmer", gold: "Gold Shimmer" };
const SCENTS = { clear: ["Tropical", "Cotton Candy"], orange: ["Honeysuckle"], pink: ["Bubblegum"], hot: ["Bubblegum"], red: ["Cherry", "Peach"], gold: ["Strawberry Lemonade"] };
const CAPS = { silvercrystal: "Silver Crystal", rosecrystal: "Rose Gold Crystal", holo: "Holographic", pearl: "Pearl Band", roseglitter: "Rose Glitter", pinkcrystal: "Pink Crystal" };
const ALLOWED_ORIGINS = ["https://awd-houston.site", "https://www.awd-houston.site"];

const key = () => (process.env.YTLIPZ_STRIPE_KEY || "").trim();
const ready = () => !!key() && Number.isInteger(PRICE_CENTS) && PRICE_CENTS > 0;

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

module.exports = async (req, res) => {
  if (req.method === "GET") {
    return send(res, 200, { ready: ready(), price_cents: ready() ? PRICE_CENTS : null, shipping: ready() ? SHIPPING.map((s) => ({ label: s.label, cents: s.cents })) : [] });
  }
  if (req.method !== "POST") return send(res, 405, { error: "method" });
  const origin = req.headers.origin || "";
  if (!ALLOWED_ORIGINS.includes(origin)) return send(res, 403, { error: "origin" });
  if (!ready()) return send(res, 503, { error: "not_ready" });

  let items;
  try { items = (await readJson(req)).items; } catch (e) { return send(res, 400, { error: "bad_json" }); }
  if (!Array.isArray(items) || !items.length || items.length > 30) return send(res, 400, { error: "empty" });

  const form = new URLSearchParams();
  form.set("mode", "payment");
  form.set("success_url", `${origin}/designs/yt-lipz/cart/?paid=1`);
  form.set("cancel_url", `${origin}/designs/yt-lipz/cart/`);
  form.set("phone_number_collection[enabled]", "true");
  form.set("billing_address_collection", "auto");
  const summary = [];
  for (const [i, it] of items.entries()) {
    const q = Math.floor(Number(it && it.q));
    if (!SHADES[it.s] || !CAPS[it.c] || !(SCENTS[it.s] || []).includes(it.sc) || !(q >= 1 && q <= 50)) return send(res, 400, { error: "item" });
    const p = `line_items[${i}]`;
    form.set(`${p}[quantity]`, String(q));
    form.set(`${p}[price_data][currency]`, "usd");
    form.set(`${p}[price_data][unit_amount]`, String(PRICE_CENTS));
    form.set(`${p}[price_data][product_data][name]`, `Y.T.Lipz Lip Gloss | ${SHADES[it.s]}`);
    form.set(`${p}[price_data][product_data][description]`, `${it.sc} scent · ${CAPS[it.c]} tube`);
    summary.push(`${q} x ${SHADES[it.s]} / ${it.sc} / ${CAPS[it.c]}`);
  }
  // Stripe metadata values max 500 chars; split the order across keys so Yvonne sees every item in the dashboard.
  let part = 0, buf = "";
  for (const line of summary) {
    if ((buf + "; " + line).length > 480) { form.set(`metadata[order_${++part}]`, buf); buf = line; } else buf = buf ? buf + "; " + line : line;
  }
  if (buf) form.set(`metadata[order_${++part}]`, buf);
  SHIPPING.forEach((s, i) => {
    const p = `shipping_options[${i}][shipping_rate_data]`;
    form.set(`${p}[type]`, "fixed_amount");
    form.set(`${p}[display_name]`, s.label);
    form.set(`${p}[fixed_amount][amount]`, String(s.cents));
    form.set(`${p}[fixed_amount][currency]`, "usd");
  });
  if (SHIPPING.some((s) => s.address)) form.set("shipping_address_collection[allowed_countries][0]", "US");

  try {
    const r = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key()}`, "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
    });
    const j = await r.json();
    if (!r.ok || !j.url) { console.error("Stripe error", r.status, j && j.error && j.error.message); return send(res, 502, { error: "stripe" }); }
    return send(res, 200, { url: j.url });
  } catch (e) {
    console.error("Stripe request failed", e && e.message);
    return send(res, 502, { error: "stripe" });
  }
};
