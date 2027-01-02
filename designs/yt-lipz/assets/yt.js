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
    { key: "gold", scents: ["Strawberry Lemonade"], name: "Gold Shimmer", desc: "Golden yellow that catches the light", base: "#E9BD17", dark: "#8A6502", light: "#FFF08A", sh: "#FFFFFF", ink: "#2B0E1E" },
    { key: "taffy", scents: ["Strawberry Lemonade"], name: "Taffy Red", desc: "Rosy red with a shimmer", base: "#C42B45", dark: "#6E0F22", light: "#F0788A", sh: "#FFD0D6", ink: "#fff" },
    { key: "fuchsia", scents: ["Strawberry Cheesecake"], name: "Fuchsia Shimmer", desc: "Vivid berry fuchsia that sparkles", base: "#B5105F", dark: "#5C0430", light: "#EC5A9E", sh: "#FFC2E0", ink: "#fff" },
    { key: "brown", scents: ["Peach"], name: "Brown", desc: "Warm caramel brown, glossy and smooth", base: "#94561C", dark: "#4A2606", light: "#CF9455", sh: null, ink: "#fff" },
    { key: "green", scents: ["Cotton Candy"], name: "Green Shimmer", desc: "Bright green with a shimmer", base: "#1F8A3B", dark: "#07431A", light: "#6FD183", sh: "#E4FFC9", ink: "#fff" },
    { key: "blue", scents: ["Bubblegum"], name: "Blue Shimmer", desc: "Deep blue with a shimmer", base: "#1D4FB8", dark: "#08215C", light: "#6E98EC", sh: "#D6E6FF", ink: "#fff" },
    { key: "purple", scents: ["Cherry"], name: "Purple Shimmer", desc: "Rich purple with a shimmer", base: "#6B25A8", dark: "#300A55", light: "#AE74E0", sh: "#EBD6FF", ink: "#fff" }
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
  // Sizes and prices: from Yvonne via Johnny (CRM note, 2026-12-06). p = [no charms, with charms] in cents.
  // The checkout function (api/yt-lipz-checkout.js) has the same table; the server's copy is the one that charges.
  const SIZES = [
    { key: "2.5ml", name: "2.5 mL mini tube", short: "2.5 mL", kind: "mini", p: [899, 1199] },
    { key: "3ml", name: "3 mL wand tube", short: "3 mL", kind: "wand", p: [899, 1199] },
    { key: "5ml", name: "5 mL wand tube", short: "5 mL", kind: "wand", p: [1199, 1499] },
    { key: "8ml", name: "8 mL squeeze tube", short: "8 mL", kind: "squeeze", p: [799, 1099] },
    { key: "8c", name: "8 mL clear tube", short: "8 mL clear", kind: "clear", p: [899, 1199] },
    { key: "roll", name: "Roll-on", short: "Roll-on", kind: "roll", p: [899, 1199] }
  ];
  // 2.5 mL minis use Made by Valencia's product photos (2027-01-02): img/mini/<shade>-mini|tube|lips.jpg.
  const IMG = new URL("../img/mini/", document.currentScript.src).href;
  const mini = (s) => `<svg viewBox="0 0 140 560" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${s.name} 2.5 mL mini lip gloss tube"><image href="${IMG}${s.key}-mini.jpg" x="0" y="106" width="140" height="348" style="mix-blend-mode:multiply"/></svg>`;
  const size = (k) => SIZES.find((z) => z.key === k);
  const price = (k, ch) => { const z = size(k); return z ? z.p[ch ? 1 : 0] : 0; };
  const money = (c) => "$" + (c / 100).toFixed(2);
  const FROM = Math.min(...SIZES.map((z) => z.p[0]));
  let uidN = 0;

  // Little clay charms floating in the gloss (Made by Valencia charms are non-toxic clay pieces).
  function charms(x, y, w, h) {
    const cols = ["#FF7BAC", "#FFD45C", "#7FD3F7", "#B59CFF", "#FFFFFF", "#8EE3B0"];
    const heart = (cx, cy, r, f) => `<path d="M${cx} ${cy + r}c-${r * 1.6}-${r * 1.1}-${r * 1.6}-${r * 2.3}-${r * .55}-${r * 2.3}c${r * .35} 0 ${r * .55} .2 ${r * .55} .5c0-.3 .2-.5 ${r * .55}-.5c${r * 1.05} 0 ${r * 1.05} ${r * 1.2}-${r * .55} ${r * 2.3}z" fill="${f}"/>`;
    const star = (cx, cy, r, f) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; d += (i ? "L" : "M") + (cx + rr * Math.cos(a)).toFixed(1) + " " + (cy + rr * Math.sin(a)).toFixed(1); } return `<path d="${d}z" fill="${f}"/>`; };
    const spots = [[.3, .12, "h"], [.7, .25, "s"], [.35, .42, "c"], [.68, .55, "h"], [.3, .7, "s"], [.66, .84, "c"], [.45, .93, "h"]];
    return `<g stroke="#000" stroke-opacity=".12" stroke-width=".6">${spots.map(([fx, fy, t], i) => {
      const cx = x + fx * w, cy = y + fy * h, r = Math.min(w, h) * .13, f = cols[i % cols.length];
      return t === "h" ? heart(cx, cy - r, r * .9, f) : t === "s" ? star(cx, cy, r * 1.05, f) : `<circle cx="${cx}" cy="${cy}" r="${r * .8}" fill="${f}"/><circle cx="${cx - r * .25}" cy="${cy - r * .25}" r="${r * .22}" fill="#fff" opacity=".7" stroke="none"/>`;
    }).join("")}</g>`;
  }

  // Draw the right container for a size: wand tube (with cap style), squeeze tube or roll-on.
  function art(s, z, c, opts = {}) {
    const k = (size(z) || size("5ml")).kind;
    if (k === "mini") return mini(s);
    return k === "squeeze" ? squeeze(s, opts) : k === "roll" ? rollon(s, opts) : k === "clear" ? tube(s, CAPS[0], { ...opts, plainCap: true }) : tube(s, c || CAPS[1], opts);
  }

  // A clear squeeze tube standing on its cap (her pink-capped squeeze tubes).
  function squeeze(s, opts = {}) {
    const u = "q" + (++uidN), label = opts.label !== false;
    return `<svg viewBox="0 0 140 560" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${s.name} Y.T.Lipz lip gloss in a clear squeeze tube">
<defs>
  <linearGradient id="${u}fill" x1="0" x2="1"><stop offset="0" stop-color="${s.dark}"/><stop offset=".25" stop-color="${s.base}"/><stop offset=".4" stop-color="${s.light}"/><stop offset=".6" stop-color="${s.base}"/><stop offset="1" stop-color="${s.dark}"/></linearGradient>
  <linearGradient id="${u}cap" x1="0" x2="1"><stop offset="0" stop-color="#B63D74"/><stop offset=".3" stop-color="#F59AC2"/><stop offset=".45" stop-color="#FFD3E6"/><stop offset=".7" stop-color="#E86BA3"/><stop offset="1" stop-color="#A3305F"/></linearGradient>
  <linearGradient id="${u}hl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".15" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <filter id="${u}sh" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="1" seed="5"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 13 -7.6"/></filter>
  <clipPath id="${u}body"><path d="M26 58h88l-14 370H40z"/></clipPath>
  <filter id="${u}blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
</defs>
<ellipse cx="70" cy="528" rx="38" ry="6" fill="#000" opacity=".28" filter="url(#${u}blur)"/>
<g clip-path="url(#${u}body)">
  <rect x="20" y="58" width="100" height="380" fill="#EEF3F5" opacity=".55"/>
  <path d="M28 120q42 14 84 0V430H28z" fill="url(#${u}fill)" opacity="${s.clear ? .5 : 1}"/>
  ${s.sh ? `<path d="M28 120q42 14 84 0V430H28z" filter="url(#${u}sh)" opacity=".55"/>` : ""}
  ${opts.charms ? charms(36, 150, 68, 250) : ""}
  <rect x="34" y="62" width="6" height="360" fill="url(#${u}hl)" opacity=".9"/>
  <rect x="98" y="70" width="3" height="340" fill="url(#${u}hl)" opacity=".5"/>
</g>
<path d="M26 58h88l-14 370H40z" fill="none" stroke="#A9B2BA" stroke-opacity=".7"/>
<rect x="22" y="40" width="96" height="22" rx="3" fill="#E9EEF1" stroke="#B8C1C8" stroke-opacity=".8"/>
<path d="M28 46v10M36 46v10M44 46v10M52 46v10M60 46v10M68 46v10M76 46v10M84 46v10M92 46v10M100 46v10M108 46v10" stroke="#B8C1C8" stroke-width="1.4"/>
${label ? `<text transform="translate(76 282) rotate(-90)" text-anchor="middle" font-family="Oleo Script, cursive" font-weight="700" font-size="28" fill="${s.ink}" opacity=".92">Y.T.Lipz</text>` : ""}
<rect x="38" y="426" width="64" height="12" fill="#D9DFE3"/>
<path d="M34 438h72v78q0 8-8 8H42q-8 0-8-8z" fill="url(#${u}cap)"/>
<path d="M42 444v74M98 444v74" stroke="#fff" stroke-opacity=".3" stroke-width="2"/>
</svg>`;
  }

  // A clear glass roll-on bottle with a metal ball and a rose gold cap.
  function rollon(s, opts = {}) {
    const u = "r" + (++uidN), label = opts.label !== false;
    return `<svg viewBox="0 0 140 560" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${s.name} Y.T.Lipz roll-on lip gloss">
<defs>
  <linearGradient id="${u}fill" x1="0" x2="1"><stop offset="0" stop-color="${s.dark}"/><stop offset=".25" stop-color="${s.base}"/><stop offset=".4" stop-color="${s.light}"/><stop offset=".6" stop-color="${s.base}"/><stop offset="1" stop-color="${s.dark}"/></linearGradient>
  <linearGradient id="${u}cap" x1="0" x2="1"><stop offset="0" stop-color="#7C4A3E"/><stop offset=".25" stop-color="#D39B88"/><stop offset=".42" stop-color="#FCE6DC"/><stop offset=".6" stop-color="#D39B88"/><stop offset="1" stop-color="#7C4A3E"/></linearGradient>
  <linearGradient id="${u}hl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".15" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <radialGradient id="${u}ball" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#C9CED3"/><stop offset="1" stop-color="#6E757C"/></radialGradient>
  <filter id="${u}sh" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="1" seed="6"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 13 -7.6"/></filter>
  <clipPath id="${u}cav"><path d="M44 262h52v226q0 14-14 14H58q-14 0-14-14z"/></clipPath>
  <filter id="${u}blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
</defs>
<ellipse cx="70" cy="524" rx="40" ry="6" fill="#000" opacity=".28" filter="url(#${u}blur)"/>
<path d="M36 252h68v246q0 22-22 22H58q-22 0-22-22z" fill="#EEF3F5" fill-opacity=".5" stroke="#A9B2BA" stroke-opacity=".7"/>
<g clip-path="url(#${u}cav)">
  <rect x="44" y="270" width="52" height="240" fill="url(#${u}fill)" opacity="${s.clear ? .5 : 1}"/>
  ${s.sh ? `<rect x="44" y="270" width="52" height="240" filter="url(#${u}sh)" opacity=".55"/>` : ""}
  ${opts.charms ? charms(48, 300, 44, 190) : ""}
</g>
<rect x="40" y="262" width="5" height="236" rx="2.5" fill="url(#${u}hl)" opacity=".95"/>
<rect x="92" y="268" width="3" height="226" rx="1.5" fill="url(#${u}hl)" opacity=".55"/>
${label ? `<text transform="translate(74 392) rotate(-90)" text-anchor="middle" font-family="Oleo Script, cursive" font-weight="700" font-size="24" fill="${s.ink}" opacity=".92">Y.T.Lipz</text>` : ""}
<rect x="44" y="236" width="52" height="18" fill="#E6EBEE" stroke="#B8C1C8" stroke-opacity=".8"/>
<circle cx="70" cy="232" r="13" fill="url(#${u}ball)"/>
<path d="M40 74q0-10 10-10h40q10 0 10 10v148H40z" fill="url(#${u}cap)" transform="translate(0 -24)"/>
<path d="M52 44v150" stroke="#fff" stroke-opacity=".35" stroke-width="5"/>
</svg>`;
  }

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
    return `<svg viewBox="0 0 140 560" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${s.name} Y.T.Lipz lip gloss in a clear tube with a ${opts.plainCap ? "clear" : c.name.toLowerCase()} cap">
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
  ${opts.charms ? charms(50, 250, 40, 225) : ""}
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
${opts.plainCap ? `<rect x="43" y="132" width="54" height="80" rx="5" fill="url(#${u}glass)" stroke="#A9B2BA" stroke-opacity=".7"/><rect x="66" y="156" width="8" height="56" fill="#DCE2E6" opacity=".9"/><rect x="49" y="138" width="4" height="68" rx="2" fill="#fff" opacity=".8"/></svg>` : `<g clip-path="url(#${u}cap)">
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
</svg>`}`;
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

  // Cart (2026-12-06): saved in this browser only (localStorage).
  // Items: { s: shade key, sc: scent, z: size key, ch: 0/1 charms, c: cap key ("" for squeeze tubes and roll-ons), q }.
  const CART_KEY = "ytlipz-cart";
  const cart = {
    // Only items that still make sense (old carts from before sizes existed are dropped, so list positions stay right).
    get() {
      let v; try { v = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { v = []; }
      return v.filter((x) => x && SHADES.some((s) => s.key === x.s) && size(x.z) && (size(x.z).kind !== "wand" || CAPS.some((c) => c.key === x.c)));
    },
    save(items) { localStorage.setItem(CART_KEY, JSON.stringify(items.filter((x) => x.q > 0))); badge(); },
    add(it) {
      const items = cart.get(), m = items.find((x) => x.s === it.s && x.sc === it.sc && x.c === it.c && x.z === it.z && x.ch === it.ch);
      if (m) m.q = Math.min(50, m.q + it.q); else items.push(it);
      cart.save(items);
    },
    count() { return cart.get().reduce((n, x) => n + x.q, 0); },
    clear() { cart.save([]); },
    // Items with their shade, size and cap objects and price (drops anything that no longer exists, e.g. old carts without a size).
    lines() {
      return cart.get().map((x) => ({ ...x, shade: SHADES.find((v) => v.key === x.s), size: size(x.z), cap: CAPS.find((v) => v.key === x.c) || null, each: price(x.z, x.ch) }))
        .filter((x) => x.shade && x.size && (x.size.kind !== "wand" || x.cap));
    }
  };
  const lineText = (x) => `${x.size.name}${x.ch ? " with charms" : ""} · ${x.sc} scent${x.cap ? " · " + x.cap.name + " cap" : ""}`;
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
    // her own domain is the live site, so the AWD preview bar is left off there
    if (/(^|\.)yt-lipz\.site$/.test(location.hostname)) document.querySelectorAll(".preview").forEach((e) => e.remove());
    const b = $("menuBtn"), m = $("menu");
    if (b && m) b.onclick = () => { const open = !m.classList.contains("open"); m.classList.toggle("open", open); b.setAttribute("aria-expanded", open); };
    const y = $("yr"); if (y) y.textContent = new Date().getFullYear();
    badge();
  });
  return { IMG, SHADES, CAPS, SIZES, size, price, money, FROM, tube, squeeze, rollon, art, smear, scentText, cart, lineText, toast, $ };
})();
