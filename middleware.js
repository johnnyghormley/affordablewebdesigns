// yt-lipz.site (Y.T.Lipz's own domain, 2026-12-27) serves the files in designs/yt-lipz/ at its root.
// Every other host passes through untouched.
const HOSTS = ["yt-lipz.site", "www.yt-lipz.site"];

export default function middleware(request) {
  const url = new URL(request.url);
  const host = (request.headers.get("host") || "").toLowerCase();
  if (!HOSTS.includes(host)) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/designs/yt-lipz/")) return;
  url.pathname = "/designs/yt-lipz" + url.pathname;
  return new Response(null, { headers: { "x-middleware-rewrite": url.toString() } });
}
