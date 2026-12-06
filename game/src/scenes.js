// scenes.js — the painted world.
//
// One job: draw. Each scene is a layered SVG painting (gradients, soft
// glows, a whisper of turbulence grain, animated rain, sea and firelight)
// built from game state, so the cabinet really opens, the mat really lifts,
// and the great lamp really burns when Elias lights it. The keeper is one
// reusable figure; render.js walks him between stand points.

const DEFS = `
<defs>
  <linearGradient id="skyNight" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#0b1e3a"/><stop offset=".55" stop-color="#14335e"/><stop offset="1" stop-color="#1d4a73"/>
  </linearGradient>
  <linearGradient id="seaNight" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#17456e"/><stop offset="1" stop-color="#081c33"/>
  </linearGradient>
  <linearGradient id="wallLamp" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#274b63"/><stop offset="1" stop-color="#162f42"/>
  </linearGradient>
  <linearGradient id="wallCot" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#6b4a2f"/><stop offset="1" stop-color="#4a3018"/>
  </linearGradient>
  <linearGradient id="floorWood" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#7a5230"/><stop offset="1" stop-color="#4c2f16"/>
  </linearGradient>
  <radialGradient id="lampGlow" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#fff6cf" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd873" stop-opacity=".55"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="fireGlow" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#ffd98a" stop-opacity=".9"/><stop offset="1" stop-color="#ff7b2e" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="vignette" cx=".5" cy=".42" r=".85">
    <stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/>
  </radialGradient>
  <linearGradient id="dawnSky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#2b3a6e"/><stop offset=".45" stop-color="#8a5a8e"/><stop offset=".75" stop-color="#e8836b"/><stop offset="1" stop-color="#f7b267"/>
  </linearGradient>
  <linearGradient id="beamGrad" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#fff3b0" stop-opacity=".75"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/>
  </linearGradient>
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .05 0"/></filter>
  <filter id="soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="6"/></filter>
</defs>`;

function rain(n, w) {
  let s = '<g class="rain" stroke="#bcd7f2" stroke-width="2" stroke-linecap="round" opacity=".5">';
  for (let i = 0; i < n; i++) {
    const x = (i * 173) % w, y = (i * 97) % 500;
    s += `<line x1="${x}" y1="${y}" x2="${x - 7}" y2="${y + 26}" style="animation-delay:${(i % 7) * 0.13}s"/>`;
  }
  return s + '</g>';
}

function waves(y, color, cls) {
  let d = `M-40 ${y}`;
  for (let x = -40; x < 1360; x += 80) d += ` q 20 -12 40 0 q 20 12 40 0`;
  return `<path class="${cls}" d="${d}" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;
}

function ship(x, y, scale, lit) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <path d="M-90 20 L90 20 L70 44 L-66 44 Z" fill="#101c2c"/>
    <rect x="-58" y="-6" width="86" height="26" fill="#1a2c42"/>
    <rect x="8" y="-30" width="16" height="26" fill="#22364f"/>
    <rect x="-44" y="-24" width="30" height="18" fill="#22364f"/>
    ${[-46, -30, -14, 2, 18, 34, 50].map((wx) => `<rect x="${wx}" y="2" width="7" height="6" fill="#ffd873"/>`).join('')}
    <circle cx="16" cy="-36" r="4" fill="#fff3b0"/>
    ${lit ? '<path d="M-120 48 q60 10 120 2" stroke="#9fd4ff" stroke-width="4" fill="none" opacity=".7"/>' : ''}
  </g>`;
}

