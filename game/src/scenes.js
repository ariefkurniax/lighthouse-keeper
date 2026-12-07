// scenes.js — the painted world.
//
// One job: draw. Each scene is a layered SVG painting built from game
// state, so the cabinet really opens, the mat really lifts, the flags fly
// in the order Elias hoisted them, and the lamp really burns. The storm
// is painted from state too: rain thickens, the barometer falls, the
// Meridian creeps closer. The keeper is one figure with poses; render.js
// walks him between stand points.

import { stormLevel, beamOnShip, flagsCorrect, BEAM_ON_SHIP, FLASHES_TO_WIN } from './puzzles.js';

const DEFS = `
<defs>
  <linearGradient id="skyNight" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#0b1e3a"/><stop offset=".55" stop-color="#14335e"/><stop offset="1" stop-color="#1d4a73"/>
  </linearGradient>
  <linearGradient id="seaNight" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#1a4d78"/><stop offset=".4" stop-color="#123a5e"/><stop offset="1" stop-color="#081c33"/>
  </linearGradient>
  <linearGradient id="wallLamp" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#2b526e"/><stop offset=".6" stop-color="#1f3f57"/><stop offset="1" stop-color="#142c3f"/>
  </linearGradient>
  <linearGradient id="wallCot" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#75522f"/><stop offset="1" stop-color="#4a3018"/>
  </linearGradient>
  <linearGradient id="floorWood" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#855c33"/><stop offset="1" stop-color="#4c2f16"/>
  </linearGradient>
  <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#f0cd6b"/><stop offset=".5" stop-color="#c9a227"/><stop offset="1" stop-color="#8a6d1f"/>
  </linearGradient>
  <linearGradient id="cabWood" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#54381e"/><stop offset=".5" stop-color="#6b4a2a"/><stop offset="1" stop-color="#452c14"/>
  </linearGradient>
  <radialGradient id="lampGlow" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#fff6cf" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd873" stop-opacity=".55"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="fireGlow" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#ffd98a" stop-opacity=".9"/><stop offset="1" stop-color="#ff7b2e" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="moonGlow" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#eef4fb" stop-opacity=".85"/><stop offset="1" stop-color="#eef4fb" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="vignette" cx=".5" cy=".42" r=".85">
    <stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/>
  </radialGradient>
  <linearGradient id="dawnSky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#2b3a6e"/><stop offset=".4" stop-color="#7a5588"/><stop offset=".72" stop-color="#e8836b"/><stop offset="1" stop-color="#f7b267"/>
  </linearGradient>
  <linearGradient id="beamGrad" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#fff3b0" stop-opacity=".8"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="beamGradL" x1="1" y1="0" x2="0" y2="0">
    <stop offset="0" stop-color="#fff3b0" stop-opacity=".55"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/>
  </linearGradient>
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .05 0"/></filter>
  <filter id="soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="soft2" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="14"/></filter>
</defs>`;

function rain(n, w) {
  let s = '<g class="rain" stroke="#bcd7f2" stroke-width="2" stroke-linecap="round" opacity=".5">';
  for (let i = 0; i < n; i++) {
    const x = (i * 173) % w, y = (i * 97) % 500;
    s += `<line x1="${x}" y1="${y}" x2="${x - 7}" y2="${y + 26}" style="animation-delay:${(i % 7) * 0.13}s"/>`;
  }
  return s + '</g>';
}

/** Rain running down window glass: beaded streaks inside a pane. */
function glassRain(x, y, w, h, n) {
  let s = `<g class="glass-rain" stroke="#cfe6f7" stroke-width="2.4" stroke-linecap="round" fill="none">`;
  for (let i = 0; i < n; i++) {
    const sx = x + ((i * 53) % (w - 16)) + 8, sy = y + ((i * 37) % 40);
    const len = 34 + ((i * 29) % 60);
    s += `<path d="M${sx} ${sy} q-3 ${len / 2} -1 ${len}" opacity="${0.35 + (i % 4) * 0.14}" style="animation-delay:${(i % 6) * 0.4}s"/>`;
    s += `<circle cx="${sx - 1}" cy="${sy + len + 3}" r="2.2" fill="#cfe6f7" stroke="none" opacity=".7"/>`;
  }
  return s + '</g>';
}

function waves(y, color, cls) {
  let d = `M-40 ${y}`;
  for (let x = -40; x < 1360; x += 80) d += ` q 20 -12 40 0 q 20 12 40 0`;
  return `<path class="${cls}" d="${d}" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;
}

/** Whitecap foam arcs scattered on the sea surface. */
function whitecaps(n, y0, y1, seed = 0) {
  let s = '<g fill="none" stroke="#dff1ff" stroke-linecap="round">';
  for (let i = 0; i < n; i++) {
    const x = ((i * 211 + seed * 67) % 1240) + 20, y = y0 + ((i * 41) % Math.max(10, y1 - y0));
    const wdt = 18 + ((i * 13) % 26);
    s += `<path d="M${x} ${y} q ${wdt / 2} ${-6 - (i % 3) * 2} ${wdt} 0" stroke-width="${2 + (i % 3)}" opacity="${0.35 + (i % 4) * 0.13}"/>`;
  }
  return s + '</g>';
}

/** Wavy wood-grain strokes inside a rectangle. */
function grain(x, y, w, h, n, color = '#2c1c0e') {
  let s = `<g fill="none" stroke="${color}" stroke-width="2" opacity=".35">`;
  for (let i = 0; i < n; i++) {
    const gx = x + 10 + ((i * 37) % Math.max(12, w - 20));
    s += `<path d="M${gx} ${y + 6} q ${4 - (i % 3) * 4} ${h / 3} 0 ${(h * 2) / 3} q ${-3 + (i % 2) * 5} ${h / 6} 1 ${h / 3 - 6}"/>`;
  }
  return s + '</g>';
}

function ship(x, y, scale, lit) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <path d="M-90 20 L90 20 L70 44 L-66 44 Z" fill="#0d1826"/>
    <path d="M-90 20 L90 20 L84 30 L-80 30 Z" fill="#16263c"/>
    <rect x="-58" y="-6" width="86" height="26" fill="#1a2c42"/>
    <rect x="8" y="-30" width="16" height="26" fill="#22364f"/>
    <rect x="-44" y="-24" width="30" height="18" fill="#22364f"/>
    <path d="M-66 20 V-34 M66 20 V-22" stroke="#2c4258" stroke-width="3"/>
    ${[-46, -30, -14, 2, 18, 34, 50].map((wx) => `<rect x="${wx}" y="2" width="7" height="6" fill="#ffd873"/>`).join('')}
    <circle cx="16" cy="-36" r="4" fill="#fff3b0"/><circle cx="-66" cy="-38" r="3" fill="#ff9d7a"/>
    ${lit ? '<path d="M-120 48 q60 10 120 2" stroke="#9fd4ff" stroke-width="4" fill="none" opacity=".7"/>' : ''}
  </g>
  <g opacity=".4">${[-40, -16, 8, 32].map((dx, i) => `<path d="M${x + dx * scale} ${y + 50 * scale} v${8 + i * 3}" stroke="#ffd873" stroke-width="3" stroke-linecap="round" opacity="${0.4 - i * 0.07}"/>`).join('')}</g>`;
}

/** One signal pennant; flying pennants wave, rail pennants hang still.
 *  The wave animation lives on an inner group: a CSS transform would
 *  override the outer group's translate attribute. */
