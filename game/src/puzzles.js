// puzzles.js — the state machine of the night.
//
// One job: game logic, and nothing else. dispatch(state, action) is a pure
// transition — same state + same action = same next state and events, no
// randomness, no DOM. The UI, the autotest, and the perfection gate all
// drive this one function, so what is tested is exactly what is played.
// The chain is monotonic (flags only turn on, items never consumed, every
// scene always reachable), which is why the game has no soft-locks — the
// gate proves it over the whole reachable state space.
//
// Actions:
//   { type: 'begin' }                        title -> play
//   { type: 'restart' }                      fresh night
//   { type: 'click', hotspot }               examine / take / travel / signal
//   { type: 'select', item }                 pick an inventory item up
//   { type: 'deselect' }                     put it back down
//   { type: 'use', item, hotspot }           use item on hotspot
//   { type: 'journal' }                      open/close tonight's journal
//   { type: 'tick' }                         the beam sweeps one step (dock, lamp lit)
//
// Events returned for the UI to perform:
//   { kind: 'say', lines: [{speaker, text}] }  dialogue to show
//   { kind: 'take', item }                     item joins the inventory
//   { kind: 'scene', scene }                   keeper travelled
//   { kind: 'sound', name }                    a procedural sound cue
//   { kind: 'win' }                            the Meridian is safe

import { HOTSPOT_BY_ID, visibleHotspots } from './hotspots.js';
import { ITEM_IDS } from './inventory.js';
import { examineLine, SUCCESS, USE, FALLBACK, ELIAS, signalRefusal, SIGNAL } from './dialogue.js';

/** The four signal pennants on the dock rail, in rail order. */
export const FLAG_IDS = ['flagBlue', 'flagWhite', 'flagRed', 'flagYellow'];

/** The hoist the Meridian needs: blue over white (first raised flies on top). */
export const CORRECT_HOIST = ['flagBlue', 'flagWhite'];

export function flagsCorrect(s) {
  return s.flagsUp.length === 2 && s.flagsUp[0] === CORRECT_HOIST[0] && s.flagsUp[1] === CORRECT_HOIST[1];
}

/** Storm intensity 0..3, derived from progress: the stakes meter. */
export function stormLevel(s) {
  const f = s.flags;
  if (f.lampLit) return 3;
  if (f.lampFilled || f.lensClean) return 2;
  if (f.stormKnown) return 1;
  return 0;
}

// The beam-signal finale. Once the lamp burns, its beam sweeps the sea in
// BEAM_PERIOD steps, one per tick, and ticks turn only at the dock. The
// beam crosses the Meridian on BEAM_ON_SHIP phases — a signal sent then is
// a clean flash; three win the night. A mistimed flash misses (the sweep
// always comes round, so a miss never strands the game), and after
// STEADY_AFTER misses the next signal is sent steady and always lands.
// Phase, flashes, and misses live in state, so the gate explores the
// finale like everything else.
export const BEAM_PERIOD = 8;
export const BEAM_ON_SHIP = [3, 4];
export const FLASHES_TO_WIN = 3;
export const STEADY_AFTER = 3;

export function beamOnShip(s) {
  return BEAM_ON_SHIP.includes(s.beamPhase);
}

/** Tonight's journal entries, derived from progress, in canonical order. */
export function journalEntries(s) {
  const f = s.flags, t = s.taken;
  const has = {
    storm: f.stormKnown,
    key: t.key,
    cabinet: f.cabinetOpen,
    lamp: f.lampLit,
    flags: flagsCorrect(s),
    shell: t.shell,
    photo: f.photoSeen,
    cat: f.catFed,
    signal: s.signal.flashes >= FLASHES_TO_WIN,
    steady: s.won && s.signal.flashes < FLASHES_TO_WIN,
  };
  return ['storm', 'key', 'cabinet', 'lamp', 'flags', 'shell', 'photo', 'cat', 'signal', 'steady']
    .filter((id) => has[id]);
}

/** A perfect night: the ship saved by three clean flashes, every star kept. */
export function perfectNight(s) {
  return s.won && s.signal.flashes >= FLASHES_TO_WIN && stars(s).every((x) => x.earned);
}