/** The keeper figure, drawn facing right; flip with scaleX(-1) to face left. */
export function keeperSVG() {
  return `<g id="keeperFigure">
    <ellipse cx="0" cy="4" rx="34" ry="7" fill="#000" opacity=".35"/>
    <g class="leg leg-l"><path d="M-8 -64 L-10 -8 L-18 -2 L-2 -2 L-2 -64 Z" fill="#3a3f4a"/><path d="M-20 -6 h20 v6 h-22 z" fill="#241a12"/></g>
    <g class="leg leg-r"><path d="M6 -64 L10 -8 L18 -2 L4 -2 L2 -64 Z" fill="#31363f"/><path d="M2 -6 h20 v6 h-22 z" fill="#241a12"/></g>
    <path d="M-24 -148 Q-28 -70 -20 -58 L22 -58 Q28 -80 24 -148 Q12 -160 0 -160 Q-14 -160 -24 -148 Z" fill="#d9a441"/>
    <path d="M-24 -148 Q-28 -70 -20 -58 L-6 -58 L-8 -156 Q-18 -156 -24 -148Z" fill="#c2912f"/>
    <rect x="-23" y="-96" width="46" height="9" fill="#5e3d16"/><rect x="-4" y="-96" width="10" height="9" fill="#e8b64c"/>
    <path d="M-24 -140 Q-38 -104 -30 -78 L-18 -80 Q-22 -108 -16 -134 Z" fill="#c2912f"/>
    <g class="arm-lantern"><path d="M22 -140 Q38 -112 34 -86 L22 -84 Q20 -110 15 -134 Z" fill="#d9a441"/>
      <g transform="translate(36 -78)"><circle r="26" fill="url(#lampGlow)"/><rect x="-8" y="-12" width="16" height="22" rx="3" fill="#2c2c34"/><rect x="-5" y="-9" width="10" height="15" fill="#ffd873"/><path d="M-5 -12 q5 -8 10 0" stroke="#2c2c34" stroke-width="3" fill="none"/></g>
    </g>
    <circle cx="0" cy="-172" r="17" fill="#e8b98d"/>
    <path d="M-13 -164 Q-16 -140 0 -134 Q16 -140 13 -164 Q8 -152 0 -152 Q-8 -152 -13 -164Z" fill="#e9e4da"/>
    <circle cx="6" cy="-174" r="2.2" fill="#2b2118"/><path d="M2 -166 q5 3 9 0" stroke="#8a5a3b" stroke-width="2" fill="none"/>
    <path d="M-22 -186 Q0 -202 24 -186 L28 -178 Q0 -188 -26 -178 Z" fill="#33424f"/>
    <path d="M-13 -186 Q-12 -200 0 -201 Q13 -200 14 -186 Q0 -192 -13 -186Z" fill="#3e5263"/>
  </g>`;
}