export function pennant(id, x, y, w, h, flying = false) {
  const shapes = {
    flagBlue: `<path d="M0 0 H${w} L${w - 12} ${h / 2} L${w} ${h} H0 Z" fill="#2f6fb8" stroke="#173d66" stroke-width="2"/>`,
    flagWhite: `<path d="M0 0 H${w} V${h} H0 Z" fill="#f4ecd8" stroke="#8a7a55" stroke-width="2"/><path d="M4 4 H${w - 4} V${h - 4} H4 Z" fill="none" stroke="#b9a678" stroke-width="1.6"/>`,
    flagRed: `<path d="M0 0 H${w} L0 ${h} Z" fill="#b5462e" stroke="#5e2113" stroke-width="2"/>`,
    flagYellow: `<path d="M0 0 H${w} L0 ${h} Z" fill="#e8b64c" stroke="#6e5510" stroke-width="2"/>`,
  };
  const inner = flying ? `<g class="flying-flag">${shapes[id] || ''}</g>` : (shapes[id] || '');
  return `<g transform="translate(${x} ${y})">${inner}</g>`;
}

/** The keeper figure, drawn facing right; flip with scaleX(-1) to face left.
 *  Poses: idle (lantern in hand), pour (oil can raised, oil streaming),
 *  light (match struck toward the burner), signal (hand on the halyard),
 *  wave (win-screen greeting). */
export function keeperSVG(pose = 'idle') {
  const lantern = (x, y) => `<g transform="translate(${x} ${y})"><circle r="30" fill="url(#lampGlow)"/><rect x="-8" y="-12" width="16" height="22" rx="3" fill="#2c2c34"/><rect x="-5" y="-9" width="10" height="15" fill="#ffd873"/><path d="M-5 -12 q5 -8 10 0" stroke="#2c2c34" stroke-width="3" fill="none"/></g>`;
  const armDown = `<path d="M-24 -140 Q-38 -104 -30 -78 L-18 -80 Q-22 -108 -16 -134 Z" fill="#c2912f"/>`;
  let rightArm = '';
  if (pose === 'pour') {
    rightArm = `<g class="arm-pour"><path d="M20 -142 Q44 -196 52 -226 L64 -220 Q56 -184 34 -134 Z" fill="#d9a441"/>
      <g transform="translate(60 -240) rotate(-38) scale(1.18)"><rect x="-13" y="-24" width="26" height="48" rx="4" fill="#7a8b99" stroke="#3c4a55" stroke-width="3"/><path d="M13 -24 l17 -11 v11 h-17z" fill="#aebfca"/><rect x="-7" y="-11" width="14" height="19" fill="#e8b64c"/></g>
      <path d="M78 -224 q4 42 2 84" stroke="#f0cd6b" stroke-width="11" fill="none" stroke-linecap="round" opacity=".28"/><path class="oil-stream" d="M78 -224 q4 42 2 84" stroke="#ffd873" stroke-width="6.5" fill="none" stroke-linecap="round" stroke-dasharray="9 5"/></g>`;
  } else if (pose === 'light') {
    rightArm = `<g class="arm-light"><path d="M20 -142 Q42 -188 54 -208 L64 -200 Q54 -170 34 -134 Z" fill="#d9a441"/>
      <g transform="translate(62 -214)"><circle r="24" fill="url(#lampGlow)"/><path d="M0 6 L-3 -8" stroke="#8a5a3b" stroke-width="3"/><path class="match-flame" d="M0 -16 q6 8 0 13 q-6 -5 0 -13z" fill="#ffb347"/><circle cy="-6" r="3" fill="#fff3b0"/></g></g>`;
  } else if (pose === 'signal') {
    rightArm = `<g class="arm-signal"><path d="M20 -144 Q34 -200 36 -246 L47 -244 Q44 -194 32 -136 Z" fill="#d9a441"/><circle cx="41" cy="-250" r="6" fill="#e8b98d"/><path d="M41 -252 V-330" stroke="#8a7a55" stroke-width="3.5"/></g>`;
  } else if (pose === 'wave') {
    rightArm = `<g class="arm-wave"><path d="M20 -144 Q38 -196 44 -232 L55 -228 Q50 -186 32 -136 Z" fill="#d9a441"/><circle cx="50" cy="-238" r="6.5" fill="#e8b98d"/><path d="M45 -246 l-3 -8 M51 -248 l1 -9 M56 -245 l4 -7" stroke="#e8b98d" stroke-width="3" stroke-linecap="round"/></g>`;
  } else {
    rightArm = `<g class="arm-lantern"><path d="M22 -140 Q38 -112 34 -86 L22 -84 Q20 -110 15 -134 Z" fill="#d9a441"/>${lantern(36, -78)}</g>`;
  }
  const leftArm = pose === 'idle'
    ? armDown
    : `<g class="arm-lantern"><path d="M-24 -140 Q-40 -108 -34 -82 L-22 -80 Q-24 -108 -16 -134 Z" fill="#c2912f"/>${lantern(-36, -76)}</g>`;
  return `<g id="keeperFigure">
    <ellipse cx="0" cy="4" rx="36" ry="7" fill="#000" opacity=".35"/>
    <g class="leg leg-l"><path d="M-8 -64 L-10 -8 L-18 -2 L-2 -2 L-2 -64 Z" fill="#3a3f4a"/><path d="M-20 -6 h20 v6 h-22 z" fill="#241a12"/></g>
    <g class="leg leg-r"><path d="M6 -64 L10 -8 L18 -2 L4 -2 L2 -64 Z" fill="#31363f"/><path d="M2 -6 h20 v6 h-22 z" fill="#241a12"/></g>
    <path d="M-24 -148 Q-28 -70 -20 -58 L22 -58 Q28 -80 24 -148 Q12 -160 0 -160 Q-14 -160 -24 -148 Z" fill="#d9a441"/>
    <path d="M-24 -148 Q-28 -70 -20 -58 L-6 -58 L-8 -156 Q-18 -156 -24 -148Z" fill="#c2912f"/>
    <path d="M14 -152 Q24 -110 21 -62" stroke="#f0cd6b" stroke-width="4" fill="none" opacity=".55"/>
    <circle cx="2" cy="-128" r="2.6" fill="#5e3d16"/><circle cx="2" cy="-112" r="2.6" fill="#5e3d16"/>
    <rect x="-23" y="-96" width="46" height="9" fill="#5e3d16"/><rect x="-4" y="-96" width="10" height="9" fill="#e8b64c"/>
    ${leftArm}
    ${rightArm}
    <path d="M-12 -158 q12 8 24 0 l-3 12 q-9 5 -18 0z" fill="#a83a2e"/>
    <circle cx="0" cy="-172" r="17" fill="#e8b98d"/>
    <path d="M-13 -164 Q-16 -140 0 -134 Q16 -140 13 -164 Q8 -152 0 -152 Q-8 -152 -13 -164Z" fill="#e9e4da"/>
    <circle cx="-6" cy="-174" r="2.2" fill="#2b2118"/><circle cx="7" cy="-174" r="2.2" fill="#2b2118"/>
    <circle cx="11" cy="-166" r="3.4" fill="#e89a7a" opacity=".65"/>
    <path d="M2 -165 q5 3 9 0" stroke="#8a5a3b" stroke-width="2" fill="none"/>
    <path d="M-22 -186 Q0 -202 24 -186 L28 -178 Q0 -188 -26 -178 Z" fill="#33424f"/>
    <path d="M-13 -186 Q-12 -200 0 -201 Q13 -200 14 -186 Q0 -192 -13 -186Z" fill="#3e5263"/>
  </g>`;
}

