// shots.js — genuine moments, staged for the camera.
//
// One job: the four screenshot states. Each is reached by playing the real
// game through its real handlers (no state is faked): the lamp-room shot
// earns its oil can and matches by solving the first half of the chain, the
// dialogue shot listens to the radio, and the win shot finishes the night.
// Only presentation differs: labels stay visible and dialogue holds its
// final line so the camera can catch it.

import { view, renderAll } from './render.js';

export function applyShot(name, game, ctl) {
  const act = (a) => ctl.applyAction(a);
  const click = (hotspot) => act({ type: 'click', hotspot });
  const use = (item, hotspot) => act({ type: 'use', item, hotspot });
  const begin = () => {
    document.getElementById('titleOverlay').classList.remove('shown');
    act({ type: 'begin' });
  };

  if (name === 'start') {
    // Title screen over the lamp room, exactly as a player first sees it.
    view.labelsAlways = false;
    renderAll(game.state);
    return;
  }

  view.labelsAlways = true;
  ctl.dlg.holdLast = true;

  if (name === 'lamp-room') {
    begin();
    click('logbook');
    click('stairsDown');
    click('mat');
    click('key');
    click('stairsUp');
    use('key', 'cabinet');
    click('cabinet');
    click('oil');
    click('matches');
    // Elias stands by the telescope, clear of the dialogue plate, lamp in view.
    view.keeperX = 1140;
    view.facing = -1;
    renderAll(game.state);
    // Hold Elias's line about the matches in the dialogue box.
    ctl.showLine({ speaker: 'Elias the Keeper', text: 'Oil and matches in hand. Now — the lens cloth, from the cottage shelf, and this lamp can burn.' });
    return;
  }

  if (name === 'dialogue') {
    begin();
    click('radio');
    // Elias at the desk beside the radio, clear of the dialogue plate.
    view.keeperX = 165;
    view.facing = 1;
    renderAll(game.state);
    ctl.showLine({ speaker: 'Radio — Coast Guard', text: '—Coast Guard to all stations: severe storm warning for the point tonight. SS Meridian, your course takes you past the rocks. The lighthouse will show its light.' });
    return;
  }

  // Preview states for the maker's own art checks (not in shots.json):
  // legitimate play into the cottage, and onto the dock with the lamp lit.
  if (name === 'cottage') {
    begin();
    click('logbook');
    click('stairsDown');
    click('photograph');
    view.keeperX = 655;
    view.facing = -1;
    renderAll(game.state);
    ctl.showLine({ speaker: 'Elias the Keeper', text: 'Mara. Summer of \'79, the year we took this light together. "Keep the light, love," she said. Well then. Let\'s keep it.' });
    return;
  }

  if (name === 'dock') {
    begin();
    click('logbook');
    click('stairsDown');
    click('mat');
    click('key');
    click('cloth');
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
    view.keeperX = 590;
    view.facing = 1;
    renderAll(game.state);
    ctl.showLine({ speaker: 'Elias the Keeper', text: 'The Meridian, lit by my beam, turning for safe water. One signal and she\'ll know she\'s clear.' });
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
    click('ship');
    document.getElementById('dialogue').classList.remove('shown');
    renderAll(game.state);
    return;
  }
}