function lampRoom(s) {
  const f = s.flags, t = s.taken;
  const lit = f.lampLit;
  return `
  <rect width="1280" height="720" fill="url(#wallLamp)"/>
  ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M0 ${90 + i * 80} H1280" stroke="#0f2436" stroke-width="3" opacity=".5"/>`).join('')}
  ${[180, 430, 850, 1100].map((x) => `<circle cx="${x}" cy="60" r="5" fill="#0f2436"/>`).join('')}
  <rect y="560" width="1280" height="160" fill="url(#floorWood)"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${i * 180 - 60} 720 L${i * 160} 560" stroke="#3a2410" stroke-width="4"/>`).join('')}
  <ellipse cx="640" cy="600" rx="330" ry="46" fill="#ffcf7d" opacity="${lit ? '.34' : '.13'}"/>
  <!-- storm window -->
  <g><path d="M1000 390 V180 Q1000 110 1115 110 Q1230 110 1230 180 V390 Z" fill="url(#skyNight)" stroke="#0e2233" stroke-width="10"/>
    <rect x="1008" y="250" width="214" height="132" fill="url(#seaNight)"/>
    ${ship(1115, 300, 0.55, lit)}
    <path d="M1115 112 V388 M1002 250 H1228" stroke="#0e2233" stroke-width="8"/>
    ${rain(14, 220).replace('class="rain"', 'class="rain" transform="translate(1005 120)"')}
    ${lit ? '<path d="M1005 150 L1230 210 L1230 260 L1005 220 Z" fill="url(#beamGrad)" opacity=".5"/>' : ''}
  </g>
  <!-- cabinet -->
  <g>
    <rect x="60" y="170" width="170" height="250" rx="8" fill="#3d2c1c" stroke="#241708" stroke-width="6"/>
    ${f.cabinetOpen ? `<rect x="72" y="182" width="146" height="226" fill="#1d130a"/>
      <path d="M72 300 H218" stroke="#3d2c1c" stroke-width="8"/>
      ${!t.oil ? '<g transform="translate(105 235)"><rect x="-14" y="-26" width="28" height="52" rx="4" fill="#7a8b99" stroke="#3c4a55" stroke-width="3"/><path d="M14 -26 l16 -10 v10 h-16z" fill="#aebfca"/><rect x="-8" y="-12" width="16" height="20" fill="#e8b64c"/></g>' : ''}
      ${!t.matches ? '<g transform="translate(178 322)"><rect x="-22" y="-12" width="44" height="24" rx="3" fill="#b5462e" stroke="#5e2113" stroke-width="3"/><path d="M-12 0 h24" stroke="#f3d9a4" stroke-width="3"/></g>' : ''}
      <path d="M230 182 L268 210 V390 L230 408 Z" fill="#4a3620" stroke="#241708" stroke-width="5"/>`
    : `<rect x="76" y="186" width="138" height="218" rx="5" fill="#4a3620" stroke="#241708" stroke-width="4"/>
      <path d="M145 186 V404" stroke="#241708" stroke-width="4"/>
      <circle cx="145" cy="300" r="13" fill="#c9a227" stroke="#6e5510" stroke-width="3"/><rect x="141" y="300" width="8" height="14" fill="#6e5510"/>
      ${f.cabinetUnlocked ? '<circle cx="145" cy="262" r="7" fill="#7dd87d"/>' : ''}`}
    <text x="145" y="160" text-anchor="middle" font-size="17" fill="#cfe3f2" font-family="Georgia,serif">SUPPLIES</text>
  </g>
  <!-- desk: logbook + radio -->
  <g>
    <rect x="120" y="490" width="380" height="20" fill="#5e3d1e"/><rect x="140" y="510" width="18" height="60" fill="#4a2f14"/><rect x="462" y="510" width="18" height="60" fill="#4a2f14"/>
    <g transform="translate(235 455)"><path d="M-70 30 Q-35 18 0 30 Q35 18 70 30 V-12 Q35 -24 0 -12 Q-35 -24 -70 -12 Z" fill="#f4ecd8" stroke="#8a7a55" stroke-width="3"/><path d="M0 -12 V30" stroke="#8a7a55" stroke-width="3"/>${[-58, -44, -30].map((x) => `<path d="M${x} -4 h24 M${x} 6 h24 M${x} 16 h18" stroke="#7a6a4a" stroke-width="2.5"/>`).join('')}${[10, 24, 38].map((x) => `<path d="M${x} -4 h24 M${x} 6 h24 M${x} 16 h18" stroke="#7a6a4a" stroke-width="2.5"/>`).join('')}</g>
    <g transform="translate(420 405)"><rect x="-70" y="-45" width="140" height="92" rx="10" fill="#6b4a2f" stroke="#3a2410" stroke-width="4"/><circle cx="-34" cy="0" r="22" fill="#2c1c0e"/><circle cx="-34" cy="0" r="15" fill="#c9a227"/><rect x="8" y="-26" width="48" height="26" rx="4" fill="#f4ecd8"/><path d="M14 -13 h36" stroke="#b5462e" stroke-width="3"/><circle cx="18" cy="20" r="8" fill="#2c1c0e"/><circle cx="44" cy="20" r="8" fill="#2c1c0e"/><path d="M60 -45 L92 -96" stroke="#2c1c0e" stroke-width="4"/><circle cx="93" cy="-98" r="4" fill="#c9a227"/><circle cx="-56" cy="-32" r="4" fill="#7dd87d" class="radio-light"/></g>
  </g>
  <!-- telescope -->
  <g transform="translate(950 480)"><path d="M0 0 L-34 82 M0 0 L34 82 M0 0 L2 84" stroke="#3a2a16" stroke-width="7"/><g transform="rotate(-31)"><rect x="-78" y="-13" width="156" height="26" rx="12" fill="#c9a227" stroke="#6e5510" stroke-width="3"/><rect x="58" y="-9" width="26" height="18" fill="#8a6d1f"/><circle cx="86" cy="0" r="8" fill="#9fd4ff"/></g></g>
  <!-- the great lamp & lens -->
  <g>
    ${lit ? '<circle cx="640" cy="235" r="240" fill="url(#lampGlow)"/><g class="beam-sweep"><path d="M640 235 L1280 150 L1280 320 Z" fill="url(#beamGrad)" opacity=".55"/><path d="M640 235 L0 150 L0 320 Z" fill="url(#beamGrad)" opacity=".35"/></g>' : ''}
    <path d="M560 520 L575 350 H705 L720 520 Z" fill="#8a6d1f" stroke="#4a3a0e" stroke-width="5"/>
    <rect x="540" y="512" width="200" height="18" rx="6" fill="#6e5510"/>
    <circle cx="640" cy="440" r="26" fill="#f4ecd8" stroke="#4a3a0e" stroke-width="4"/><path d="M640 440 L${f.lampFilled ? '658 426' : '626 452'}" stroke="#b5462e" stroke-width="4"/>
    <text x="640" y="492" text-anchor="middle" font-size="15" fill="#f4ecd8" font-family="Georgia,serif">${f.lampFilled ? 'FULL' : 'EMPTY'}</text>
    <circle cx="640" cy="235" r="112" fill="none" stroke="#c9a227" stroke-width="12"/>
    <circle cx="640" cy="235" r="96" fill="${lit ? '#fff3b0' : f.lensClean ? '#bfe3f2' : '#7d97a8'}" opacity="${lit ? '.95' : '.75'}"/>
    ${[78, 58, 38].map((r) => `<circle cx="640" cy="235" r="${r}" fill="none" stroke="#5b7d8f" stroke-width="5" opacity=".8"/>`).join('')}
    ${[-60, -30, 0, 30, 60].map((dx) => `<path d="M${640 + dx} 145 V325" stroke="#5b7d8f" stroke-width="4" opacity=".7"/>`).join('')}
    ${!f.lensClean && !lit ? '<ellipse cx="600" cy="200" rx="55" ry="30" fill="#d8e6ee" opacity=".45"/><ellipse cx="690" cy="270" rx="45" ry="24" fill="#d8e6ee" opacity=".4"/>' : ''}
    ${lit ? '<circle cx="640" cy="235" r="34" fill="#fffbe8"/><circle cx="640" cy="235" r="18" fill="#ffffff"/>' : '<circle cx="640" cy="235" r="16" fill="#3c4a55"/>'}
    <path d="M640 123 V100 M560 160 L545 140 M720 160 L735 140" stroke="#c9a227" stroke-width="8"/>
  </g>
  <!-- stairs hatch -->
  <g><rect x="40" y="600" width="200" height="110" fill="#101c2c" stroke="#0a1420" stroke-width="5"/>${[0, 1, 2, 3].map((i) => `<path d="M${55 + i * 8} ${700 - i * 22} h${150 - i * 16}" stroke="#5e3d1e" stroke-width="9"/>`).join('')}<path d="M48 596 L232 640" stroke="#c9a227" stroke-width="6"/></g>
  <g transform="translate(858 66)"><circle r="26" fill="#f4ecd8" stroke="#6e5510" stroke-width="4"/><path d="M0 0 L-12 12" stroke="#b5462e" stroke-width="3"/><text y="44" text-anchor="middle" font-size="13" fill="#cfe3f2" font-family="Georgia,serif">BAROMETER</text></g>
  ${rain(10, 1280)}`;
}

function cottage(s) {
  const f = s.flags, t = s.taken;
  return `
  <rect width="1280" height="720" fill="url(#wallCot)"/>
  <rect y="560" width="1280" height="160" fill="url(#floorWood)"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${i * 180 - 60} 720 L${i * 160} 560" stroke="#33200e" stroke-width="4"/>`).join('')}
  <rect x="0" y="70" width="1280" height="26" fill="#3a2410"/>
  <path d="M0 340 H1280" stroke="#3a2410" stroke-width="6" opacity=".55"/>
  <!-- back window with rain and curtains -->
  <g><rect x="390" y="150" width="190" height="170" fill="#14335e" stroke="#2c1c0e" stroke-width="8"/><path d="M485 150 V320 M390 235 H580" stroke="#2c1c0e" stroke-width="6"/>${rain(6, 170).replace('class="rain"', 'class="rain" transform="translate(395 155) scale(.9)"')}<path d="M390 150 q30 60 12 120 l-12 0z M580 150 q-30 60 -12 120 l12 0z" fill="#8e3b2e"/><circle cx="660" cy="200" r="20" fill="#dfe9ef" stroke="#7d97a8" stroke-width="3"/><circle cx="710" cy="200" r="15" fill="#dfe9ef" stroke="#7d97a8" stroke-width="3"/><circle cx="685" cy="245" r="12" fill="#dfe9ef" stroke="#7d97a8" stroke-width="3"/></g>
  <ellipse cx="640" cy="610" rx="300" ry="52" fill="#8e3b2e" opacity=".85"/><ellipse cx="640" cy="610" rx="240" ry="38" fill="#a84a38"/>
  <!-- fireplace -->
  <g>
    <circle cx="180" cy="430" r="170" fill="url(#fireGlow)" opacity=".8"/>
    <path d="M70 560 V330 Q180 290 290 330 V560 Z" fill="#5a4632" stroke="#33241a" stroke-width="6"/>
    <path d="M105 560 V390 Q180 360 255 390 V560 Z" fill="#1d130a"/>
    <g class="flames"><path d="M128 548 Q140 440 162 492 Q176 420 192 478 Q206 448 214 548 Q172 572 128 548Z" fill="#ff8c3b"/><path d="M148 550 Q160 480 176 512 Q188 478 196 550 Q172 564 148 550Z" fill="#ffd873"/><path d="M164 552 Q174 512 182 532 Q188 518 190 552 Q177 560 164 552Z" fill="#fff3b0"/></g>
    <path d="M122 552 h118" stroke="#3a2410" stroke-width="13"/>
    <g transform="translate(238 508) scale(.85)"><path d="M-26 18 h52 l-6 -30 h-40z" fill="#3c4a55"/><path d="M26 2 q18 4 12 16" stroke="#3c4a55" stroke-width="5" fill="none"/><path d="M-16 -12 q16 -12 32 0" stroke="#2c363f" stroke-width="5" fill="none"/></g>
  </g>
  <!-- stairs up -->
  <g><path d="M20 300 L200 120 V300 Z" fill="#241708"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${30 + i * 34} ${292 - i * 34} h40" stroke="#7a5230" stroke-width="10"/>`).join('')}<path d="M24 296 L196 124" stroke="#c9a227" stroke-width="5"/><text x="110" y="108" text-anchor="middle" font-size="16" fill="#f4ecd8" font-family="Georgia,serif">TO THE LAMP</text></g>
  <!-- cat -->
  <g transform="translate(318 600) scale(1.12)">
    <ellipse rx="62" ry="26" fill="#c96f2e"/><ellipse cx="-30" cy="-12" rx="26" ry="20" fill="#d97f3a"/>
    <path d="M-48 -26 l-6 -14 l14 8 M-16 -28 l2 -15 l10 11" fill="#d97f3a"/>
    <circle cx="-38" cy="-14" r="3" fill="#2b2118"/><circle cx="-22" cy="-14" r="3" fill="#2b2118"/>
    <path d="M55 4 q26 -8 22 -26" stroke="#c96f2e" stroke-width="9" fill="none" class="cat-tail"/>
    ${f.catFed ? '<text x="-30" y="-52" font-size="22" fill="#ff9db0">♥ ♥</text><text x="8" y="-30" font-size="15" fill="#f4ecd8" font-family="Georgia,serif">purrrr…</text>' : '<text x="-30" y="-52" font-size="16" fill="#f4ecd8" font-family="Georgia,serif">mrrp.</text>'}
  </g>
  <!-- table + photograph -->
  <g>
    <rect x="520" y="470" width="280" height="18" fill="#5e3d1e"/><rect x="545" y="488" width="16" height="74" fill="#4a2f14"/><rect x="760" y="488" width="16" height="74" fill="#4a2f14"/>
    <g transform="translate(655 425)"><rect x="-55" y="-45" width="110" height="90" rx="6" fill="#c9a227" stroke="#6e5510" stroke-width="4"/><rect x="-44" y="-34" width="88" height="68" fill="#9fd4ff"/><circle cx="-12" cy="-8" r="13" fill="#e8b98d"/><path d="M-26 -20 q14 -14 28 0 q-4 -16 -14 -16 q-11 0 -14 16z" fill="#5e3d16"/><path d="M-26 34 q4 -24 14 -26 q10 2 14 26z" fill="#b5462e"/><path d="M20 20 q14 -8 24 0" stroke="#ffffff" stroke-width="4" fill="none"/><circle cx="28" cy="-22" r="8" fill="#fff3b0"/></g>
    <g transform="translate(575 455)"><ellipse rx="26" ry="12" fill="#7d97a8"/><path d="M-24 -2 q24 -16 48 0" fill="#9db8c9"/></g>
  </g>
  <!-- shelf + cloth -->
  <g><rect x="940" y="255" width="260" height="14" fill="#5e3d1e"/><rect x="960" y="269" width="12" height="26" fill="#4a2f14"/><rect x="1168" y="269" width="12" height="26" fill="#4a2f14"/>
    <rect x="960" y="222" width="26" height="33" fill="#7d97a8"/><rect x="992" y="228" width="20" height="27" fill="#b5462e"/>
    ${!t.cloth ? '<g transform="translate(1065 238)"><path d="M-52 14 c14 -10 24 2 38 0 s24 -2 34 2 v14 c-10 6 -20 2 -34 4 s-24 -2 -38 0z" fill="#dfe9ef" stroke="#7d97a8" stroke-width="3"/></g>' : ''}
    <circle cx="1150" cy="240" r="15" fill="none" stroke="#c9a227" stroke-width="5"/>
  </g>
  <!-- cupboard + sardine -->
  <g><rect x="960" y="360" width="220" height="190" rx="8" fill="#4a3620" stroke="#241708" stroke-width="6"/><path d="M1070 360 V550 M960 455 H1180" stroke="#241708" stroke-width="4"/><circle cx="1056" cy="408" r="6" fill="#c9a227"/><circle cx="1084" cy="408" r="6" fill="#c9a227"/>
    ${!t.sardine ? '<g transform="translate(1060 340)"><rect x="-38" y="-14" width="76" height="26" rx="5" fill="#c9a227" stroke="#6e5510" stroke-width="3"/><ellipse rx="14" ry="6" fill="#5b7d8f"/></g>' : ''}
  </g>
  <!-- doormat + key -->
  <g>
    <rect x="780" y="592" width="200" height="52" rx="8" fill="#6b4a2f" stroke="#3a2410" stroke-width="4"/>
    <path d="M795 608 h170 M795 624 h170" stroke="#4a3018" stroke-width="4"/>
    ${f.matLifted ? '<path d="M780 592 L850 556 L880 592 Z" fill="#7d5a38" stroke="#3a2410" stroke-width="3"/>' : ''}
    ${f.matLifted && !t.key ? '<g transform="translate(880 588)"><circle cx="-16" cy="0" r="9" fill="none" stroke="#e8b64c" stroke-width="5"/><path d="M-7 0 h30 M16 0 v8 M23 0 v6" stroke="#e8b64c" stroke-width="5" stroke-linecap="round"/><circle cx="4" cy="-12" r="3" fill="#fff3b0" class="glint"/></g>' : ''}
  </g>
  <!-- door -->
  <g><rect x="1150" y="300" width="120" height="320" fill="#3a2410" stroke="#1d130a" stroke-width="6"/><rect x="1172" y="326" width="76" height="90" fill="#14335e"/><path d="M1210 326 V416 M1172 371 H1248" stroke="#1d130a" stroke-width="5"/>${rain(4, 70).replace('class="rain"', 'class="rain" transform="translate(1175 330) scale(.8)"')}<circle cx="1168" cy="470" r="8" fill="#c9a227"/></g>
  <circle cx="640" cy="120" r="60" fill="url(#lampGlow)" opacity=".55"/><g transform="translate(640 118)"><rect x="-14" y="-18" width="28" height="36" rx="5" fill="#2c2c34"/><rect x="-9" y="-13" width="18" height="24" fill="#ffd873"/></g>`;
}

function dock(s) {
  const f = s.flags, t = s.taken;
  const lit = f.lampLit;
  return `
  <rect width="1280" height="720" fill="url(#skyNight)"/>
  <circle cx="1060" cy="90" r="34" fill="#e9eef5" opacity=".9"/><ellipse cx="1020" cy="84" rx="90" ry="24" fill="#0b1e3a" opacity=".75"/>
  <rect y="330" width="1280" height="230" fill="url(#seaNight)"/>
  ${waves(370, '#5b9bd5', 'wave-a')}${waves(420, '#3f7fb8', 'wave-b')}${waves(480, '#2c649c', 'wave-a')}
  ${ship(1030, 330, 0.95, lit)}
  <!-- lighthouse tower -->
  <g>
    <path d="M250 560 L285 210 H365 L400 560 Z" fill="#d8dde2"/>
    <path d="M262 440 L388 440 L396 520 L254 520 Z" fill="#b5462e"/><path d="M274 320 L376 320 L382 390 L268 390 Z" fill="#b5462e"/>
    <rect x="278" y="180" width="94" height="34" fill="#22364f"/><circle cx="325" cy="197" r="14" fill="${lit ? '#fff3b0' : '#5b7d8f'}"/>
    <path d="M270 180 Q325 140 380 180 Z" fill="#101c2c"/>
    ${lit ? '<circle cx="325" cy="197" r="90" fill="url(#lampGlow)"/><g class="beam-sweep" style="transform-origin:325px 197px"><path d="M325 197 L1280 90 L1280 300 Z" fill="url(#beamGrad)" opacity=".6"/></g>' : ''}
  </g>
  <!-- cottage -->
  <g><rect x="50" y="400" width="190" height="160" fill="#4a3018"/><path d="M36 402 L145 340 L254 402 Z" fill="#2c1c0e"/><rect x="86" y="430" width="52" height="52" fill="#ffd873"/><path d="M112 430 V482 M86 456 H138" stroke="#2c1c0e" stroke-width="5"/><rect x="160" y="440" width="58" height="120" fill="#3a2410"/><circle cx="172" cy="505" r="6" fill="#c9a227"/></g>
  <!-- dock -->
  <path d="M0 720 V575 L1280 560 V720 Z" fill="#5e452a"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<path d="M${i * 150} 720 L${i * 145 + 20} 568" stroke="#3a2a16" stroke-width="5"/>`).join('')}
  <ellipse cx="700" cy="640" rx="180" ry="18" fill="#9fd4ff" opacity=".22"/>
  ${[520, 740, 960].map((x) => `<rect x="${x}" y="500" width="22" height="90" fill="#3a2a16"/><path d="M${x} 512 q60 16 120 4" stroke="#8a7a55" stroke-width="5" fill="none"/>`).join('')}
  <!-- boat -->
  <g transform="translate(390 585)"><path d="M-150 0 L150 0 L118 42 L-118 42 Z" fill="#7a4a26" stroke="#3a2410" stroke-width="5"/><path d="M-150 0 h300" stroke="#c9a227" stroke-width="6"/><rect x="-70" y="-8" width="140" height="10" fill="#5e3d1e"/><path d="M30 -6 L86 -34" stroke="#8a6d1f" stroke-width="6"/></g>
  <!-- flagpole -->
  <g><rect x="586" y="240" width="9" height="330" fill="#2c363f"/><circle cx="590" cy="234" r="8" fill="#c9a227"/><path class="flag" d="M595 246 q34 8 52 0 q-6 16 0 30 q-26 6 -52 0z" fill="#b5462e"/></g>
  <!-- gull -->
  <g transform="translate(725 468)"><rect x="-8" y="18" width="16" height="60" fill="#3a2a16"/><ellipse rx="34" ry="20" fill="#eef2f5"/><circle cx="26" cy="-14" r="13" fill="#ffffff"/><path d="M38 -14 l20 4 l-20 6z" fill="#e8a33d"/><circle cx="29" cy="-16" r="2.6" fill="#12262f"/><path d="M-30 -4 q-16 -10 -26 -2 q12 10 26 8z" fill="#c9d4dc"/></g>
  <!-- rocks + shell -->
  <g><path d="M980 690 L1010 600 L1080 575 L1150 600 L1220 585 L1260 690 Z" fill="#2c363f"/><path d="M1010 600 L1080 575 L1120 620 L1050 645 Z" fill="#3c4a55"/><path d="M1150 600 L1220 585 L1240 640 L1170 650 Z" fill="#3c4a55"/>
  ${!t.shell ? '<g transform="translate(1095 618)"><path d="M0 -14 c12 2 19 11 18 21 c-1 9 -8 15 -18 15 s-17 -6 -18 -15 c-1 -10 6 -19 18 -21z" fill="#f2c4ce" stroke="#b97a8a" stroke-width="3"/><circle r="4" fill="#e8a7b8"/><circle cx="16" cy="-14" r="3" fill="#fff3b0" class="glint"/></g>' : ''}
  ${waves(690, '#9fd4ff', 'wave-b')}</g>
  ${rain(16, 1280)}`;
}