function lampRoom(s) {
  const f = s.flags, t = s.taken;
  const lit = f.lampLit;
  const lvl = stormLevel(s);
  const needle = [-38, -14, 16, 40][lvl];
  return `
  <rect width="1280" height="720" fill="url(#wallLamp)"/>
  ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M0 ${90 + i * 80} H1280" stroke="#0f2436" stroke-width="3" opacity=".5"/>`).join('')}
  ${[180, 430, 850, 1100].map((x) => `<circle cx="${x}" cy="60" r="5" fill="#0f2436"/>`).join('')}
  <rect y="560" width="1280" height="160" fill="url(#floorWood)"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${i * 180 - 60} 720 L${i * 160} 560" stroke="#3a2410" stroke-width="4"/>`).join('')}
  ${grain(60, 566, 1160, 140, 9, '#2c1a08')}
  <ellipse cx="640" cy="605" rx="350" ry="48" fill="#ffcf7d" opacity="${lit ? '.4' : '.12'}"/>
  ${lit ? '<ellipse cx="640" cy="300" rx="430" ry="300" fill="url(#lampGlow)" opacity=".5"/>' : ''}
  <!-- wall chart + oilskin on a hook -->
  <g transform="translate(836 198)"><rect x="-58" y="-44" width="116" height="88" fill="#e2d5b4" stroke="#5e4a26" stroke-width="4"/><path d="M-44 20 q22 -26 44 -18 q20 7 44 -8" stroke="#5b7d8f" stroke-width="3" fill="none"/><path d="M-30 26 l10 -12 l10 12z M6 30 l8 -9 l8 9z" fill="#3c4a55"/><circle cx="30" cy="-18" r="5" fill="#b5462e"/><path d="M-44 -30 h40 M-44 -20 h26" stroke="#8a7a55" stroke-width="2.4"/><text y="62" text-anchor="middle" font-size="12" fill="#cfe3f2" font-family="Georgia,serif">THE POINT</text></g>
  <g transform="translate(298 206)"><path d="M0 0 l-14 16 M0 0 l14 16" stroke="#c9a227" stroke-width="3.4"/><path d="M-16 18 Q-20 58 -14 96 L16 96 Q20 56 14 18 Q0 26 -16 18Z" fill="#b98a2e"/><path d="M-14 96 h30 M-6 30 v58" stroke="#8a6d1f" stroke-width="3.4" fill="none"/><circle cx="2" cy="48" r="2.4" fill="#5e3d16"/><circle cx="2" cy="64" r="2.4" fill="#5e3d16"/></g>
  <!-- storm window -->
  <g><path d="M1000 390 V180 Q1000 110 1115 110 Q1230 110 1230 180 V390 Z" fill="url(#skyNight)" stroke="#0e2233" stroke-width="10"/>
    <rect x="1008" y="250" width="214" height="132" fill="url(#seaNight)"/>
    ${whitecaps(4 + lvl * 2, 262, 360, 3)}
    ${ship(1115, 300, 0.55, lit)}
    <path d="M1115 112 V388 M1002 250 H1228" stroke="#0e2233" stroke-width="8"/>
    ${glassRain(1012, 124, 206, 250, 9 + lvl * 3)}
    <ellipse cx="1040" cy="368" rx="34" ry="16" fill="#dfeefb" opacity=".22" filter="url(#soft)"/>
    <ellipse cx="1196" cy="368" rx="30" ry="14" fill="#dfeefb" opacity=".2" filter="url(#soft)"/>
    ${lit ? '<path d="M1005 150 L1230 210 L1230 260 L1005 220 Z" fill="url(#beamGrad)" opacity=".5"/>' : ''}
  </g>
  <!-- cabinet -->
  <g>
    <rect x="60" y="170" width="170" height="250" rx="8" fill="url(#cabWood)" stroke="#241708" stroke-width="6"/>
    ${grain(66, 178, 158, 232, 6)}
    <path d="M60 186 h170 M60 404 h170" stroke="#c9a227" stroke-width="3" opacity=".6"/>
    ${f.cabinetOpen ? `<rect x="72" y="182" width="146" height="226" fill="#1d130a"/>
      <path d="M72 300 H218" stroke="#3d2c1c" stroke-width="8"/>
      ${!t.oil ? '<g transform="translate(105 235)"><rect x="-14" y="-26" width="28" height="52" rx="4" fill="#7a8b99" stroke="#3c4a55" stroke-width="3"/><path d="M14 -26 l16 -10 v10 h-16z" fill="#aebfca"/><rect x="-8" y="-12" width="16" height="20" fill="#e8b64c"/></g>' : ''}
      ${!t.matches ? '<g transform="translate(178 322)"><rect x="-22" y="-12" width="44" height="24" rx="3" fill="#b5462e" stroke="#5e2113" stroke-width="3"/><path d="M-12 0 h24" stroke="#f3d9a4" stroke-width="3"/></g>' : ''}
      <path d="M230 182 L268 210 V390 L230 408 Z" fill="#4a3620" stroke="#241708" stroke-width="5"/>`
    : `<rect x="76" y="186" width="138" height="218" rx="5" fill="#4a3620" stroke="#241708" stroke-width="4"/>
      <path d="M145 186 V404" stroke="#241708" stroke-width="4"/>
      <rect x="130" y="282" width="30" height="40" rx="6" fill="url(#brass)" stroke="#6e5510" stroke-width="3"/>
      <circle cx="145" cy="300" r="7" fill="#3a2a08"/><rect x="142" y="300" width="6" height="12" fill="#3a2a08"/>
      ${f.cabinetUnlocked ? '<circle cx="145" cy="262" r="7" fill="#7dd87d"/>' : ''}`}
    <text x="145" y="160" text-anchor="middle" font-size="17" fill="#cfe3f2" font-family="Georgia,serif">SUPPLIES</text>
  </g>
  <!-- desk: logbook + radio -->
  <g>
    <rect x="120" y="490" width="380" height="20" fill="#5e3d1e"/><rect x="140" y="510" width="18" height="60" fill="#4a2f14"/><rect x="462" y="510" width="18" height="60" fill="#4a2f14"/>
    ${grain(126, 492, 368, 16, 4)}
    <g transform="translate(235 455)"><path d="M-70 30 Q-35 18 0 30 Q35 18 70 30 V-12 Q35 -24 0 -12 Q-35 -24 -70 -12 Z" fill="#f4ecd8" stroke="#8a7a55" stroke-width="3"/><path d="M0 -12 V30" stroke="#8a7a55" stroke-width="3"/>${[-58, -44, -30].map((x) => `<path d="M${x} -4 h24 M${x} 6 h24 M${x} 16 h18" stroke="#7a6a4a" stroke-width="2.5"/>`).join('')}${[10, 24, 38].map((x) => `<path d="M${x} -4 h24 M${x} 6 h24 M${x} 16 h18" stroke="#7a6a4a" stroke-width="2.5"/>`).join('')}<path d="M34 24 l16 -6" stroke="#b5462e" stroke-width="2.4"/></g>
    <g transform="translate(330 482)"><rect x="-11" y="-9" width="22" height="18" rx="3" fill="#7d97a8"/><path d="M11 -4 q9 2 0 9" stroke="#7d97a8" stroke-width="3" fill="none"/><path d="M-5 -14 q3 -5 0 -9 M3 -14 q3 -5 0 -9" stroke="#dfeefb" stroke-width="2.2" fill="none" opacity=".8"/></g>
    <g transform="translate(420 405)"><rect x="-70" y="-45" width="140" height="92" rx="10" fill="#6b4a2f" stroke="#3a2410" stroke-width="4"/><circle cx="-34" cy="0" r="22" fill="#2c1c0e"/><circle cx="-34" cy="0" r="15" fill="url(#brass)"/><rect x="8" y="-26" width="48" height="26" rx="4" fill="#f4ecd8"/><path d="M14 -13 h36" stroke="#b5462e" stroke-width="3"/><path d="M30 -22 v18" stroke="#7a6a4a" stroke-width="2"/><circle cx="18" cy="20" r="8" fill="#2c1c0e"/><circle cx="44" cy="20" r="8" fill="#2c1c0e"/><path d="M60 -45 L92 -96" stroke="#2c1c0e" stroke-width="4"/><circle cx="93" cy="-98" r="4" fill="#c9a227"/><circle cx="-56" cy="-32" r="4" fill="#7dd87d" class="radio-light"/></g>
  </g>
  <!-- telescope -->
  <g transform="translate(950 480)"><path d="M0 0 L-34 82 M0 0 L34 82 M0 0 L2 84" stroke="#3a2a16" stroke-width="7"/><g transform="rotate(-31)"><rect x="-78" y="-13" width="156" height="26" rx="12" fill="url(#brass)" stroke="#6e5510" stroke-width="3"/><rect x="58" y="-9" width="26" height="18" fill="#8a6d1f"/><circle cx="86" cy="0" r="8" fill="#9fd4ff"/><path d="M-60 -13 v26 M-20 -13 v26" stroke="#6e5510" stroke-width="3"/></g></g>
  <!-- the great lamp & lens -->
  <g>
    ${lit ? `<circle cx="640" cy="235" r="290" fill="url(#lampGlow)"/><g class="beam-burst">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M640 235 L${640 + 150 * Math.cos(a * Math.PI / 180)} ${235 + 150 * Math.sin(a * Math.PI / 180)}" stroke="#fff3b0" stroke-width="5" opacity=".35" stroke-linecap="round"/>`).join('')}</g><g class="beam-sweep"><path d="M640 235 L1280 150 L1280 320 Z" fill="url(#beamGrad)" opacity=".55"/><path d="M640 235 L0 150 L0 320 Z" fill="url(#beamGradL)" opacity=".4"/></g>` : ''}
    <path d="M560 520 L575 350 H705 L720 520 Z" fill="#8a6d1f" stroke="#4a3a0e" stroke-width="5"/>
    <path d="M575 350 H705 L710 420 H570 Z" fill="#a8842a" opacity=".7"/>
    <rect x="540" y="512" width="200" height="18" rx="6" fill="#6e5510"/>
    <circle cx="628" cy="474" r="11" fill="url(#brass)" stroke="#4a3a0e" stroke-width="3"/><path d="M622 474 h12" stroke="#4a3a0e" stroke-width="3"/>
    <circle cx="668" cy="448" r="22" fill="#f4ecd8" stroke="#4a3a0e" stroke-width="4"/><path d="M668 448 L${f.lampFilled ? '682 436' : '656 458'}" stroke="#b5462e" stroke-width="4"/>
    <text x="640" y="492" text-anchor="middle" font-size="15" fill="#f4ecd8" font-family="Georgia,serif">${f.lampFilled ? 'FULL' : 'EMPTY'}</text>
    <circle cx="640" cy="235" r="112" fill="none" stroke="url(#brass)" stroke-width="12"/>
    <circle cx="640" cy="235" r="96" fill="${lit ? '#fff3b0' : f.lensClean ? '#bfe3f2' : '#7d97a8'}" opacity="${lit ? '.95' : '.75'}"/>
    ${[78, 58, 38].map((r) => `<circle cx="640" cy="235" r="${r}" fill="none" stroke="#5b7d8f" stroke-width="5" opacity=".8"/>`).join('')}
    ${[-60, -30, 0, 30, 60].map((dx) => `<path d="M${640 + dx} 145 V325" stroke="#5b7d8f" stroke-width="4" opacity=".7"/>`).join('')}
    ${f.lensClean && !lit ? '<path d="M585 180 q30 -18 55 -6" stroke="#ffffff" stroke-width="5" fill="none" opacity=".75" stroke-linecap="round"/>' : ''}
    ${!f.lensClean && !lit ? '<ellipse cx="600" cy="200" rx="55" ry="30" fill="#d8e6ee" opacity=".45"/><ellipse cx="690" cy="270" rx="45" ry="24" fill="#d8e6ee" opacity=".4"/>' : ''}
    ${lit ? '<circle cx="640" cy="235" r="34" fill="#fffbe8"/><circle cx="640" cy="235" r="18" fill="#ffffff"/>' : '<circle cx="640" cy="235" r="16" fill="#3c4a55"/>'}
    <path d="M640 123 V100 M560 160 L545 140 M720 160 L735 140" stroke="#c9a227" stroke-width="8"/>
  </g>
  <!-- stairs hatch -->
  <g><rect x="40" y="600" width="200" height="110" fill="#101c2c" stroke="#0a1420" stroke-width="5"/>${[0, 1, 2, 3].map((i) => `<path d="M${55 + i * 8} ${700 - i * 22} h${150 - i * 16}" stroke="#5e3d1e" stroke-width="9"/>`).join('')}<path d="M48 596 L232 640" stroke="#c9a227" stroke-width="6"/></g>
  <!-- barometer: the needle falls as the storm rises -->
  <g transform="translate(858 66)"><circle r="27" fill="#f4ecd8" stroke="#6e5510" stroke-width="4"/><path d="M-20 -14 A24 24 0 0 1 20 -14" stroke="#b5462e" stroke-width="4" fill="none"/><g transform="rotate(${needle})"><path d="M0 0 L0 -19" stroke="#b5462e" stroke-width="3.4" stroke-linecap="round"/></g><circle r="3.4" fill="#3a2a08"/><text y="45" text-anchor="middle" font-size="13" fill="#cfe3f2" font-family="Georgia,serif">BAROMETER</text></g>
  ${rain(6 + lvl * 5, 1280)}`;
}

