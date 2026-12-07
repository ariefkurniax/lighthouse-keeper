// render.js — state becomes pixels.
//
// One job: draw the current game state into the DOM. The stage SVG is
// rebuilt from scenes.js on every state change (a pure function of
// state); hotspot markers, the keeper, inventory, objective, stars, and
// journal are refreshed. Walking animation is presentation only —
// puzzles.js has already decided what happens.

import { stageSVG, keeperSVG, winSVG, coverSVG } from './scenes.js';
import { visibleHotspots, SCENES } from './hotspots.js';
import { ITEMS, ITEM_ICONS } from './inventory.js';
import { objective, stars, stormLevel, journalEntries, perfectNight, FLASHES_TO_WIN } from './puzzles.js';
import { JOURNAL_TEXT, JOURNAL_CLOSING } from './dialogue.js';

const $ = (id) => document.getElementById(id);
const SVGNS = 'http://www.w3.org/2000/svg';

export const view = {
  keeperX: 640,
  facing: 1,
  walking: false,
  focusIndex: -1,
  pose: 'idle', // idle | pour | light | signal — set by main.js on actions
};

let walkAnim = null;

/** Keeper feet baseline per scene (stage coordinates). */
const FEET_Y = { lamp: 648, cottage: 648, dock: 652 };
const KEEPER_SCALE = 1.3;

export function renderCover() {
  const host = $('coverArt');
  if (host) host.innerHTML = coverSVG();
}

export function renderAll(state) {
  $('stageHost').innerHTML = stageSVG(state);
  drawKeeper(state);
  drawHotspots(state);
  renderTopbar(state);
  renderInventory(state);
  renderJournal(state);
}

/**
 * Tonight's journal overlay: the entries earned so far, read back in
 * order. Pure presentation — entries are derived in puzzles.js.
 */
function renderJournal(state) {
  const overlay = $('journalOverlay');
  if (!overlay) return;
  overlay.classList.toggle('shown', state.journalOpen);
  const entries = journalEntries(state);
  $('journalList').innerHTML = entries.length
    ? entries.map((id) => `<li>${JOURNAL_TEXT[id]}</li>`).join('')
    : '<li class="journal-blank">Nothing written yet. The night is young, and so is the storm.</li>';
  const btn = $('journalBtn');
  if (btn) btn.textContent = `Journal (J)${entries.length ? ` · ${entries.length}` : ''}`;
}

export function drawKeeper(state) {
  const g = $('keeper');
  if (!g) return;
  const y = FEET_Y[state.scene];
  g.innerHTML = keeperSVG(view.walking ? 'idle' : view.pose);
  g.setAttribute('transform', `translate(${view.keeperX} ${y}) scale(${view.facing * KEEPER_SCALE} ${KEEPER_SCALE})`);
  g.classList.toggle('walking', view.walking);
}

function drawHotspots(state) {
  const layer = $('hotspotLayer');
  if (!layer) return;
  layer.innerHTML = '';
  const list = visibleHotspots(state);
  list.forEach((h, i) => {
    const [x, y, w, hh] = h.rect;
    const g = document.createElementNS(SVGNS, 'g');
    g.setAttribute('class', 'hotspot' + (i === view.focusIndex ? ' focused' : ''));
    g.dataset.hotspot = h.id;
    const rect = document.createElementNS(SVGNS, 'rect');
    rect.setAttribute('x', x); rect.setAttribute('y', y);
    rect.setAttribute('width', w); rect.setAttribute('height', hh);
    rect.setAttribute('rx', 14);
    rect.setAttribute('class', 'hotspot-rect');
    g.appendChild(rect);
    const halo = document.createElementNS(SVGNS, 'circle');
    halo.setAttribute('cx', x + w / 2); halo.setAttribute('cy', y + 14);
    halo.setAttribute('r', 17); halo.setAttribute('class', 'hotspot-halo');
    g.appendChild(halo);
    const dot = document.createElementNS(SVGNS, 'circle');
    dot.setAttribute('cx', x + w / 2); dot.setAttribute('cy', y + 14);
    dot.setAttribute('r', 8); dot.setAttribute('class', 'hotspot-dot');
    g.appendChild(dot);
    const label = document.createElementNS(SVGNS, 'g');
    label.setAttribute('class', 'hotspot-label');
    const tw = h.label.length * 9.5 + 22;
    const lx = Math.max(8, Math.min(1272 - tw, x + w / 2 - tw / 2));
    // Labels for floor-level hotspots go above the rect, clear of the pocket strip.
    const ly = y + 56 > 612 ? y - 44 : y + 26;
    const bg = document.createElementNS(SVGNS, 'rect');
    bg.setAttribute('x', lx); bg.setAttribute('y', ly);
    bg.setAttribute('width', tw); bg.setAttribute('height', 30); bg.setAttribute('rx', 15);
    bg.setAttribute('class', 'label-bg');
    label.appendChild(bg);
    const text = document.createElementNS(SVGNS, 'text');
    text.setAttribute('x', lx + tw / 2); text.setAttribute('y', ly + 21);
    text.setAttribute('text-anchor', 'middle'); text.setAttribute('class', 'label-text');
    text.textContent = h.label;
    label.appendChild(text);
    g.appendChild(label);
    layer.appendChild(g);
  });
}

