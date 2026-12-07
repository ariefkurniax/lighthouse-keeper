// shots.js — genuine moments, staged for the camera.
//
// One job: the four screenshot states, each reached by playing the real
// game through its real handlers (no state faked): ignition in the lamp
// room, the timed finale at the dock with two flashes home, a perfect
// night at dawn. Only presentation differs: one label holds, dialogue
// holds its final line, the pose freezes mid-action.

import { view, renderAll } from './render.js';
import { visibleHotspots } from './hotspots.js';

export function applyShot(name, game, ctl) {
  document.body.classList.add('shot-mode');
  const act = (a) => ctl.applyAction(a);
  const click = (hotspot) => act({ type: 'click', hotspot });
  const use = (item, hotspot) => act({ type: 'use', item, hotspot });
  const begin = () => {
    document.getElementById('titleOverlay').classList.remove('shown');
    act({ type: 'begin' });
  };
  const focus = (id) => {
    view.focusIndex = visibleHotspots(game.state).findIndex((h) => h.id === id);
  };
  const toLampReady = () => {
    begin();
    click('logbook');
    click('stairsDown');
    click('mat');
    click('key');
    click('cloth');
    click('sardine');
    click('stairsUp');
    use('key', 'cabinet');
    click('cabinet');
    click('oil');
    click('matches');
  };

  if (name === 'start') {
    // The painted cover with the title, exactly as a player first sees it.
    renderAll(game.state);
    return;
  }

  ctl.dlg.holdLast = true;

  if (name === 'lamp-room') {
    // The ignition moment: the beam bursting through the lens.
    toLampReady();
    use('oil', 'lamp');
    use('cloth', 'lens');
    use('matches', 'lamp'); // one match — pose freezes as the light catches
    view.keeperX = 575;
    view.facing = 1;
    view.pose = 'light';
    focus('lamp');
    renderAll(game.state);
    ctl.showLine({ speaker: 'Narrator', text: 'One match. One breath held. And then — light, pouring out over the black water like it was never gone.' });
    return;
  }

  if (name === 'dock') {
    toLampReady();
    use('oil', 'lamp');
    use('cloth', 'lens');
    use('matches', 'lamp');
    click('stairsDown');
    click('doorOut');
    click('flagBlue');
    click('flagWhite'); // blue over white, flying in the beam
    // The timed finale, caught mid-sweep: two clean flashes home, the
    // beam on the Meridian for the third. Ticks are real logic actions.
    const tick = () => act({ type: 'tick' });
    tick(); tick(); tick(); // phase 3 — the beam crosses her
    click('ship'); // flash one
    tick(); // phase 4 — still on her
    click('ship'); // flash two
    view.keeperX = 560;
    view.facing = 1;
    view.pose = 'signal';
    focus('ship'); // label rests on the Meridian so both pennants fly clear of it
    renderAll(game.state);
    ctl.showLine({ speaker: 'Narrator', text: 'The beam rolls across her again — flash! Her answering lamp blinks twice, steady as a nod.' });
    return;
  }

  // Preview states for the maker's own art checks (not in shots.json):
  // legitimate play into the cottage, and the lamp-room ignition moment.
  if (name === 'cottage') {
    begin();
    click('logbook');
    click('stairsDown');
    click('photograph');
    view.keeperX = 655;
    view.facing = -1;
    focus('photograph');
    renderAll(game.state);
    ctl.showLine({ speaker: 'Elias the Keeper', text: 'Mara. Summer of \'79, the year we took this light together. "Keep the light, love," she said. Well then. Let\'s keep it.' });
    return;
  }

  if (name === 'ignite') {
    toLampReady();
    use('oil', 'lamp');
    use('cloth', 'lens');
    use('matches', 'lamp');
    view.keeperX = 575;
    view.facing = 1;
    view.pose = 'light';
    focus('lamp');
    renderAll(game.state);
    ctl.showLine({ speaker: 'Narrator', text: 'One match. One breath held. And then — light, pouring out over the black water like it was never gone.' });
    return;
  }

  if (name === 'win') {
    begin();
    click('logbook');
    click('stairsDown');
    click('mat');
    click('key');
    click('photograph');
    click('cloth');
    click('sardine');
    use('sardine', 'cat');
    click('stairsUp');
    use('key', 'cabinet');
    click('cabinet');
    click('oil');
    click('matches');
    use('oil', 'lamp');
    use('cloth', 'lens');
    use('matches', 'lamp');
    click('stairsDown');
    click('doorOut');
    click('shell');
    click('flagBlue');
    click('flagWhite');
    // A perfect night: three clean flashes, each as the beam crosses her.
    const tick = () => act({ type: 'tick' });
    tick(); tick(); tick(); // phase 3
    click('ship'); // flash one
    tick(); // phase 4
    click('ship'); // flash two
    tick(); tick(); tick(); tick(); tick(); tick(); tick(); // phase 3 again
    click('ship'); // flash three — win
    document.getElementById('dialogue').classList.remove('shown');
    renderAll(game.state);
    return;
  }
}