function cottage(s) {
  const f = s.flags, t = s.taken;
  const lvl = stormLevel(s);
  const stones = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) {
    stones.push(`<rect x="${78 + c * 72 + (r % 2) * 20}" y="${318 + r * 48}" width="64" height="40" rx="9" fill="${['#6a5540', '#5f4a36', '#72604a'][(r + c) % 3]}" stroke="#33241a" stroke-width="3"/>`);
  }
  return `
  <rect width="1280" height="720" fill="url(#wallCot)"/>
  <rect y="560" width="1280" height="160" fill="url(#floorWood)"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${i * 180 - 60} 720 L${i * 160} 560" stroke="#33200e" stroke-width="4"/>`).join('')}
  ${grain(60, 566, 1160, 140, 8, '#241708')}
  <rect x="0" y="70" width="1280" height="26" fill="#3a2410"/>
  <path d="M0 340 H1280" stroke="#3a2410" stroke-width="6" opacity=".55"/>
  <!-- back window with rain on the glass and curtains -->
  <g><rect x="390" y="150" width="190" height="170" fill="#14335e" stroke="#2c1c0e" stroke-width="8"/>
    ${whitecaps(3 + lvl, 260, 305, 7)}
    <path d="M485 150 V320 M390 235 H580" stroke="#2c1c0e" stroke-width="6"/>
    ${glassRain(398, 158, 174, 150, 7 + lvl * 2)}
    <path d="M390 150 q30 60 12 120 l-12 0z M580 150 q-30 60 -12 120 l12 0z" fill="#8e3b2e"/>
    <g><circle cx="660" cy="200" r="16" fill="#dfe9ef" stroke="#7d97a8" stroke-width="3"/><circle cx="660" cy="200" r="9" fill="none" stroke="#9db8c9" stroke-width="2"/><circle cx="706" cy="196" r="12" fill="#dfe9ef" stroke="#7d97a8" stroke-width="3"/><circle cx="706" cy="196" r="6.5" fill="none" stroke="#9db8c9" stroke-width="2"/><circle cx="682" cy="240" r="10" fill="#dfe9ef" stroke="#7d97a8" stroke-width="3"/></g>
  <ellipse cx="640" cy="612" rx="310" ry="54" fill="#7d3427"/><ellipse cx="640" cy="612" rx="262" ry="42" fill="#8e3b2e"/><ellipse cx="640" cy="612" rx="200" ry="30" fill="#a84a38"/>
  ${[-160, -80, 0, 80, 160].map((dx) => `<path d="M${640 + dx} 600 l12 10 l-12 10 l-12 -10z" fill="#d9a441" opacity=".7"/>`).join('')}
  <!-- fireplace: stone, mantel, fire -->
  <g>
    <circle cx="180" cy="430" r="185" fill="url(#fireGlow)" opacity=".85"/>
    ${stones.join('')}
    <path d="M105 560 V390 Q180 360 255 390 V560 Z" fill="#1d130a"/>
    <rect x="58" y="300" width="244" height="20" rx="5" fill="#5e3d1e"/>
    <g transform="translate(120 282)"><rect x="-5" y="-16" width="10" height="16" fill="#f4ecd8"/><circle cy="-20" r="12" fill="url(#lampGlow)"/><path class="match-flame" d="M0 -26 q4 6 0 10 q-4 -4 0 -10z" fill="#ffb347"/></g>
    <g transform="translate(180 278)"><rect x="-26" y="-18" width="52" height="18" rx="4" fill="#3c4a55"/><circle cx="-14" cy="-9" r="6" fill="#f4ecd8"/><circle cx="14" cy="-9" r="6" fill="#f4ecd8"/><path d="M-14 -9 l4 -4 M14 -9 l3 4" stroke="#2b2118" stroke-width="2"/></g>
    <g class="flames"><path d="M128 548 Q140 440 162 492 Q176 420 192 478 Q206 448 214 548 Q172 572 128 548Z" fill="#ff8c3b"/><path d="M148 550 Q160 480 176 512 Q188 478 196 550 Q172 564 148 550Z" fill="#ffd873"/><path d="M164 552 Q174 512 182 532 Q188 518 190 552 Q177 560 164 552Z" fill="#fff3b0"/></g>
    <g class="sparks" fill="#ffcf7d"><circle cx="160" cy="470" r="2.6"/><circle cx="185" cy="455" r="2"/><circle cx="172" cy="440" r="1.8"/><circle cx="196" cy="478" r="2.2"/></g>
    <path d="M122 552 h118" stroke="#3a2410" stroke-width="13"/>
    <g transform="translate(238 508) scale(.85)"><path d="M-26 18 h52 l-6 -30 h-40z" fill="#3c4a55"/><path d="M26 2 q18 4 12 16" stroke="#3c4a55" stroke-width="5" fill="none"/><path d="M-16 -12 q16 -12 32 0" stroke="#2c363f" stroke-width="5" fill="none"/></g>
  </g>
  <!-- stairs up -->
  <g><path d="M20 300 L200 120 V300 Z" fill="#241708"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${30 + i * 34} ${292 - i * 34} h40" stroke="#7a5230" stroke-width="10"/>`).join('')}<path d="M24 296 L196 124" stroke="#c9a227" stroke-width="5"/><text x="110" y="108" text-anchor="middle" font-size="16" fill="#f4ecd8" font-family="Georgia,serif">TO THE LAMP</text></g>
  <!-- cat at the hearth -->
  <g transform="translate(322 598) scale(1.3)">
    <ellipse rx="62" ry="26" fill="#c96f2e"/><ellipse cx="-30" cy="-12" rx="26" ry="20" fill="#d97f3a"/>
    <path d="M-58 -6 q30 -14 66 -4 M-56 6 q32 -10 68 -2" stroke="#a8551f" stroke-width="4" fill="none"/>
    <path d="M-48 -26 l-6 -14 l14 8 M-16 -28 l2 -15 l10 11" fill="#d97f3a"/>
    <circle cx="-38" cy="-14" r="3" fill="#2b2118"/><circle cx="-22" cy="-14" r="3" fill="#2b2118"/>
    <path d="M-34 -4 q4 3 8 0" stroke="#8a4a1f" stroke-width="2" fill="none"/>
    <path d="M55 4 q26 -8 22 -26" stroke="#c96f2e" stroke-width="9" fill="none" class="cat-tail"/>
    ${f.catFed ? '<text x="-30" y="-52" font-size="22" fill="#ff9db0">♥ ♥</text><text x="8" y="-30" font-size="15" fill="#f4ecd8" font-family="Georgia,serif">purrrr…</text>' : '<text x="-30" y="-52" font-size="16" fill="#f4ecd8" font-family="Georgia,serif">mrrp.</text>'}
  </g>
  <!-- table + photograph -->
  <g>
    <rect x="520" y="470" width="280" height="18" fill="#5e3d1e"/><rect x="545" y="488" width="16" height="74" fill="#4a2f14"/><rect x="760" y="488" width="16" height="74" fill="#4a2f14"/>
    <circle cx="655" cy="425" r="86" fill="url(#lampGlow)" opacity=".5"/>
    <g transform="translate(655 425)"><rect x="-55" y="-45" width="110" height="90" rx="6" fill="url(#brass)" stroke="#6e5510" stroke-width="4"/><rect x="-44" y="-34" width="88" height="68" fill="#9fd4ff"/><circle cx="-12" cy="-8" r="13" fill="#e8b98d"/><path d="M-26 -20 q14 -14 28 0 q-4 -16 -14 -16 q-11 0 -14 16z" fill="#5e3d16"/><path d="M-26 34 q4 -24 14 -26 q10 2 14 26z" fill="#b5462e"/><path d="M20 20 q14 -8 24 0" stroke="#ffffff" stroke-width="4" fill="none"/><circle cx="28" cy="-22" r="8" fill="#fff3b0"/><path d="M-44 20 L-6 -34 h18 L-26 34z" fill="#ffffff" opacity=".28"/></g>
    <g transform="translate(575 455)"><ellipse rx="26" ry="12" fill="#7d97a8"/><path d="M-24 -2 q24 -16 48 0" fill="#9db8c9"/></g>
  </g>
  <!-- shelf + cloth -->
  <g><rect x="940" y="255" width="260" height="14" fill="#5e3d1e"/><rect x="960" y="269" width="12" height="26" fill="#4a2f14"/><rect x="1168" y="269" width="12" height="26" fill="#4a2f14"/>
    <rect x="960" y="222" width="26" height="33" fill="#7d97a8"/><rect x="992" y="228" width="20" height="27" fill="#b5462e"/>
    <g transform="translate(1132 240)"><rect x="-11" y="-14" width="22" height="28" rx="4" fill="#9db8c9" stroke="#5b7d8f" stroke-width="2"/><rect x="-7" y="-19" width="14" height="6" fill="#5b7d8f"/></g>
    ${!t.cloth ? '<g transform="translate(1065 238)"><path d="M-52 14 c14 -10 24 2 38 0 s24 -2 34 2 v14 c-10 6 -20 2 -34 4 s-24 -2 -38 0z" fill="#dfe9ef" stroke="#7d97a8" stroke-width="3"/><circle cx="30" cy="-8" r="3" fill="#fff3b0" class="glint"/></g>' : ''}
    <circle cx="1150" cy="240" r="15" fill="none" stroke="#c9a227" stroke-width="5"/>
  </g>
  <!-- cupboard + sardine -->
  <g><rect x="960" y="360" width="220" height="190" rx="8" fill="url(#cabWood)" stroke="#241708" stroke-width="6"/>${grain(966, 366, 208, 178, 5)}<path d="M1070 360 V550 M960 455 H1180" stroke="#241708" stroke-width="4"/><circle cx="1056" cy="408" r="6" fill="#c9a227"/><circle cx="1084" cy="408" r="6" fill="#c9a227"/>
    ${!t.sardine ? '<g transform="translate(1060 340)"><rect x="-38" y="-14" width="76" height="26" rx="5" fill="#c9a227" stroke="#6e5510" stroke-width="3"/><ellipse rx="14" ry="6" fill="#5b7d8f"/><circle cx="30" cy="-16" r="3" fill="#fff3b0" class="glint"/></g>' : ''}
  </g>
  <!-- doormat + key -->
  <g>
    <rect x="780" y="592" width="200" height="52" rx="8" fill="#6b4a2f" stroke="#3a2410" stroke-width="4"/>
    <path d="M795 608 h170 M795 624 h170" stroke="#4a3018" stroke-width="4"/>
    ${f.matLifted ? '<path d="M780 592 L850 556 L880 592 Z" fill="#7d5a38" stroke="#3a2410" stroke-width="3"/>' : ''}
    ${f.matLifted && !t.key ? '<g transform="translate(880 588)"><circle cx="-16" cy="0" r="9" fill="none" stroke="#e8b64c" stroke-width="5"/><path d="M-7 0 h30 M16 0 v8 M23 0 v6" stroke="#e8b64c" stroke-width="5" stroke-linecap="round"/><circle cx="4" cy="-12" r="3" fill="#fff3b0" class="glint"/></g>' : ''}
  </g>
  <!-- door -->
  <g><rect x="1150" y="300" width="120" height="320" fill="#3a2410" stroke="#1d130a" stroke-width="6"/><rect x="1172" y="326" width="76" height="90" fill="#14335e"/><path d="M1210 326 V416 M1172 371 H1248" stroke="#1d130a" stroke-width="5"/>${glassRain(1176, 330, 68, 82, 4 + lvl)}<circle cx="1168" cy="470" r="8" fill="#c9a227"/></g>
  <circle cx="640" cy="120" r="90" fill="url(#lampGlow)" opacity=".6"/><g transform="translate(640 118)"><rect x="-14" y="-18" width="28" height="36" rx="5" fill="#2c2c34"/><rect x="-9" y="-13" width="18" height="24" fill="#ffd873"/><path d="M0 -18 V-52" stroke="#2c2c34" stroke-width="4"/></g>
  <ellipse cx="640" cy="600" rx="330" ry="42" fill="#ffcf7d" opacity=".14"/>`;
}

function dock(s) {
  const f = s.flags, t = s.taken;
  const lit = f.lampLit;
  const lvl = stormLevel(s);
  const shipPos = [[1030, 330, 0.95], [1010, 334, 1.0], [975, 340, 1.07], [935, 346, 1.14]][lvl];
  const rail = ['flagBlue', 'flagWhite', 'flagRed', 'flagYellow'];
  const railX = { flagBlue: 624, flagWhite: 668, flagRed: 712, flagYellow: 756 };
  // The sweeping beam: one wedge, rotated by the logic's beam phase. The
  // wedge crosses the Meridian on phases BEAM_ON_SHIP — exactly when a
  // signal flash counts — so what the player sees is what the logic judges.
  const bearing = Math.atan2(shipPos[1] + 24 - 197, shipPos[0] - 325) * 180 / Math.PI;
  const beamAngle = bearing + (s.beamPhase - (BEAM_ON_SHIP[0] + BEAM_ON_SHIP[1]) / 2) * 6;
  const onShip = lit && beamOnShip(s);
  const armed = lit && flagsCorrect(s) && !s.won;
  const pips = lit ? `<g>
    <text x="688" y="118" text-anchor="middle" font-size="15" letter-spacing="2" fill="#cfe3f2" font-family="Georgia,serif">SIGNAL FLASHES</text>
    ${[0, 1, 2].map((i) => `<circle cx="${652 + i * 36}" cy="140" r="11" fill="${i < s.signal.flashes ? '#ffd873' : 'rgba(16,32,54,.85)'}" stroke="#c9a227" stroke-width="2.6"/>${i < s.signal.flashes ? `<circle cx="${652 + i * 36}" cy="140" r="20" fill="url(#lampGlow)" opacity=".7"/>` : ''}`).join('')}
    ${s.signal.misses > 0 && s.signal.misses < 3 ? `<text x="688" y="168" text-anchor="middle" font-size="13" fill="#9db8c9" font-family="Georgia,serif">${s.signal.misses} missed — the sweep comes round again</text>` : ''}
    ${s.signal.misses >= 3 ? '<text x="688" y="168" text-anchor="middle" font-size="13" fill="#ffd873" font-family="Georgia,serif">steady signal — send it now</text>' : ''}
  </g>` : '';
  return `
  <rect width="1280" height="720" fill="url(#skyNight)"/>
  <circle cx="1060" cy="90" r="58" fill="url(#moonGlow)"/><circle cx="1060" cy="90" r="30" fill="#e9eef5" opacity=".92"/><ellipse cx="938" cy="50" rx="82" ry="14" fill="#0b1e3a" opacity=".42" filter="url(#soft2)"/><ellipse cx="1064" cy="140" rx="98" ry="15" fill="#0b1e3a" opacity=".48" filter="url(#soft2)"/><ellipse cx="1180" cy="64" rx="64" ry="12" fill="#0b1e3a" opacity=".36" filter="url(#soft2)"/>
  <rect y="330" width="1280" height="230" fill="url(#seaNight)"/>
  ${waves(370, '#5b9bd5', 'wave-a')}${waves(420, '#3f7fb8', 'wave-b')}${waves(480, '#2c649c', 'wave-a')}
  ${whitecaps(8 + lvl * 5, 350, 545, 5)}
  ${ship(shipPos[0], shipPos[1], shipPos[2], lit)}
  ${onShip ? `<g class="ship-lit"><ellipse cx="${shipPos[0]}" cy="${shipPos[1] + 16}" rx="${150 * shipPos[2]}" ry="${52 * shipPos[2]}" fill="url(#lampGlow)" opacity=".85"/><ellipse cx="${shipPos[0]}" cy="${shipPos[1] + 16}" rx="${128 * shipPos[2]}" ry="${44 * shipPos[2]}" fill="none" stroke="#ffd873" stroke-width="3" opacity=".9"/></g>` : ''}
  ${armed && onShip ? `<text x="${shipPos[0]}" y="${shipPos[1] - 88}" text-anchor="middle" font-size="21" font-weight="bold" fill="#fff3b0" font-family="Georgia,serif" class="signal-now">THE BEAM IS ON HER — SIGNAL!</text>` : ''}
  <!-- lighthouse tower -->
  <g>
    <path d="M250 560 L285 210 H365 L400 560 Z" fill="#d8dde2"/>
    <path d="M262 440 L388 440 L396 520 L254 520 Z" fill="#b5462e"/><path d="M274 320 L376 320 L382 390 L268 390 Z" fill="#b5462e"/>
    <path d="M285 210 L292 560 M365 210 L358 560" stroke="#9aa6b0" stroke-width="4" opacity=".6"/>
    <rect x="278" y="180" width="94" height="34" fill="#22364f"/><circle cx="325" cy="197" r="14" fill="${lit ? '#fff3b0' : '#5b7d8f'}"/>
    <path d="M270 180 Q325 140 380 180 Z" fill="#101c2c"/>
    ${lit ? `<circle cx="325" cy="197" r="110" fill="url(#lampGlow)"/><g class="beam-wedge" style="transform: rotate(${beamAngle.toFixed(2)}deg); transform-origin: 325px 197px"><path d="M325 197 L1400 ${197 - 78} L1400 ${197 + 78} Z" fill="url(#beamGrad)" opacity="${onShip ? '.85' : '.55'}"/></g><path d="M325 197 L-80 150 L-80 250 Z" fill="url(#beamGradL)" opacity=".3"/>` : ''}
  </g>
  <!-- cottage -->
  <g><rect x="50" y="400" width="190" height="160" fill="#4a3018"/><path d="M36 402 L145 340 L254 402 Z" fill="#2c1c0e"/><rect x="86" y="430" width="52" height="52" fill="#ffd873"/><path d="M112 430 V482 M86 456 H138" stroke="#2c1c0e" stroke-width="5"/><rect x="160" y="440" width="58" height="120" fill="#3a2410"/><circle cx="172" cy="505" r="6" fill="#c9a227"/><path d="M196 352 q6 -14 0 -26 q-6 -12 2 -24" stroke="#cfe3f2" stroke-width="4" fill="none" opacity=".55"/></g>
  <!-- dock -->
  <path d="M0 720 V575 L1280 560 V720 Z" fill="#5e452a"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<path d="M${i * 150} 720 L${i * 145 + 20} 568" stroke="#3a2a16" stroke-width="5"/>`).join('')}
  ${grain(30, 580, 1220, 130, 10, '#2c1c0e')}
  <ellipse cx="700" cy="645" rx="200" ry="18" fill="#9fd4ff" opacity=".2"/>
  <g opacity=".5">${[0, 1, 2, 3, 4].map((i) => `<path d="M${950 + i * 36} 585 v${26 + (i % 3) * 12}" stroke="#ffd873" stroke-width="4" stroke-linecap="round" opacity="${0.4 - i * 0.05}"/>`).join('')}</g>
  <path d="M1040 575 v34 M1092 573 v22" stroke="#e9eef5" stroke-width="4" stroke-linecap="round" opacity=".35"/>
  ${[520, 740, 960].map((x) => `<rect x="${x}" y="500" width="22" height="90" fill="#3a2a16"/><path d="M${x} 512 q60 16 120 4" stroke="#8a7a55" stroke-width="5" fill="none"/>`).join('')}
  <!-- boat -->
  <g transform="translate(390 585)"><path d="M-150 0 L150 0 L118 42 L-118 42 Z" fill="#7a4a26" stroke="#3a2410" stroke-width="5"/><path d="M-150 0 h300" stroke="#c9a227" stroke-width="6"/><rect x="-70" y="-8" width="140" height="10" fill="#5e3d1e"/><path d="M30 -6 L86 -34" stroke="#8a6d1f" stroke-width="6"/><path d="M-120 14 h240" stroke="#5e3d1e" stroke-width="3" opacity=".7"/></g>
  <!-- flagpole, halyard, flying pennants -->
  <g><rect x="586" y="240" width="9" height="330" fill="#2c363f"/><circle cx="590" cy="234" r="8" fill="#c9a227"/>
    <path d="M593 242 L599 556" stroke="#8a7a55" stroke-width="3"/>
    ${s.flagsUp.map((id, i) => pennant(id, 595, 248 + i * 40, 66, 32, true)).join('')}
    ${s.flagsUp.length === 0 ? '<path class="flag" d="M595 246 q34 8 52 0 q-6 16 0 30 q-26 6 -52 0z" fill="#5b7d8f" opacity=".55"/>' : ''}
  </g>
  <!-- signal rail: pennants waiting to be hoisted -->
  <g>
    <rect x="618" y="386" width="184" height="8" rx="4" fill="#3a2a16"/>
    <rect x="618" y="386" width="8" height="70" fill="#3a2a16"/><rect x="794" y="386" width="8" height="70" fill="#3a2a16"/>
    ${rail.map((id) => s.flagsUp.includes(id)
      ? `<circle cx="${railX[id] + 18}" cy="402" r="7" fill="none" stroke="#c9a227" stroke-width="3"/><circle cx="${railX[id] + 18}" cy="402" r="2.6" fill="#c9a227"/>`
      : pennant(id, railX[id], 394, 36, 50)).join('')}
    <text x="710" y="470" text-anchor="middle" font-size="13" fill="#cfe3f2" font-family="Georgia,serif">SIGNAL FLAGS</text>
  </g>
  <!-- gull -->
  <g transform="translate(1090 500)"><rect x="-8" y="18" width="16" height="60" fill="#3a2a16"/><ellipse rx="34" ry="20" fill="#eef2f5"/><circle cx="26" cy="-14" r="13" fill="#ffffff"/><path d="M38 -14 l20 4 l-20 6z" fill="#e8a33d"/><circle cx="29" cy="-16" r="2.6" fill="#12262f"/><path d="M-30 -4 q-16 -10 -26 -2 q12 10 26 8z" fill="#c9d4dc"/></g>
  <!-- rocks + shell -->
  <g><path d="M980 690 L1010 600 L1080 575 L1150 600 L1220 585 L1260 690 Z" fill="#2c363f"/><path d="M1010 600 L1080 575 L1120 620 L1050 645 Z" fill="#3c4a55"/><path d="M1150 600 L1220 585 L1240 640 L1170 650 Z" fill="#3c4a55"/>
  <path d="M1006 612 q14 -8 28 0 M1180 606 q14 -8 28 0" stroke="#dff1ff" stroke-width="3.4" fill="none" opacity=".7"/>
  ${!t.shell ? '<g transform="translate(1095 618) scale(1.3)"><circle r="26" fill="url(#lampGlow)" opacity=".55"/><path d="M0 -14 c12 2 19 11 18 21 c-1 9 -8 15 -18 15 s-17 -6 -18 -15 c-1 -10 6 -19 18 -21z" fill="#f2c4ce" stroke="#b97a8a" stroke-width="3"/><path d="M0 -7 c6 1 10 6 9 11 c-1 5 -4 8 -9 8 s-8 -3 -9 -8 c-1 -5 3 -10 9 -11z" fill="none" stroke="#d99aa8" stroke-width="2"/><circle r="3" fill="#e8a7b8"/><circle cx="16" cy="-14" r="3" fill="#fff3b0" class="glint"/></g>' : ''}
  ${waves(690, '#9fd4ff', 'wave-b')}</g>
  ${rain(8 + lvl * 6, 1280)}
  ${pips}`;
}