export function initialState() {
  return {
    started: false,
    won: false,
    scene: 'lamp',
    flags: {
      stormKnown: false, // logbook or radio: the Meridian needs the light
      keyHint: false, // logbook: spare key under the mat
      signalKnown: false, // logbook's signal table: blue over white
      matLifted: false, // doormat lifted, key revealed
      cabinetUnlocked: false,
      cabinetOpen: false,
      lampFilled: false,
      lensClean: false,
      lampLit: false,
      photoSeen: false, // optional star: Mara's photograph
      catFed: false, // optional star: Marmalade fed
    },
    flagsUp: [], // signal pennants flying, first raised on top (max two)
    taken: { key: false, oil: false, matches: false, cloth: false, shell: false, sardine: false },
    inventory: [],
    selected: null,
    beamPhase: 0, // where the sweeping beam points, 0..BEAM_PERIOD-1 (ticks at the dock)
    signal: { flashes: 0, misses: 0 }, // the finale: clean flashes home, mistimed attempts
    journalOpen: false, // tonight's journal overlay
    clicks: 0,
  };
}

const clone = (s) => structuredClone(s);
const say = (lines) => ({ kind: 'say', lines });
const one = (text) => say([{ speaker: ELIAS, text }]);

function takeItem(s, item, events, lines) {
  s.taken[item] = true;
  s.inventory.push(item);
  events.push({ kind: 'take', item }, { kind: 'sound', name: 'take' });
  if (lines) events.push(say(lines));
}

/** The one-line objective shown at the top of the screen. */
export function objective(s) {
  const f = s.flags, t = s.taken;
  if (s.won) return 'The Meridian is safe. Dawn breaks over a quiet sea.';
  if (!f.stormKnown) return 'A quiet night — so far. Check the logbook and the radio.';
  if (!t.key) return 'The Meridian needs the light! Find the spare key — under the cottage mat.';
  if (!f.cabinetOpen) return 'Unlock the supply cabinet in the lamp room.';
  if (!t.oil || !t.matches) return 'Take the oil can and the matches from the cabinet.';
  if (!t.cloth) return 'Fetch the lens cloth from the cottage shelf.';
  if (!f.lampFilled) return 'Fill the lamp with oil.';
  if (!f.lensClean) return 'Clean the lens with the cloth.';
  if (!f.lampLit) return 'Light the lamp with a match.';
  if (!flagsCorrect(s)) {
    return f.signalKnown
      ? 'The light burns! Hoist the warning flags at the dock — blue over white.'
      : 'The light burns! The Meridian needs warning flags too — the logbook\'s signal table says which.';
  }
  if (s.signal.misses >= STEADY_AFTER) {
    return 'Steady signal now: click the Meridian and hold her in the light.';
  }
  return `Blue over white flies true. Flash her as the beam crosses her — ${s.signal.flashes} of ${FLASHES_TO_WIN} flashes home.`;
}

/** Stars for the win screen: one for the light, three for kindness/curiosity. */
export function stars(s) {
  return [
    { id: 'lamp', label: 'Lit the Lamp', earned: s.won },
    { id: 'shell', label: 'Found the Seashell', earned: s.taken.shell },
    { id: 'photo', label: 'Remembered Mara', earned: s.flags.photoSeen },
    { id: 'cat', label: 'Fed Marmalade', earned: s.flags.catFed },
  ];
}

/** Every action the player could legally take from this state. */
export function legalActions(s) {
  if (!s.started) return [{ type: 'begin' }];
  if (s.won) return [{ type: 'restart' }];
  const actions = [];
  for (const h of visibleHotspots(s)) actions.push({ type: 'click', hotspot: h.id });
  for (const item of s.inventory) {
    actions.push({ type: 'select', item });
    for (const h of visibleHotspots(s)) actions.push({ type: 'use', item, hotspot: h.id });
    // Pocket uses: try one held object on another (or examine it by using
    // it on itself). The pockets are always in reach, so these pairs are
    // attemptable wherever Elias stands.
    for (const target of s.inventory) actions.push({ type: 'use', item, hotspot: target });
  }
  if (s.selected) actions.push({ type: 'deselect' });
  actions.push({ type: 'journal' });
  // The beam sweeps only where the signal is sent: lamp lit, at the dock.
  if (s.flags.lampLit && s.scene === 'dock') actions.push({ type: 'tick' });
  return actions;
}

