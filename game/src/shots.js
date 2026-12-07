// shots.js — genuine moments, staged for the camera.
//
// One job: the four screenshot states. Each is reached by playing the real
// game through its real handlers (no state is faked): the lamp-room shot
// catches Elias mid-pour, the dock shot flies the warning flags with the
// Meridian close in the storm, and the win shot finishes the night with
// every star earned. Only presentation differs: one hotspot label holds
// (the one Elias is acting on), dialogue holds its final line, and his
// pose freezes mid-action so the camera can catch it.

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
    toLampReady();
    use('oil', 'lamp'); // the pour itself — pose freezes mid-stream
    view.keeperX = 505;
    view.facing = 1;
    view.pose = 'pour';
    focus('lamp');
    renderAll(game.state);
    ctl.showLine({ speaker: 'Elias the Keeper', text: 'Oil glugs into the tank, and the gauge climbs like it\'s proud of itself. Full.' });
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
    view.keeperX = 560;
    view.facing = 1;
    view.pose = 'signal';
    focus('ship'); // label rests on the Meridian so both pennants fly clear of it
    renderAll(game.state);
    ctl.showLine({ speaker: 'Elias the Keeper', text: 'White — "safe water." And there it is — blue over white, snapping in the beam. The lamp burns behind it. Signal her clear, Elias.' });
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
    click('flagpole'); // signal — win
    document.getElementById('dialogue').classList.remove('shown');
    renderAll(game.state);
    return;
  }
}