/** The painted cover: the point at nightfall, the beam already cutting
 *  the storm toward the Meridian — the night Elias is about to keep.
 *  Composed around the HTML title: sky carries the words, the painting
 *  carries the story below them. */
export function coverSVG() {
  return `<svg viewBox="0 0 1280 720" class="cover-art" role="img" aria-label="Painted cover: a tall lighthouse on dark rocks, its beam cutting through a rising storm to a ship's lights far out at sea, the keeper with his lantern in the foreground">
  ${DEFS}
  <rect width="1280" height="720" fill="url(#skyNight)"/>
  <circle cx="1090" cy="96" r="80" fill="url(#moonGlow)"/><circle cx="1090" cy="96" r="34" fill="#eef4fb"/>
  <ellipse cx="940" cy="56" rx="110" ry="20" fill="#0b1e3a" opacity=".5" filter="url(#soft2)"/><ellipse cx="1160" cy="150" rx="92" ry="18" fill="#0b1e3a" opacity=".46" filter="url(#soft2)"/>
  <ellipse cx="240" cy="70" rx="230" ry="34" fill="#0e2544" opacity=".85"/><ellipse cx="560" cy="52" rx="190" ry="28" fill="#0e2544" opacity=".75"/>
  <ellipse cx="760" cy="120" rx="150" ry="22" fill="#0e2544" opacity=".6" filter="url(#soft2)"/>
  <rect y="440" width="1280" height="280" fill="url(#seaNight)"/>
  ${waves(478, '#5b9bd5', 'wave-a')}${waves(545, '#3f7fb8', 'wave-b')}${waves(622, '#2c649c', 'wave-a')}
  ${whitecaps(18, 458, 695, 11)}
  ${ship(1005, 456, 0.95, true)}
  <!-- the beam, cutting the storm to the Meridian -->
  <g class="beam-wedge" style="transform: rotate(9deg); transform-origin: 392px 322px"><path d="M392 322 L1400 252 L1400 392 Z" fill="url(#beamGrad)" opacity=".8"/></g>
  <path d="M392 322 L-60 290 L-60 380 Z" fill="url(#beamGradL)" opacity=".32"/>
  <ellipse cx="1010" cy="478" rx="140" ry="46" fill="url(#lampGlow)" opacity=".7"/>
  <!-- rocks and shore -->
  <path d="M0 720 V575 L360 505 L600 552 L820 612 L1280 652 V720 Z" fill="#141f2b"/>
  <path d="M40 660 L250 565 L450 608 L360 672 L110 700 Z" fill="#1e2e3d"/>
  <path d="M560 640 L730 598 L860 648 L760 692 L600 688 Z" fill="#1a2836"/>
  ${waves(678, '#9fd4ff', 'wave-b')}
  <!-- the lighthouse, tall enough to fill its frame -->
  <g>
    <path d="M322 640 L356 348 H428 L462 640 Z" fill="#d8dde2"/>
    <path d="M334 512 L450 512 L458 592 L326 592 Z" fill="#b5462e"/><path d="M346 408 L438 408 L444 476 L340 476 Z" fill="#b5462e"/>
    <path d="M356 348 L364 640 M428 348 L420 640" stroke="#9aa6b0" stroke-width="5" opacity=".55"/>
    <path d="M392 348 V640" stroke="#9aa6b0" stroke-width="3" opacity=".35"/>
    <rect x="348" y="312" width="88" height="38" fill="#22364f"/>
    <circle cx="392" cy="322" r="66" fill="url(#lampGlow)"/>
    <circle cx="392" cy="322" r="17" fill="#fff3b0"/><circle cx="392" cy="322" r="9" fill="#ffffff"/>
    <path d="M338 312 Q392 266 446 312 Z" fill="#101c2c"/>
    <rect x="376" y="540" width="32" height="56" fill="#3a2410"/><circle cx="402" cy="570" r="4" fill="#c9a227"/>
    <rect x="384" y="452" width="16" height="22" fill="#ffd873" opacity=".85"/>
  </g>
  <!-- cottage with one warm window -->
  <g><rect x="566" y="502" width="180" height="100" fill="#4a3018"/><path d="M550 504 L656 448 L762 504 Z" fill="#2c1c0e"/><rect x="596" y="528" width="42" height="42" fill="#ffd873"/><path d="M617 528 V570 M596 549 H638" stroke="#2c1c0e" stroke-width="4"/><circle cx="617" cy="549" r="54" fill="url(#lampGlow)" opacity=".55"/><rect x="670" y="536" width="44" height="66" fill="#3a2410"/><path d="M690 470 q6 -14 0 -26 q-6 -12 2 -24" stroke="#cfe3f2" stroke-width="4" fill="none" opacity=".5"/></g>
  <!-- Elias in the foreground, lantern lit, looking out to sea -->
  <path d="M470 610 q150 22 310 30" stroke="#2c4258" stroke-width="10" fill="none" opacity=".8"/>
  <g transform="translate(468 620) scale(1.22)">${keeperSVG('idle')}</g>
  ${rain(22, 1280)}
  <rect width="1280" height="720" fill="url(#vignette)"/>
</svg>`;
}

