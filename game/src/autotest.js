// autotest.js — the keeper plays his own night, start to finish.
//
// One job: prove the game can be beaten through its real click handlers.
// ?autotest=1 walks the full solution — including instructive mistakes
// (a match struck over a dry wick, oil waved at the lens, a signal flash
// sent before the beam arrives) and every optional star — using
// handleHotspot/handleItem exactly as a player's mouse would, opens and
// closes the journal along the way, times three clean flashes to the
// sweeping beam, then publishes window.__autotest for the gate to read.

import { perfectNight } from './puzzles.js';

export function runAutotest(game, ctl) {
  const steps = [];
  const doClick = (id) => { steps.push(`click:${id}`); ctl.handleHotspot(id); };
  const doItem = (id) => { steps.push(`item:${id}`); ctl.handleItem(id); };
  const useOn = (item, id) => { doItem(item); doClick(id); };
  const tick = (n) => { for (let i = 0; i < n; i++) { steps.push('tick'); ctl.applyAction({ type: 'tick' }); } };

  try {
    ctl.beginGame();
    doClick('logbook'); // storm warning + key hint
    doClick('radio'); // the Meridian is coming
    doClick('telescope');
    doClick('stairsDown'); // to the cottage
    doClick('mat'); // lift the mat
    doClick('key'); // take the brass key
    doClick('photograph'); // star: remember Mara
    doClick('cloth'); // take the lens cloth
    doClick('sardine'); // take the sardines
    useOn('sardine', 'cat'); // star: feed Marmalade
    doClick('stairsUp'); // back to the lamp room
    useOn('matches', 'lamp'); // mistake: no matches yet — harmless no-op path
    useOn('key', 'cabinet'); // unlock
    doClick('cabinet'); // open
    doClick('oil'); // take oil
    doClick('matches'); // take matches
    useOn('matches', 'lamp'); // mistake: dry wick refusal
    useOn('oil', 'lens'); // mistake: oil on lens refusal
    useOn('oil', 'lamp'); // fill
    useOn('matches', 'lamp'); // mistake: dirty lens refusal
    useOn('cloth', 'lens'); // clean
    useOn('matches', 'lamp'); // light!
    doClick('window'); // see her safe in the beam
    doClick('stairsDown');
    doClick('doorOut'); // to the dock
    doClick('shell'); // star: the seashell
    doClick('gull');
    doClick('ship'); // mistake: signal with no flags — refusal
    doClick('flagRed'); // wrong pair, part one
    doClick('flagYellow');
    doClick('flagpole'); // mistake: wrong hoist — refusal
    doClick('flagRed'); // lower both
    doClick('flagYellow');
    doClick('flagWhite'); // wrong order: white first
    doClick('flagBlue');
    doClick('ship'); // mistake: white over blue — refusal
    doClick('flagWhite'); // lower both again
    doClick('flagBlue');
    doClick('flagBlue'); // blue over white, correct
    doClick('flagWhite');
    doClick('flagRed'); // mistake: third flag — halyard full refusal
    steps.push('journal:open'); ctl.applyAction({ type: 'journal' }); // read the night so far
    steps.push('journal:close'); ctl.applyAction({ type: 'journal' });
    // The timed finale. The beam starts at phase 0 — off the ship.
    doClick('ship'); // mistake: flash sent too soon — a miss, never a lock
    tick(3); // phase 3 — the beam crosses her
    doClick('ship'); // flash one
    tick(1); // phase 4 — still on her
    doClick('ship'); // flash two
    tick(7); // phase 3 again
    doClick('ship'); // flash three — win
  } catch (err) {
    game.errors.push(String(err && err.stack || err));
  }

  const s = game.state;
  window.__autotest = {
    done: true,
    won: s.won,
    steps: steps.length,
    stepList: steps,
    errors: game.errors,
    stars: s.won ? [true, s.taken.shell, s.flags.photoSeen, s.flags.catFed] : [],
    clicks: s.clicks,
    flashes: s.signal.flashes,
    misses: s.signal.misses,
    perfect: perfectNight(s),
  };
  document.title = s.won && perfectNight(s) && game.errors.length === 0 ? 'AUTOTEST PASS' : 'AUTOTEST FAIL';
}
