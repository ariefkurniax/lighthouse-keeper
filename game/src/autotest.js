// autotest.js — the keeper plays his own night, start to finish.
//
// One job: prove the game can be beaten through its real click handlers.
// ?autotest=1 walks the full solution — including two instructive mistakes
// (a match struck over a dry wick, oil waved at the lens) and every
// optional star — using handleHotspot/handleItem exactly as a player's
// mouse would, then publishes window.__autotest for the gate to read.

export function runAutotest(game, ctl) {
  const steps = [];
  const doClick = (id) => { steps.push(`click:${id}`); ctl.handleHotspot(id); };
  const doItem = (id) => { steps.push(`item:${id}`); ctl.handleItem(id); };
  const useOn = (item, id) => { doItem(item); doClick(id); };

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
    doClick('flagpole'); // signal — win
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
  };
  document.title = s.won && game.errors.length === 0 ? 'AUTOTEST PASS' : 'AUTOTEST FAIL';
}