/** Dawn painting for the win screen. */
export function winSVG() {
  return `<svg viewBox="0 0 1280 720" class="win-art" role="img" aria-label="Dawn over a calm sea; the lighthouse beam fades as the SS Meridian sails safely away">
  ${DEFS}
  <rect width="1280" height="720" fill="url(#dawnSky)"/>
  <ellipse cx="300" cy="150" rx="200" ry="26" fill="#e8a7b8" opacity=".32" filter="url(#soft)"/><ellipse cx="760" cy="110" rx="240" ry="24" fill="#d98a9e" opacity=".3" filter="url(#soft)"/><ellipse cx="1080" cy="200" rx="170" ry="22" fill="#f2b28a" opacity=".34" filter="url(#soft)"/>
  <circle cx="1095" cy="385" r="62" fill="#ffd98a"/><circle cx="1095" cy="385" r="120" fill="url(#lampGlow)"/>
  <rect y="440" width="1280" height="280" fill="#2c5a7d"/>
  <path d="M1040 720 L1080 450 H1108 L1152 720 Z" fill="#ffd98a" opacity=".26"/>
  ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${1052 + (i % 2) * 22} ${486 + i * 40} h${44 - i * 3}" stroke="#ffe9a3" stroke-width="3.4" stroke-linecap="round" opacity="${0.55 - i * 0.07}"/>`).join('')}
  ${waves(500, '#7db8d9', 'wave-a')}${waves(570, '#5b9bd5', 'wave-b')}
  ${whitecaps(7, 470, 640, 4)}
  <g><path d="M150 720 L190 300 H285 L325 720 Z" fill="#e8dde2"/><path d="M168 520 L308 520 L318 620 L158 620 Z" fill="#b5462e"/><path d="M180 390 L296 390 L302 460 L174 460 Z" fill="#b5462e"/><rect x="186" y="262" width="104" height="40" fill="#22364f"/><circle cx="238" cy="282" r="17" fill="#fff3b0"/><path d="M178 262 Q238 214 298 262 Z" fill="#101c2c"/><circle cx="238" cy="282" r="70" fill="url(#lampGlow)"/><path d="M238 282 L1020 400 L1020 480 Z" fill="url(#beamGrad)" opacity=".4"/></g>
  ${ship(1085, 505, 1.05, true)}
  <g stroke="#2b2118" stroke-width="4" fill="none"><path d="M480 180 q12 -10 24 0 q12 -10 24 0"/><path d="M560 140 q10 -8 20 0 q10 -8 20 0"/><path d="M1060 160 q12 -10 24 0 q12 -10 24 0"/></g>
  <path d="M0 720 V640 L1280 630 V720 Z" fill="#3a2a16"/>
  <path d="M60 720 L140 652 L260 668 L200 720 Z" fill="#2c363f"/>
  <path d="M980 720 L1060 660 L1180 672 L1120 720 Z" fill="#2c363f"/><path d="M1030 678 q16 -8 32 0" stroke="#dff1ff" stroke-width="3" fill="none" opacity=".6"/>
  <g transform="translate(255 645) scale(.95)">${keeperSVG('wave')}</g>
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