function clickHotspot(s, id, events) {
  const h = HOTSPOT_BY_ID[id];
  if (!h) return;
  // Travel.
  if (h.exit) {
    s.scene = h.exit;
    s.selected = null;
    events.push({ kind: 'scene', scene: h.exit }, { kind: 'sound', name: 'steps' });
    events.push(say(examineLine(id, s)));
    return;
  }
  // The examine lines are read BEFORE the click changes anything: a first
  // look must speak its first-look lines (the logbook's contents, the mat's
  // secret), and only later clicks see the changed state.
  const lines = examineLine(id, s);
  switch (id) {
    case 'logbook':
      s.flags.stormKnown = true;
      s.flags.keyHint = true;
      s.flags.signalKnown = true;
      events.push({ kind: 'sound', name: 'page' });
      break;
    case 'radio':
      s.flags.stormKnown = true;
      events.push({ kind: 'sound', name: 'radio' });
      break;
    case 'mat':
      if (!s.flags.matLifted) {
        s.flags.matLifted = true;
        events.push({ kind: 'sound', name: 'lift' });
      }
      break;
    case 'key':
      takeItem(s, 'key', events);
      break;
    case 'cabinet':
      if (s.flags.cabinetUnlocked && !s.flags.cabinetOpen) {
        s.flags.cabinetOpen = true;
        events.push({ kind: 'sound', name: 'creak' });
      } else if (!s.flags.cabinetUnlocked) {
        events.push({ kind: 'sound', name: 'locked' });
      }
      break;
    case 'oil':
      takeItem(s, 'oil', events);
      break;
    case 'matches':
      takeItem(s, 'matches', events);
      break;
    case 'cloth':
      takeItem(s, 'cloth', events);
      break;
    case 'sardine':
      takeItem(s, 'sardine', events);
      break;
    case 'shell':
      takeItem(s, 'shell', events);
      break;
    case 'photograph':
      s.flags.photoSeen = true;
      break;
    case 'ship':
    case 'flagpole':
      if (s.flags.lampLit) {
        if (flagsCorrect(s)) signalAttempt(s, events);
        else events.push(say(signalRefusal(s)));
        return;
      }
      break;
    case 'flagBlue':
    case 'flagWhite':
    case 'flagRed':
    case 'flagYellow': {
      const at = s.flagsUp.indexOf(id);
      if (at >= 0) {
        s.flagsUp.splice(at, 1);
        events.push({ kind: 'sound', name: 'flag' });
      } else if (s.flagsUp.length < 2) {
        s.flagsUp.push(id);
        events.push({ kind: 'sound', name: 'flag' });
      }
      // Flags are the one exception to pre-read lines: their line describes
      // the hoist as it stands AFTER the toggle.
      events.push(say(examineLine(id, s)));
      return;
    }
    case 'gull':
      events.push({ kind: 'sound', name: 'gull' });
      break;
    default:
      break;
  }
  events.push(say(lines));
}

/**
 * One timed signal attempt (lamp lit, blue over white flying). A flash
 * sent as the beam crosses the Meridian counts; three clean flashes win.
 * A mistimed flash misses — the sweep always comes round again — and
 * after STEADY_AFTER misses the next attempt is sent steady and always
 * lands. No path here can strand the night.
 */
function signalAttempt(s, events) {
  const sig = s.signal;
  if (sig.misses >= STEADY_AFTER) {
    s.won = true;
    s.selected = null;
    events.push(say(s.flags.signalKnown ? SIGNAL.steadyWin : SIGNAL.steadyWinLucky), { kind: 'sound', name: 'horn' }, { kind: 'win' });
    return;
  }
  if (beamOnShip(s)) {
    sig.flashes += 1;
    if (sig.flashes >= FLASHES_TO_WIN) {
      s.won = true;
      s.selected = null;
      events.push(say(s.flags.signalKnown ? SUCCESS.signalShip : SUCCESS.signalShipLucky), { kind: 'sound', name: 'horn' }, { kind: 'win' });
    } else {
      events.push({ kind: 'sound', name: 'flash' }, say(sig.flashes === 1 ? SIGNAL.flash1 : SIGNAL.flash2));
    }
    return;
  }
  sig.misses += 1;
  if (sig.misses >= STEADY_AFTER) {
    events.push({ kind: 'sound', name: 'miss' }, say(SIGNAL.steadyArmed));
  } else {
    const short = s.beamPhase < BEAM_ON_SHIP[0];
    events.push({ kind: 'sound', name: 'miss' }, say(short ? SIGNAL.missShort : SIGNAL.missPast));
  }
}

