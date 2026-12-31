// Client sites on their own domains: each host serves its designs/<folder>/ files at its root.
// yt-lipz.site (Y.T.Lipz) since 2026-12-27, industrialgen.net (Industrial Gen) since 2026-12-31.
// Five insurance sites since 2026-12-31 (still previews: noindex, quote forms off until launch).
// Every other host passes through untouched.
const SITES = {
  "yt-lipz.site": "/designs/yt-lipz",
  "www.yt-lipz.site": "/designs/yt-lipz",
  "industrialgen.net": "/designs/industrial-generators",
  "www.industrialgen.net": "/designs/industrial-generators",
  "trafficinsurance.net": "/designs/traffic-control-insurance",
  "www.trafficinsurance.net": "/designs/traffic-control-insurance",
  "batchplantinsurance.com": "/designs/mixer-batch-plant-insurance",
  "www.batchplantinsurance.com": "/designs/mixer-batch-plant-insurance",
  "usatelecominsurance.com": "/designs/telecom-installation-insurance",
  "www.usatelecominsurance.com": "/designs/telecom-installation-insurance",
  "hydroexcavationinsurance.com": "/designs/hydro-excavation-insurance",
  "www.hydroexcavationinsurance.com": "/designs/hydro-excavation-insurance",
  "constructioninsurance.us": "/designs/civil-construction-insurance",
  "www.constructioninsurance.us": "/designs/civil-construction-insurance"
};

export default function middleware(request) {
  const url = new URL(request.url);
  const host = (request.headers.get("host") || "").toLowerCase();
  const folder = Object.hasOwn(SITES, host) ? SITES[host] : "";
  if (!folder) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith(folder + "/")) return;
  url.pathname = folder + url.pathname;
  return new Response(null, { headers: { "x-middleware-rewrite": url.toString() } });
}
