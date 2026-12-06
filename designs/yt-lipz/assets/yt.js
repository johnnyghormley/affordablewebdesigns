// Y.T.Lipz free design: shared shade/tube data and drawings (realistic clear 5 mL wand tubes).
window.YT = (() => {
  // Scents per shade: from Yvonne via Johnny, 2026-12-06 (first one is the default).
  // Shades: base / dark edge / light highlight colors, shimmer speck color (null = no shimmer), label ink.
  const SHADES = [
    { key: "clear", scents: ["Tropical", "Cotton Candy"], name: "Clear", desc: "Glassy, see-through shine", base: "#EEF2EE", dark: "#B9C4BC", light: "#FFFFFF", sh: null, clear: true, ink: "#2B0E1E" },
    { key: "orange", scents: ["Honeysuckle"], name: "Orange Shimmer", desc: "Warm orange with a golden shimmer", base: "#E2691F", dark: "#7A2E06", light: "#FFAE6E", sh: "#FFE3A3", ink: "#fff" },
    { key: "pink", scents: ["Bubblegum"], name: "Pink Shimmer", desc: "Soft pink with a fine sparkle", base: "#E6A9B8", dark: "#9B5F70", light: "#FCE4EA", sh: "#FFFFFF", ink: "#2B0E1E" },
    { key: "hot", scents: ["Bubblegum"], name: "Hot Pink", desc: "Bright, glossy pink", base: "#E0307A", dark: "#8A0F42", light: "#FF8FBA", sh: null, ink: "#fff" },
    { key: "red", scents: ["Cherry", "Peach"], name: "Red Shimmer", desc: "Deep red with a rich shimmer", base: "#A3121C", dark: "#3F0408", light: "#E5525A", sh: "#FFB3A8", ink: "#fff" },
    { key: "gold", scents: ["Strawberry Lemonade"], name: "Gold Shimmer", desc: "Golden yellow that catches the light", base: "#E9BD17", dark: "#8A6502", light: "#FFF08A", sh: "#FFFFFF", ink: "#2B0E1E" }
  ];
  // Decorated cap styles, like the tubes she bought: metal colors (dark, mid, light) + finish.
  const CAPS = [
    { key: "silvercrystal", name: "Silver Crystal", m: ["#5E6368", "#BFC5CB", "#F8FAFC"], finish: "crystal" },
    { key: "rosecrystal", name: "Rose Gold Crystal", m: ["#7C4A3E", "#D39B88", "#FCE6DC"], finish: "crystal" },
    { key: "holo", name: "Holographic", m: ["#4B3A57", "#B9A7C9", "#F4EEFF"], finish: "holo" },
    { key: "pearl", name: "Pearl Band", m: ["#6E4337", "#C98F7A", "#F6D8CB"], finish: "bands" },
    { key: "roseglitter", name: "Rose Glitter", m: ["#6F3C35", "#C88577", "#F3C9BE"], finish: "glitter" },
    { key: "pinkcrystal", name: "Pink Crystal", m: ["#7E2A4C", "#D7779F", "#FFD1E3"], finish: "crystal" }
  ];
  let uidN = 0;

  // A realistic clear 5 mL wand tube: thick clear plastic bottle, gloss inside, wand, decorated cap.
  function tube(s, c, opts = {}) {
    const u = "t" + (++uidN), [m1, m2, m3] = c.m;
    const label = opts.label !== false;
    const capArt = {
      crystal: `<rect x="40" y="24" width="60" height="192" fill="url(#${u}rs)"/>`,
      bands: `<rect x="40" y="46" width="60" height="30" fill="url(#${u}rs)"/><rect x="40" y="104" width="60" height="30" fill="url(#${u}rs)"/><rect x="40" y="162" width="60" height="30" fill="url(#${u}rs)"/>
              <path d="M40 46h60M40 76h60M40 104h60M40 134h60M40 162h60M40 192h60" stroke="${m1}" stroke-opacity=".5" stroke-width="1.2"/>`,
      glitter: `<rect x="40" y="24" width="60" height="192" filter="url(#${u}cg)"/><rect x="40" y="24" width="60" height="192" filter="url(#${u}cg2)"/>`,
      holo: `<rect x="40" y="24" width="60" height="192" fill="url(#${u}holo)"/><rect x="40" y="24" width="60" height="192" filter="url(#${u}cg)" opacity=".7"/>`
    }[c.finish];
    return `<svg viewBox="0 0 140 560" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${s.name} Y.T.Lipz lip gloss in a clear tube with a ${c.name.toLowerCase()} cap">
<defs>
  <linearGradient id="${u}metal" x1="0" x2="1"><stop offset="0" stop-color="${m1}"/><stop offset=".22" stop-color="${m2}"/><stop offset=".38" stop-color="${m3}"/><stop offset=".55" stop-color="${m2}"/><stop offset=".85" stop-color="${m1}"/><stop offset="1" stop-color="${m2}"/></linearGradient>
  <linearGradient id="${u}shade" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset=".36" stop-color="#fff" stop-opacity=".42"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset=".82" stop-color="#000" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>
  <linearGradient id="${u}holo" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#F7B6D2"/><stop offset=".2" stop-color="#F9E3A0"/><stop offset=".4" stop-color="#A8E6D2"/><stop offset=".6" stop-color="#B9B3F2"/><stop offset=".8" stop-color="#F5A9C9"/><stop offset="1" stop-color="#9FD9F0"/></linearGradient>
  <radialGradient id="${u}gem" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="${m3}"/><stop offset=".7" stop-color="${m2}"/><stop offset="1" stop-color="${m1}"/></radialGradient>
  <pattern id="${u}rs" width="8.6" height="14" patternUnits="userSpaceOnUse" x="40" y="24">
    <rect width="8.6" height="14" fill="${m1}"/>
    <circle cx="4.3" cy="3.5" r="3.4" fill="url(#${u}gem)"/><circle cx="3.3" cy="2.4" r=".9" fill="#fff"/>
    <circle cx="0" cy="10.5" r="3.4" fill="url(#${u}gem)"/><circle cx="8.6" cy="10.5" r="3.4" fill="url(#${u}gem)"/><circle cx="7.6" cy="9.4" r=".9" fill="#fff"/>
  </pattern>
  <filter id="${u}cg" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="4"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 12 -6.9"/></filter>
  <filter id="${u}cg2" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="1" seed="9"/><feColorMatrix type="matrix" values="0 0 0 0 ${parseInt(m1.slice(1,3),16)/255}  0 0 0 0 ${parseInt(m1.slice(3,5),16)/255}  0 0 0 0 ${parseInt(m1.slice(5,7),16)/255}  0 0 0 10 -5.6"/></filter>
  <filter id="${u}sh" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="1" seed="${2 + s.key.length}"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 13 -7.6"/></filter>
  <linearGradient id="${u}fill" x1="0" x2="1"><stop offset="0" stop-color="${s.dark}"/><stop offset=".2" stop-color="${s.base}"/><stop offset=".36" stop-color="${s.light}"/><stop offset=".52" stop-color="${s.base}"/><stop offset=".86" stop-color="${s.dark}"/><stop offset="1" stop-color="${s.base}"/></linearGradient>
  <linearGradient id="${u}glass" x1="0" x2="1"><stop offset="0" stop-color="#9AA4AE" stop-opacity=".55"/><stop offset=".07" stop-color="#fff" stop-opacity=".95"/><stop offset=".16" stop-color="#E9EEF2" stop-opacity=".35"/><stop offset=".84" stop-color="#E9EEF2" stop-opacity=".3"/><stop offset=".94" stop-color="#8E99A4" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity=".8"/></linearGradient>
  <linearGradient id="${u}hl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".12" stop-color="#fff" stop-opacity=".85"/><stop offset=".85" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <linearGradient id="${u}base" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".5" stop-color="#D5DCE2" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity=".9"/></linearGradient>
  <linearGradient id="${u}collar" x1="0" x2="1"><stop offset="0" stop-color="#8D949B"/><stop offset=".35" stop-color="#F5F7F9"/><stop offset=".6" stop-color="#C3C9CF"/><stop offset="1" stop-color="#7D848B"/></linearGradient>
  <clipPath id="${u}cap"><path d="M40 216V34q0-10 10-10h40q10 0 10 10v182z"/></clipPath>
  <clipPath id="${u}cav"><path d="M47.5 230h45v248q0 13-13 13h-19q-13 0-13-13z"/></clipPath>
  <filter id="${u}blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
</defs>
<ellipse cx="72" cy="522" rx="40" ry="6" fill="#000" opacity=".28" filter="url(#${u}blur)"/>
<!-- bottle: thick clear plastic -->
<path d="M42 222h56v276q0 22-22 22h-12q-22 0-22-22z" fill="url(#${u}glass)" stroke="#A9B2BA" stroke-opacity=".55"/>
<!-- gloss inside -->
<g clip-path="url(#${u}cav)">
  <rect x="47" y="224" width="46" height="270" fill="url(#${u}fill)" opacity="${s.clear ? .55 : 1}"/>
  ${s.sh ? `<rect x="47" y="224" width="46" height="270" filter="url(#${u}sh)" opacity=".6"/>` : ""}
  ${s.clear ? `<rect x="66" y="222" width="8" height="200" fill="#DCE2E6" opacity=".9"/><rect x="63" y="420" width="14" height="60" rx="7" fill="#E9ECEE"/>` : `<rect x="66" y="222" width="8" height="200" fill="#000" opacity=".07"/>`}
  <rect x="47" y="230" width="46" height="7" fill="#fff" opacity=".3"/>
</g>
<!-- glass reflections -->
<rect x="44.5" y="228" width="3.5" height="266" rx="1.7" fill="url(#${u}hl)" opacity=".95"/>
<rect x="55" y="238" width="4" height="240" rx="2" fill="url(#${u}hl)" opacity=".55"/>
<rect x="61" y="250" width="1.5" height="200" rx=".7" fill="url(#${u}hl)" opacity=".35"/>
<rect x="92.5" y="234" width="2" height="254" rx="1" fill="url(#${u}hl)" opacity=".6"/>
<path d="M45 490q2 24 24 26h4q-22-4-24-26z" fill="#fff" opacity=".6"/>
<rect x="44" y="487" width="52" height="30" rx="14" fill="url(#${u}base)" opacity=".5"/>
${label ? `<text x="0" y="0" transform="translate(76 362) rotate(-90)" text-anchor="middle" font-family="Oleo Script, cursive" font-weight="700" font-size="25" fill="${s.ink}" opacity=".92">Y.T.Lipz</text>` : ""}
<!-- collar -->
<rect x="42" y="212" width="56" height="12" fill="url(#${u}collar)"/>
<!-- cap -->
<g clip-path="url(#${u}cap)">
  <rect x="40" y="24" width="60" height="192" fill="url(#${u}metal)"/>
  ${capArt}
  <rect x="40" y="24" width="60" height="192" fill="url(#${u}shade)"/>
  <rect x="52" y="28" width="5" height="184" fill="#fff" opacity=".28"/>
  <g fill="#fff">
    <path d="M55 58l1.2 4 4 1.2-4 1.2-1.2 4-1.2-4-4-1.2 4-1.2z"/>
    <path d="M86 116l.9 3 3 .9-3 .9-.9 3-.9-3-3-.9 3-.9z" opacity=".85"/>
    <path d="M60 172l1.4 4.6 4.6 1.4-4.6 1.4-1.4 4.6-1.4-4.6-4.6-1.4 4.6-1.4z"/>
    <path d="M80 40l.7 2.3 2.3.7-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7z" opacity=".8"/>
    <circle cx="48" cy="96" r="1.1" opacity=".9"/><circle cx="74" cy="148" r=".9" opacity=".8"/><circle cx="92" cy="196" r="1" opacity=".85"/>
  </g>
</g>
<path d="M40 216V34q0-10 10-10h40q10 0 10 10v182" fill="none" stroke="${m1}" stroke-opacity=".6"/>
<ellipse cx="70" cy="27" rx="27" ry="2.4" fill="#fff" opacity=".55"/>
</svg>`;
  }

  // A gloss swatch smear for the main image.
  function smear(s) {
    const u = "s" + (++uidN);
    return `<svg class="smear" viewBox="0 0 260 110" aria-hidden="true">
<defs>
  <linearGradient id="${u}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.light}"/><stop offset=".45" stop-color="${s.base}"/><stop offset="1" stop-color="${s.dark}"/></linearGradient>
  <filter id="${u}sh" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="7"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 13 -7.8"/></filter>
  <clipPath id="${u}c"><path d="M8 66C50 46 150 36 250 42c6 6 0 16-14 20-70 14-150 22-224 16-8-1-10-8-4-12z"/></clipPath>
  <filter id="${u}b" x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>
</defs>
<path d="M14 74C56 56 150 48 250 54c4 6-2 14-16 18-70 12-150 18-218 12-8-1-8-6-2-10z" fill="#000" opacity=".12" filter="url(#${u}b)"/>
<path d="M8 66C50 46 150 36 250 42c6 6 0 16-14 20-70 14-150 22-224 16-8-1-10-8-4-12z" fill="url(#${u}g)" opacity="${s.clear ? .45 : 1}" stroke="${s.clear ? "#C9D2CF" : "none"}"/>
<g clip-path="url(#${u}c)">${s.sh ? `<rect width="260" height="110" filter="url(#${u}sh)" opacity=".7"/>` : ""}</g>
<path d="M40 56C100 46 180 42 238 46" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".8"/>
<path d="M70 70C120 68 180 62 226 58" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".4"/>
</svg>`;
  }


  // "Cherry or Peach" style text for a shade's scents.
  const scentText = (s) => s.scents.join(" or ");

  // Cart (2026-12-06): saved in this browser only (localStorage). Items: { s: shade key, sc: scent, c: cap key, q }.
  const CART_KEY = "ytlipz-cart";
  const cart = {
    get() { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; } },
    save(items) { localStorage.setItem(CART_KEY, JSON.stringify(items.filter((x) => x.q > 0))); badge(); },
    add(it) {
      const items = cart.get(), m = items.find((x) => x.s === it.s && x.sc === it.sc && x.c === it.c);
      if (m) m.q = Math.min(50, m.q + it.q); else items.push(it);
      cart.save(items);
    },
    count() { return cart.get().reduce((n, x) => n + x.q, 0); },
    clear() { cart.save([]); },
    // Items with their shade and cap objects (drops anything that no longer exists).
    lines() { return cart.get().map((x) => ({ ...x, shade: SHADES.find((v) => v.key === x.s), cap: CAPS.find((v) => v.key === x.c) })).filter((x) => x.shade && x.cap); }
  };
  const lineText = (x) => `${x.q} x ${x.shade.name}, ${x.sc} scent, ${x.cap.name} tube`;
  function badge() {
    const n = cart.count();
    document.querySelectorAll(".cart-count").forEach((b) => { b.textContent = n; b.hidden = !n; });
  }
  function toast(html) {
    let t = document.getElementById("ytToast");
    if (!t) { t = document.createElement("div"); t.id = "ytToast"; t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.innerHTML = html; t.classList.add("show");
    clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove("show"), 4200);
  }
  window.addEventListener("storage", (e) => { if (e.key === CART_KEY) badge(); });
  const $ = (id) => document.getElementById(id);
  // mobile menu
  document.addEventListener("DOMContentLoaded", () => {
    const b = $("menuBtn"), m = $("menu");
    if (b && m) b.onclick = () => { const open = !m.classList.contains("open"); m.classList.toggle("open", open); b.setAttribute("aria-expanded", open); };
    const y = $("yr"); if (y) y.textContent = new Date().getFullYear();
    badge();
  });
  return { SHADES, CAPS, tube, smear, scentText, cart, lineText, toast, $ };
})();