/** Dawn painting for the win screen. */
export function winSVG() {
  return `<svg viewBox="0 0 1280 720" class="win-art" role="img" aria-label="Dawn over a calm sea; the lighthouse beam fades as the SS Meridian sails safely away">
  ${DEFS}
  <rect width="1280" height="720" fill="url(#dawnSky)"/>
  <circle cx="1095" cy="385" r="62" fill="#ffd98a"/><circle cx="1095" cy="385" r="110" fill="url(#lampGlow)"/>
  <rect y="440" width="1280" height="280" fill="#2c5a7d"/>
  <path d="M1015 720 L1072 450 H1112 L1180 720 Z" fill="#ffd98a" opacity=".35"/>
  ${waves(500, '#7db8d9', 'wave-a')}${waves(570, '#5b9bd5', 'wave-b')}
  <g><path d="M150 720 L190 300 H285 L325 720 Z" fill="#e8dde2"/><path d="M168 520 L308 520 L318 620 L158 620 Z" fill="#b5462e"/><path d="M180 390 L296 390 L302 460 L174 460 Z" fill="#b5462e"/><rect x="186" y="262" width="104" height="40" fill="#22364f"/><circle cx="238" cy="282" r="17" fill="#fff3b0"/><path d="M178 262 Q238 214 298 262 Z" fill="#101c2c"/><path d="M238 282 L1020 400 L1020 480 Z" fill="url(#beamGrad)" opacity=".4"/></g>
  ${ship(1085, 505, 1.05, true)}
  <g stroke="#2b2118" stroke-width="4" fill="none"><path d="M480 180 q12 -10 24 0 q12 -10 24 0"/><path d="M560 140 q10 -8 20 0 q10 -8 20 0"/><path d="M1060 160 q12 -10 24 0 q12 -10 24 0"/></g>
  <path d="M0 720 V640 L1280 630 V720 Z" fill="#3a2a16"/>
  <g transform="translate(255 645) scale(.9)">${keeperSVG()}</g>
  <rect width="1280" height="720" fill="url(#vignette)"/>
</svg>`;
}

/** Full stage SVG for the current scene (keeper group included, positioned by render.js). */
export function stageSVG(s) {
  const body = s.scene === 'lamp' ? lampRoom(s) : s.scene === 'cottage' ? cottage(s) : dock(s);
  return `<svg id="stage" viewBox="0 0 1280 720" role="img" aria-label="Painted scene: ${s.scene}">
  ${DEFS}
  ${body}
  <g id="keeper"></g>
  <g id="hotspotLayer"></g>
  <rect width="1280" height="720" filter="url(#grain)" opacity=".5" pointer-events="none"/>
  <rect width="1280" height="720" fill="url(#vignette)" pointer-events="none"/>
</svg>`;
}