function renderTopbar(state) {
  $('sceneName').textContent = SCENES[state.scene].name;
  $('objective').textContent = objective(state);
  const earned = stars(state).filter((x) => x.earned).length;
  $('starCount').textContent = '★'.repeat(earned) + '☆'.repeat(4 - earned);
  const lvl = stormLevel(state);
  const fill = $('stormFill');
  if (fill) {
    fill.style.width = `${(lvl / 3) * 100}%`;
    fill.className = `storm-lvl-${lvl}`;
  }
  const meter = $('stormMeter');
  if (meter) meter.title = ['Storm: quiet — so far', 'Storm: warning in force', 'Storm: rising fast', 'Storm: at its worst — and the light is lit'][lvl];
}

function renderInventory(state) {
  const strip = $('inventory');
  strip.innerHTML = '';
  const slots = Math.max(6, state.inventory.length);
  for (let i = 0; i < slots; i++) {
    const item = state.inventory[i];
    const div = document.createElement('div');
    div.className = 'slot' + (item ? ' filled' : '') + (item && state.selected === item ? ' selected' : '');
    if (item) {
      div.dataset.item = item;
      div.title = `${ITEMS[item].name} — ${ITEMS[item].hint}`;
      div.innerHTML = `${ITEM_ICONS[item]}<span>${ITEMS[item].name}</span>`;
      div.setAttribute('role', 'button');
      div.setAttribute('aria-label', ITEMS[item].name);
    } else {
      div.innerHTML = '<span class="slot-empty">·</span>';
    }
    strip.appendChild(div);
  }
  $('selectedHint').textContent = state.selected
    ? `Using: ${ITEMS[state.selected].name} — click a place to use it, another pocket object to try them together, or the ${ITEMS[state.selected].name} again to examine it (Esc to put away)`
    : 'Click a thing to examine it. Click an object in your pockets, then a place — or another object — to use it.';
}

/** Walk the keeper to x, then call done(). Instant when `instant` (shots/autotest). */
export function walkTo(state, x, done, instant = false) {
  if (walkAnim) cancelAnimationFrame(walkAnim);
  if (instant || Math.abs(view.keeperX - x) < 4) {
    view.keeperX = x; view.walking = false;
    drawKeeper(state);
    done();
    return;
  }
  view.facing = x >= view.keeperX ? 1 : -1;
  view.walking = true;
  view.pose = 'idle';
  drawKeeper(state);
  const from = view.keeperX;
  const dist = Math.abs(x - from);
  const dur = Math.max(180, (dist / 300) * 1000);
  const t0 = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - t0) / dur);
    view.keeperX = from + (x - from) * p;
    const bob = Math.abs(Math.sin(p * dist / 14)) * 5;
    const g = $('keeper');
    if (g) g.setAttribute('transform', `translate(${view.keeperX} ${FEET_Y[state.scene] - bob}) scale(${view.facing * KEEPER_SCALE} ${KEEPER_SCALE})`);
    if (p < 1) { walkAnim = requestAnimationFrame(step); return; }
    view.walking = false;
    drawKeeper(state);
    done();
  };
  walkAnim = requestAnimationFrame(step);
}

export function showWin(state, seconds) {
  $('winArt').innerHTML = winSVG();
  const perfect = perfectNight(state);
  $('winTitle').textContent = perfect ? 'A Perfect Night' : 'The Light Holds';
  const list = $('winStars');
  list.innerHTML = stars(state)
    .map((x) => `<li class="${x.earned ? 'earned' : 'missed'}">${x.earned ? '★' : '☆'} ${x.label}${x.earned ? '' : ' — not this night'}</li>`)
    .join('');
  const mm = Math.floor(seconds / 60), ss = String(seconds % 60).padStart(2, '0');
  const timePart = seconds > 4 ? `Night kept in ${mm}:${ss} · ` : '';
  const signalPart = state.signal.flashes >= FLASHES_TO_WIN
    ? 'three clean flashes, each on the beam'
    : 'a steady signal, sent slow and sure';
  $('winStats').textContent = `The Meridian is safe — ${signalPart}. ${timePart}${state.clicks} actions · ${stars(state).filter((x) => x.earned).length} of 4 stars.`;
  // The journal recap: tonight's entries, closed by Elias's hand.
  const recap = $('winJournal');
  if (recap) {
    recap.innerHTML = journalEntries(state)
      .map((id) => `<li>${JOURNAL_TEXT[id]}</li>`)
      .join('') + `<li class="journal-closing">${perfect ? JOURNAL_CLOSING.perfect : JOURNAL_CLOSING.kept}</li>`;
  }
  $('winOverlay').classList.add('shown');
}

export function hideWin() { $('winOverlay').classList.remove('shown'); }
