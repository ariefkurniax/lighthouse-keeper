// main.js — boot and conduct the night.
//
// One job: hold the live game state, turn player gestures into puzzles.js
// actions (walking Elias to the spot first), and perform the events the
// logic returns. All rules live in puzzles.js; this is stage management.

import { initialState, dispatch } from './puzzles.js';
import { HOTSPOT_BY_ID, visibleHotspots } from './hotspots.js';
import { renderAll, walkTo, view, showWin, hideWin, renderCover } from './render.js';
import { Sound } from './audio.js';
import { bindInput } from './input.js';
import { applyShot } from './shots.js';
import { runAutotest } from './autotest.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
export const INSTANT = params.has('autotest') || params.has('shot');

export const game = {
  state: initialState(),
  sound: new Sound(),
  startedAt: null,
  errors: [],
};

window.addEventListener('error', (ev) => game.errors.push(String(ev.message || ev.error)));

// ---------------------------------------------------------------- dialogue
const dlg = { queue: [], typing: false, timer: null, full: '', holdLast: false };

function showLine(line) {
  const box = $('dialogue');
  box.classList.add('shown');
  $('dlgSpeaker').textContent = line.speaker;
  dlg.full = line.text;
  const el = $('dlgText');
  if (INSTANT) { el.textContent = line.text; dlg.typing = false; return; }
  dlg.typing = true;
  el.textContent = '';
  let i = 0;
  clearInterval(dlg.timer);
  dlg.timer = setInterval(() => {
    i += 2;
    el.textContent = line.text.slice(0, i);
    if (i >= line.text.length) { clearInterval(dlg.timer); dlg.typing = false; }
  }, 16);
}

export function dialogueBusy() {
  return dlg.queue.length > 0 || $('dialogue').classList.contains('shown');
}

/** Advance: finish typing, else next line, else close (unless holding). */
export function advanceDialogue() {
  if (dlg.typing) {
    clearInterval(dlg.timer);
    $('dlgText').textContent = dlg.full;
    dlg.typing = false;
    return;
  }
  if (dlg.queue.length > 0) { showLine(dlg.queue.shift()); return; }
  if (!dlg.holdLast) $('dialogue').classList.remove('shown');
  maybeWin();
}

function queueLines(lines) {
  if (!lines.length) return;
  if (!$('dialogue').classList.contains('shown')) {
    showLine(lines[0]);
    dlg.queue.push(...lines.slice(1));
  } else {
    dlg.queue.push(...lines);
  }
  if (INSTANT && !params.has('shot')) {
    // Autotest: drain instantly so the playthrough never waits on prose.
    while (dlg.queue.length) showLine(dlg.queue.shift());
    $('dialogue').classList.remove('shown');
  }
}

function maybeWin() {
  if (game.state.won && !$('winOverlay').classList.contains('shown')) {
    const secs = game.startedAt ? Math.round((Date.now() - game.startedAt) / 1000) : 0;
    showWin(game.state, secs);
  }
}

// ---------------------------------------------------------------- actions
const ENTRY_X = { lamp: 200, cottage: 160, dock: 220 };

export function applyAction(action) {
  const before = game.state;
  const { state, events } = dispatch(game.state, action);
  game.state = state;
  // Poses: Elias acts out what the logic just did (pour, light, signal).
  if (!before.flags.lampFilled && state.flags.lampFilled) setPose('pour');
  else if (!before.flags.lampLit && state.flags.lampLit) setPose('light');
  else if (state.flagsUp.length > before.flagsUp.length) setPose('signal');
  else if (state.signal.flashes > before.signal.flashes || state.signal.misses > before.signal.misses) setPose('signal');
  let travelled = false;
  for (const ev of events) {
    if (ev.kind === 'sound') game.sound.play(ev.name);
    if (ev.kind === 'scene') {
      travelled = true;
      view.keeperX = ENTRY_X[ev.scene] ?? 640;
      view.focusIndex = -1;
    }
    if (ev.kind === 'say') queueLines(ev.lines);
  }
  renderAll(game.state);
  if (travelled) $('status').textContent = `Elias arrives: ${game.state.scene}.`;
  maybeWin();
  return events;
}

/** The one path every hotspot activation takes: walk there, then act. */
export function handleHotspot(id) {
  if (!game.state.started || game.state.won) return;
  if (dialogueBusy() && !INSTANT) { advanceDialogue(); return; }
  const h = HOTSPOT_BY_ID[id];
  if (!h) return;
  walkTo(game.state, h.stand, () => applyAction({ type: 'click', hotspot: id }), INSTANT);
}

export function handleItem(item) {
  if (!game.state.started || game.state.won) return;
  game.sound.unlock();
  const held = game.state.selected;
  if (held && held !== item) {
    // One pocket object tried on another.
    applyAction({ type: 'use', item: held, hotspot: item });
  } else if (held === item) {
    // Clicking the held object again examines it (and puts it away).
    applyAction({ type: 'use', item, hotspot: item });
  } else {
    applyAction({ type: 'select', item });
  }
}

/** Open/close tonight's journal (a real state in puzzles.js). */
export function toggleJournal() {
  if (!game.state.started || game.state.won) return;
  game.sound.unlock();
  applyAction({ type: 'journal' });
}

// The beam sweep: while the lamp burns and Elias stands at the dock, the
// beam advances one step every 450ms. The tick is a logic action, so the
// finale's timing is the sweep the gate explores. Shots and the autotest
// dispatch their own ticks (deterministic frames); the interval stands
// down in INSTANT mode.
if (!INSTANT) {
  setInterval(() => {
    const s = game.state;
    if (s.started && !s.won && s.flags.lampLit && s.scene === 'dock' && !dialogueBusy()) {
      applyAction({ type: 'tick' });
    }
  }, 450);
}

export function beginGame() {
  game.sound.unlock();
  game.startedAt = Date.now();
  $('titleOverlay').classList.remove('shown');
  applyAction({ type: 'begin' });
}

let poseToken = 0;
function setPose(pose) {
  view.pose = pose;
  const token = ++poseToken;
  if (!INSTANT) {
    setTimeout(() => {
      if (token === poseToken && view.pose === pose) { view.pose = 'idle'; renderAll(game.state); }
    }, 2200);
  }
}

export function restartGame() {
  hideWin();
  game.state = initialState();
  view.keeperX = 640; view.focusIndex = -1; view.pose = 'idle';
  dlg.queue = []; dlg.holdLast = false;
  $('dialogue').classList.remove('shown');
  $('titleOverlay').classList.add('shown');
  renderAll(game.state);
}

// ---------------------------------------------------------------- boot
renderCover();
renderAll(game.state);
bindInput(game, {
  handleHotspot, handleItem, advanceDialogue, beginGame, restartGame, toggleJournal,
  deselect: () => applyAction({ type: 'deselect' }),
});

// Deterministic handle for the perfection gate: drive the same dispatch the
// UI uses, read serializable state, enumerate legal actions.
import { legalActions } from './puzzles.js';
window.__game = {
  get state() { return game.state; },
  dispatch: (action) => applyAction(action),
  legalActions: () => legalActions(game.state),
};

if (params.has('shot')) {
  applyShot(params.get('shot'), game, { applyAction, handleHotspot, showLine, queueLines, dlg });
} else if (params.has('autotest')) {
  runAutotest(game, { beginGame, handleHotspot, handleItem, applyAction });
}