function useItem(s, item, id, events) {
  const f = s.flags;
  // The five real puzzle uses (plus the lamp's two instructive refusals).
  if (item === 'key' && id === 'cabinet') {
    if (!f.cabinetUnlocked) {
      f.cabinetUnlocked = true;
      events.push({ kind: 'sound', name: 'unlock' }, say(SUCCESS.unlockCabinet));
    } else {
      events.push(one('Already unlocked. One pull on the door and we\'re in.'));
    }
    return;
  }
  if (item === 'oil' && id === 'lamp') {
    if (!f.lampFilled) {
      f.lampFilled = true;
      events.push({ kind: 'sound', name: 'pour' }, say(SUCCESS.fillLamp));
    } else {
      events.push(one('Full to the brim already. Any more and she\'d slosh over the gallery rail.'));
    }
    return;
  }
  if (item === 'cloth' && id === 'lens') {
    if (!f.lensClean) {
      f.lensClean = true;
      events.push({ kind: 'sound', name: 'polish' }, say(SUCCESS.cleanLens));
    } else {
      events.push(one('Already shining. One more wipe and I\'ll polish a hole in it.'));
    }
    return;
  }
  if (item === 'matches' && id === 'lamp') {
    if (f.lampLit) {
      events.push(one('She\'s already burning, steady and bright. Save the matches for the kettle.'));
    } else if (!f.lampFilled) {
      events.push({ kind: 'sound', name: 'strike' }, say(SUCCESS.lampDry));
    } else if (!f.lensClean) {
      events.push({ kind: 'sound', name: 'strike' }, say(SUCCESS.lampDirty));
    } else {
      f.lampLit = true;
      events.push({ kind: 'sound', name: 'ignite' }, say(SUCCESS.lightLamp));
    }
    return;
  }
  if (item === 'sardine' && id === 'cat') {
    if (!f.catFed) {
      f.catFed = true;
      events.push({ kind: 'sound', name: 'purr' }, say(SUCCESS.feedCat));
    } else {
      events.push(one('She\'s had her sardines. A second tin would make her emperor, and she knows it.'));
    }
    return;
  }
  // Every other combination has its own written line.
  const line = USE[id] && USE[id][item];
  events.push(one(line || FALLBACK));
}

/** Apply one action. Returns { state, events }; the input state is untouched. */
export function dispatch(state, action) {
  const s = clone(state);
  const events = [];
  if (!action || typeof action.type !== 'string') return { state: s, events };
  if (action.type === 'restart') return { state: initialState(), events };
  if (action.type === 'begin') {
    if (!s.started) {
      s.started = true;
      events.push(say([
        { speaker: 'Narrator', text: 'The last night of October, 1962. Elias Marr, keeper of the point light for forty years, makes his evening round.' },
        { speaker: ELIAS, text: 'Wind\'s rising. Barometer\'s falling. Let\'s see what the night has written for me.' },
      ]));
    }
    return { state: s, events };
  }
  if (!s.started || s.won) return { state: s, events };

  if (action.type === 'select') {
    if (s.inventory.includes(action.item)) {
      s.selected = s.selected === action.item ? null : action.item;
      events.push({ kind: 'sound', name: 'select' });
    }
    return { state: s, events };
  }
  if (action.type === 'deselect') {
    s.selected = null;
    return { state: s, events };
  }
  if (action.type === 'journal') {
    s.journalOpen = !s.journalOpen;
    if (s.journalOpen) events.push({ kind: 'sound', name: 'page' });
    return { state: s, events };
  }
  if (action.type === 'tick') {
    // One sweep step. Ticks turn only where the beam can be read: the
    // lamp lit, Elias at the dock. Elsewhere the phase holds.
    if (s.flags.lampLit && s.scene === 'dock') {
      s.beamPhase = (s.beamPhase + 1) % BEAM_PERIOD;
    }
    return { state: s, events };
  }
  if (action.type === 'click') {
    const h = HOTSPOT_BY_ID[action.hotspot];
    if (!h || h.scene !== s.scene || (h.visible && !h.visible(s))) return { state: s, events };
    s.clicks += 1;
    if (s.selected) {
      // Clicking a hotspot with an item in hand is a use.
      const item = s.selected;
      s.selected = null;
      useItem(s, item, action.hotspot, events);
    } else {
      clickHotspot(s, action.hotspot, events);
    }
    return { state: s, events };
  }
  if (action.type === 'use') {
    if (!ITEM_IDS.includes(action.item) || !s.inventory.includes(action.item)) return { state: s, events };
    const h = HOTSPOT_BY_ID[action.hotspot];
    if (!h) return { state: s, events };
    s.clicks += 1;
    s.selected = null;
    // A use aimed at another scene's hotspot still answers with its specific
    // line (Elias considers it) rather than silence — coverage stays total.
    useItem(s, action.item, action.hotspot, events);
    return { state: s, events };
  }
  return { state: s, events };
}
