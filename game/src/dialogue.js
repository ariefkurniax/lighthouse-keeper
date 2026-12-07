// dialogue.js — every spoken line in "The Lighthouse Keeper's Last Night".
//
// One job: the writing. Examine lines are state-dependent; use-lines give
// EVERY item a specific response on EVERY hotspot, so the player never
// meets a generic shrug. puzzles.js owns state changes; this file only
// decides what is said. Pure data + pure functions, gate-importable.

export const ELIAS = 'Elias the Keeper';
export const RADIO = 'Radio — Coast Guard';
export const NARRATOR = 'Narrator';
export const CAT = 'Marmalade the Cat';

const e = (text) => ({ speaker: ELIAS, text });
const n = (text) => ({ speaker: NARRATOR, text });
const r = (text) => ({ speaker: RADIO, text });
const c = (text) => ({ speaker: CAT, text });

// Examine lines: dialogue beats for the current state. Every branch is
// reachable in some playthrough (gate-verified).
export function examineLine(id, s) {
  const f = s.flags, t = s.taken;
  switch (id) {
    case 'lamp':
      if (f.lampLit) return [e('There she burns — steady as a heartbeat. Forty years, and she has never once let me down.')];
      if (f.lampFilled && f.lensClean) return [e('Oil in the tank, lens polished bright. All she wants now is a flame.')];
      if (f.lampFilled) return [e('The tank is full, but that lens is filmed with salt. A dirty lens makes a dim light — and dim lights drown ships.')];
      if (f.lensClean) return [e('The lens shines, but the tank is bone dry. No oil, no light. The oil can lives in the cabinet.')];
      return [e('The great lamp. Cold, dark, and — judging by that gauge — thirsty. She needs oil, a clean lens, and a match, in that order.')];
    case 'lens':
      if (f.lampLit) return [e('Every prism throws the light a little further. Beautiful, isn\'t she?')];
      if (f.lensClean) return [e('Polished to a mirror shine. You could signal the moon with this.')];
      return [e('Salt film on every prism. One wipe with the lens cloth and she\'ll sing again.')];
    case 'logbook':
      if (f.stormKnown && f.keyHint) return [e('Storm warning, Meridian due tonight, spare key under the mat — and Mara\'s signal table: blue over white warns a ship off the rocks. Past Elias writes a tidy log. Present Elias had better move.'), e('Tonight\'s journal grows with every task done — Mara always said a keeper who writes it down remembers it right. The J key reads it back, if I want to see the night taking shape.')];
      return [
        n('The logbook lies open at today\'s page, in Elias\'s own careful hand.'),
        e('"Barometer falling fast. Storm by midnight. SS Meridian due past the point tonight — lamp MUST be lit." Well. That settles my evening.'),
        e('And here, underlined twice: "Spare cabinet key under the cottage mat, as always." As always. Some habits save lives.'),
        e('Last page, in Mara\'s hand — the signal table. "Ship in the channel, rocks ahead: hoist BLUE over WHITE — keep clear, safe water to seaward." Light first, then flags. Noted.'),
      ];
    case 'radio':
      if (f.lampLit) return [r('—all stations, the point light is burning bright and true. Meridian, watch for the keeper\'s signal flags.'), e('Hear that? Light first, flags second, home third. Nearly there, old girl.')];
      if (f.stormKnown) return [r('—storm warning remains in force for the point. All vessels, keep well clear of the rocks until the light is shown.'), e('Until the light is shown. That\'s me. That\'s my whole job, right there.')];
      return [
        n('The radio crackles, then a voice rides in over the static.'),
        r('—Coast Guard to all stations: severe storm warning for the point tonight. SS Meridian, your course takes you past the rocks. The lighthouse will show its light.'),
        e('The Meridian. Past the rocks, in this weather, with my lamp dark. Not on my watch. Not on my last night.'),
      ];
    case 'telescope':
      if (f.lampLit) return [e('There she is — the Meridian, holding station in the beam, waiting on my flashes. Three clean ones, Elias, each as the light crosses her. That\'s the last of the work.')];
      if (f.stormKnown) return [e('Through the rain I can just make her out — the Meridian, lights low, feeling her way toward the point. She\'s counting on me.')];
      return [e('Nothing but rain and whitecaps. The sea is putting on its angry face tonight.')];
    case 'cabinet':
      if (f.cabinetOpen && t.oil && t.matches) return [e('Empty but for dust and good intentions. Everything useful is already in my pockets.')];
      if (f.cabinetOpen) return [e('Open at last. Oil can, matches — the whole evening in one cupboard.')];
      if (f.cabinetUnlocked) return [e('Unlocked. One pull and we\'re in business.')];
      if (f.keyHint) return [e('Locked, of course. And the spare key is under the cottage mat — "as always." Down I go.')];
      return [e('Locked tight. The oil and matches live in here, and the key is… somewhere sensible. The logbook would know.')];
    case 'oil':
      return [e('The oil can. Heavy, sloshing, exactly what a thirsty lamp dreams of.')];
    case 'matches':
      return [e('A tin of matches, dry as a sermon. One good strike is all the lamp asks.')];
    case 'window':
      if (f.lampLit) return [e('The beam sweeps the water, and out there the Meridian rides in its light, waiting. Now — down to the dock: blue over white on the halyard, then flash her clear, three times, as the beam crosses her.')];
      if (f.stormKnown) return [e('Rain hammering the glass, and somewhere out in that black water, a ship full of people trusting my light. No pressure, Elias.')];
      return [e('The storm is leaning on the glass like it wants in. It can wait its turn.')];
    case 'stairsDown':
      return [n('The iron stair spirals down to the cottage below.')];
    case 'mat':
      if (t.key) return [e('Just a mat now. It kept my secret for years — the key under it, "as always."')];
      if (f.matLifted) return [e('There it is, gleaming dully in the lamplight. The spare key. Take it, Elias.')];
      return [e('The old doormat. Forty years of muddy boots, and one small secret underneath.')];
    case 'key':
      return [e('The spare cabinet key. Cold, heavy, and suddenly the most important object in the world.')];
    case 'fireplace':
      return [e('A good fire. It asks for nothing but logs, and gives back the whole room. There\'s a lesson in that, somewhere.')];
    case 'kettle':
      return [e('The kettle hums on the hearth. Tea can wait — the Meridian can\'t. Though… one cup never sank a ship. No. Focus, Elias.')];
    case 'photograph':
      if (f.photoSeen) return [e('Mara, laughing on this very dock, summer of \'79. "Keep the light, love." I have, Mara. Every night. Including this one.')];
      return [
        n('A photograph in a tin frame: a young woman laughing on the dock, hair full of wind.'),
        e('Mara. Summer of \'79, the year we took this light together. "Keep the light, love," she said. Well then. Let\'s keep it.'),
      ];
    case 'cat':
      if (f.catFed) return [c('Purrrr. Purrrr. Purrrr.'), e('Fed, warm, and entirely unbothered by the storm. Marmalade has the right idea about most things.')];
      if (t.sardine) return [c('Mrrp? Mrrp!'), e('Yes, yes, I have the sardines. Hold on, your majesty — one small apocalypse first. Or… fine. Quickly.')];
      return [c('Mrrp.'), e('Marmalade. Resident supervisor. She\'s pretending not to be hungry, which means she is extremely hungry. There are sardines in the cupboard.')];
    case 'shelf':
      if (t.cloth) return [e('The shelf holds twine, a spare wick, and forty years of "might come in handy." The cloth was the handy one.')];
      return [e('On the shelf: the lens cloth, folded with more care than my Sunday shirt. A clean lens is a kind lens.')];
    case 'cloth':
      return [e('The lens cloth — soft as breath, kept for one job only. The prisms up top are waiting.')];
    case 'cupboard':
      if (t.sardine) return [e('Tea, biscuits, and a tin-shaped gap where the sardines were. Marmalade approves of this arrangement.')];
      return [e('The cupboard: tea, biscuits, and one tin of sardines with Marmalade\'s name written all over it. Literally. I labelled it.')];
    case 'sardine':
      return [e('Sardines. To a cat, currency. To a keeper, a bribe for the supervisor.')];
    case 'doorOut':
      return [n('The cottage door, and beyond it the dock, the rain, and the whole loud sea.')];
    case 'stairsUp':
      return [n('Up the iron stair to the lamp room, where the work is.')];
    case 'boat':
      return [e('The rowboat, hauled up and lashed down. She\'s weathered worse than this. So have I, come to that.')];
    case 'gull':
      return [e('The gull regards me with one yellow eye. We have an understanding: he judges, I endure.')];
    case 'rocks':
      if (t.shell) return [e('Wet rocks, white foam, and the sea doing its impression of an argument.')];
      return [e('Between the rocks, something pale and perfect: a shell, washed up by the storm like a small gift.')];
    case 'shell':
      return [e('A perfect spiral shell, pink as dawn. Forty years of storms, and the sea still leaves presents.')];
    case 'ship':
      if (f.stormKnown) return [e('There — her lights, low in the rain, creeping toward the point. She can\'t see the rocks. She needs my light, and she needs it soon.')];
      return [e('Lights on the water, far off. A ship, feeling her way in the dark. That\'s what the light is for.')];
    case 'flagpole':
      if (s.flagsUp.length === 2) return [e('Two pennants flying in the storm wind. Flags alone won\'t save her, though — they need the lamp\'s light behind them before she can read a word of it.')];
      if (s.flagsUp.length === 1) return [e('One pennant up, snapping in the wind. A signal wants two flags, and a lit lamp behind them. Half a sentence saves nobody.')];
      return [e('The signal flag pole, halyard ready. Four pennants wait on the rail — blue, white, red, yellow. On a night like this, the right two, in the right order, are worth as much as the light.')];
    case 'doorIn':
      return [n('Back into the cottage, out of the rain.')];
    case 'flagBlue':
    case 'flagWhite':
    case 'flagRed':
    case 'flagYellow':
      return flagExamine(id, s);
    default:
      return [e('Hm.')];
  }
}

// Success lines: the right item on the right hotspot (puzzles.js applies the
// matching state change). Refusal variants for the lamp live here too.
export const SUCCESS = {
  unlockCabinet: [e('The key turns with a sound like a small, satisfied sigh. Unlocked.')],
  fillLamp: [e('Oil glugs into the tank, and the gauge climbs like it\'s proud of itself. Full.')],
  cleanLens: [n('Round and round the prisms, until the salt film gives up and the glass shines.'), e('There. Clean enough to read by, bright enough to steer by.')],
  lightLamp: [n('One match. One breath held. And then — light, pouring out over the black water like it was never gone.'), e('Burn, old girl. Burn like you mean it.')],
  lampDry: [e('Strike a match over a dry wick and all you get is a sad little flare. Oil first — the can is in the cabinet.')],
  lampDirty: [e('Light her now and she\'d glow like a candle in a jar. Clean the lens first — cloth, cottage shelf.')],
  feedCat: [c('Mrrp! Nom. Nom. Purrrr.'), e('There. Sardines for the supervisor. The storm can wait thirty seconds for that face.')],
  signalShip: [n('Blue over white snaps in the beam, the horn answers — two long blasts — and the Meridian turns away from the rocks into safe water.'), e('Read you loud and clear, old girl. Mara\'s table never lied. Safe home, Meridian.')],
  signalShipLucky: [n('Blue over white snaps in the beam, the horn answers — two long blasts — and the Meridian turns away from the rocks into safe water.'), e('Blue over white. Forty years of habit, or Mara\'s handwriting remembered at the right moment. Either way — right. Safe home, Meridian.')],
};

// Signal flags: a flag click toggles the pennant, then flagExamine
// describes the hoist as it now stands. signalRefusal answers a signal
// attempt with the lamp lit but the hoist not yet blue over white.
const FLAG_MEANING = {
  flagBlue: 'Blue — "keep clear."',
  flagWhite: 'White — "safe water."',
  flagRed: 'Red — "danger, stop where you are."',
  flagYellow: 'Yellow — "sickness aboard."',
};

function flagExamine(id, s) {
  const up = s.flagsUp;
  if (!up.includes(id)) {
    if (up.length >= 2) {
      return [e('The halyard holds two pennants, no more. Lower one first — a signal of three flags is just laundry with ambitions.')];
    }
    return [e(`${FLAG_MEANING[id]} Down on the rail for now. The halyard takes two pennants, and the order they fly in is the whole message.`)];
  }
  if (up.length === 2) {
    // The hoist is read top-first, so the meaning quoted is the top
    // pennant's — the same words whichever flag Elias just handled.
    if (up[0] === 'flagBlue' && up[1] === 'flagWhite') {
      return s.flags.lampLit
        ? [e(`${FLAG_MEANING[up[0]]} And there it is — blue over white, snapping in the beam. Now the flashes: signal her as the light crosses her, three clean times. Steady hands, Elias.`)]
        : [e(`${FLAG_MEANING[up[0]]} And there it is — blue over white, the warning this coast has flown for a hundred years. Now she needs the lamp behind it, and the flashes timed to the beam.`)];
    }
    if (up[0] === 'flagWhite' && up[1] === 'flagBlue') {
      return [e(`${FLAG_MEANING[up[0]]} White over blue… that reads "all clear," and it isn\'t. Blue flies over white, Elias. Lower them and hoist again.`)];
    }
    return [e(`${FLAG_MEANING[up[0]]} Two flags flying — but is that the warning she needs? The logbook\'s table says blue over white. This isn\'t it.`)];
  }
  return [e(`${FLAG_MEANING[up[0]]} Up it goes, snapping in the wind. One more pennant below it makes a signal — choose like a keeper, Elias.`)];
}

export function signalRefusal(s) {
  const up = s.flagsUp;
  if (up.length === 0) {
    return s.flags.signalKnown
      ? [e('The light burns, but the Meridian needs the warning flags too — blue over white, hoisted at the dock rail. Light tells her where the rocks are; flags tell her what to do about it.')]
      : [e('The light burns — but a light alone doesn\'t tell her which way safety lies. There are signal flags on the dock rail, and a signal table in the logbook. Read it, Elias.')];
  }
  if (up.length === 1) {
    return [e('One flag is half a sentence, and half a sentence never steered a ship. The signal wants two pennants — blue over white.')];
  }
  if (up[0] === 'flagWhite' && up[1] === 'flagBlue') {
    return [e('White over blue. Out there, that reads "all clear" — and it is anything but. Blue flies over white. Lower them, hoist again, then signal.')];
  }
  return [e('That hoist says the wrong thing in the wrong colours. The Meridian needs blue over white — keep clear of the rocks, safe water to seaward. Fix the flags, then signal.')];
}

// The beam-signal finale: with the lamp lit and blue over white flying,
// Elias flashes the Meridian as the sweeping beam crosses her. Three clean
// flashes guide her in; a mistimed flash misses (the sweep always comes
// round); after three misses a steady signal always lands. Every line
// below is reachable (gate-verified).
export const SIGNAL = {
  flash1: [n('The beam crosses her bow — flash! Out on the water, a lamp answers: one blink, seen and understood.'), e('One. She read that. Two more, timed to the sweep. Patience, Elias.')],
  flash2: [n('The beam rolls across her again — flash! Her answering lamp blinks twice, steady as a nod.'), e('Two. One more clean one and she\'s ours. Wait for the light… wait for it…')],
  missShort: [e('Too soon — the beam hadn\'t reached her yet. The sweep comes round again; watch it cross her, then signal.')],
  missPast: [e('Too late — the beam had already rolled past her stern. Next sweep, Elias. As it crosses her, not after.')],
  steadyArmed: [e('Three misses. Enough dancing with the sweep. Steady signal, then: hold her in the light and send it slow and sure. It still counts. It always counted.')],
  steadyWin: [n('No timing now — just the beam, held steady on her hull, and the flags snapping blue over white above it. Slowly, surely, the Meridian reads it and turns for safe water.'), e('There. Slow is still saved. Mara\'s table never lied, and neither did the light.')],
  steadyWinLucky: [n('No timing now — just the beam, held steady on her hull, and the flags snapping blue over white above it. Slowly, surely, the Meridian reads it and turns for safe water.'), e('Blue over white, held steady till she read it. Forty years of habit, or Mara remembered at the right moment. Safe home, Meridian.')],
};

// Tonight's journal: each major step earns an entry; the journal overlay
// (J) and the win screen read them back in canonical order. puzzles.js
// decides which entries exist; the words live here.
export const JOURNAL_ORDER = ['storm', 'key', 'cabinet', 'lamp', 'flags', 'shell', 'photo', 'cat', 'signal', 'steady'];

export const JOURNAL_TEXT = {
  storm: 'Storm warning received. The Meridian is due past the rocks tonight, and the lamp is dark. My work is clear.',
  key: 'Spare key found under the cottage mat. As always. Some habits save lives.',
  cabinet: 'Cabinet open — oil can and matches in hand. The whole evening in one cupboard.',
  lamp: 'The lamp is lit. Forty years, and she still answers the match like the first night.',
  flags: 'Blue over white hoisted on the halyard — Mara\'s signal table, kept true.',
  shell: 'A shell from the storm, pink as dawn. The sea still leaves presents.',
  photo: 'Mara\'s photograph, summer of \'79. "Keep the light, love." I have. Every night.',
  cat: 'Marmalade fed and purring by the fire. The crew is content.',
  signal: 'Three clean flashes, each as the beam crossed her. She read every one.',
  steady: 'Signalled her clear the slow way, beam held steady. She read it anyway.',
};

export const JOURNAL_CLOSING = {
  perfect: 'Dawn. The Meridian safe, the light kept, every kindness done. A perfect night — my last, and my best. — E.M.',
  kept: 'Dawn. The Meridian safe and the light kept, one way or another. Forty years of nights, and not one of them lost. — E.M.',
};

// Use-lines: USE[hotspot][item] for every non-success combination. Written
// one by one; puzzles.js falls back to a plain line only if a pair is
// missing, and the gate proves none are.
export const USE = {
  lamp: {
    key: 'The key opens cabinets, not lamps. Though if the lamp had a lock, I\'d have lost that key too.',
    cloth: 'Wiping the lamp\'s base makes it prettier, not brighter. The lens is the part that wants the cloth.',
    shell: 'A shell against the lamp housing. It sounds like the sea, which is lovely, and entirely unhelpful.',
    sardine: 'Sardines in the lamp? The light would smell of fish and attract every gull on the coast. No.',
  },
  lens: {
    key: 'Scratching the lens with a key would end my career and possibly the evening. No.',
    oil: 'Oil on the lens? That\'s the opposite of clean. The oil goes in the tank, the cloth goes on the glass.',
    matches: 'A match near the lens just shows me the salt film more clearly. Cloth first, flame later.',
    shell: 'Polishing prisms with a shell. The shell objects, the lens objects, I object.',
    sardine: 'Fish oil is not lens polish, whatever the gulls may claim.',
  },
  logbook: {
    key: 'The logbook has no lock. It has something better: instructions from a man who knew me well. Me.',
    oil: 'Oil on the logbook would ruin forty years of handwriting. Some of it is even legible.',
    matches: 'Burning the logbook? It\'s the only one who talks to me up here. Present company excepted.',
    cloth: 'Dusting the logbook. It looks grateful. It also looks exactly the same.',
    shell: 'A shell on the logbook page — a paperweight with a past. The page still says: light the lamp.',
    sardine: 'Sardines on the logbook. The ink would run, and so would I, from the smell.',
  },
  radio: {
    key: 'The radio doesn\'t take keys. It takes batteries and patience, and I\'m short on both.',
    oil: 'Oiling the radio would make it slippery, not louder. The static is fine as it is.',
    matches: 'No. The radio is my only link to the Coast Guard, and I am not setting it on fire for warmth.',
    cloth: 'A quick dust of the radio. The Coast Guard sounds marginally cleaner already.',
    shell: 'Holding a shell to the radio: now I can hear the sea in stereo.',
    sardine: 'The radio has no opinions about sardines. Marmalade, however, is forming several.',
  },
  telescope: {
    key: 'The telescope doesn\'t lock. It just fogs up at the worst moments, like the rest of us.',
    oil: 'Oil on the telescope lens — I\'d see the storm in a golden blur. Hard pass.',
    matches: 'A match by the eyepiece. Now I can see my own eyebrow, magnified. Wonderful.',
    cloth: 'The telescope lens could use a wipe… but this cloth is spoken for. The big lens comes first.',
    shell: 'A shell on the telescope. The view is unchanged, but now it has a hat.',
    sardine: 'Sardines and optics do not mix. Somewhere, a gull is taking notes.',
  },
  cabinet: {
    oil: 'Putting the oil back? The lamp is thirsty and the night is short. Keep hold of it.',
    matches: 'The matches live in the cabinet, but they\'re mine now. The lamp has first claim.',
    cloth: 'Wiping the cabinet door. It\'s a door, Elias. The lens is upstairs being salted.',
    shell: 'A shell in the cabinet. Future keepers will wonder. Let them.',
    sardine: 'Sardines in the cabinet would perfume the oil and matches. Marmalade would move in. No.',
  },
  oil: {
    oil: 'The oil can, regarded by its owner. Still full of purpose. The lamp is upstairs, thirsty.',
    key: 'The key doesn\'t open the oil can. The can opens with a twist and a grunt, like everything else here.',
    matches: 'A lit match near an open oil can — that\'s not a plan, that\'s a headline. Put those away.',
    cloth: 'Wiping the oil can with the lens cloth. Absolutely not. That cloth touches glass, nothing else.',
    shell: 'A shell beside the oil can. Two of the sea\'s gifts, one flammable.',
    sardine: 'Sardines by the oil can. Somewhere a recipe is being invented against my will.',
  },
  matches: {
    matches: 'The match tin, contemplated. Dry, rattly, ready. The lamp wick is the appointment.',
    key: 'The match tin has no lock. It has a lid, a rattle, and a purpose.',
    oil: 'Oil and matches, together at last — but not here. At the lamp, in the proper order.',
    cloth: 'Drying the match tin with the lens cloth. The tin is dry. The cloth has a date with a lens.',
    shell: 'A shell on the match tin. Decorative. The matches remain unimpressed.',
    sardine: 'Sardines and matches. A candlelit dinner for one cat, perhaps. Not tonight.',
  },
  window: {
    key: 'The window latch takes a thumb, not a key. And I\'m not opening it to this storm.',
    oil: 'Oil on the window would blur the one view I have of the Meridian. No.',
    matches: 'A match at the window — a tiny light, answering the dark. Poetic. Useless. The lamp is the answer.',
    cloth: 'Wiping the inside of the glass. The rain outside laughs at my efforts.',
    shell: 'A shell on the sill. It watches the storm with me. Good company, shells.',
    sardine: 'Sardines at the window. The gulls outside are already interested. Absolutely not.',
  },
  stairsDown: {
    key: 'The stairs don\'t lock. They just creak in a judgmental way.',
    oil: 'Oil on the iron stairs — a shortcut to the bottom, and to the hospital. No.',
    matches: 'A match to light the stairwell. My lantern does that job without the drama.',
    cloth: 'Dusting the handrail. Forty years of keepers thank me. The lens still waits.',
    shell: 'A shell on the stairs is a trip hazard with a view. Pocket it properly.',
    sardine: 'Sardines on the stairs. Marmalade would find them in the dark. Marmalade finds everything.',
  },
  mat: {
    key: 'Putting the key back under the mat? "As always" has limits, and tonight is one of them.',
    oil: 'Oil on the mat — a skating rink at my own front door. The storm provides enough hazards.',
    matches: 'Setting fire to the doormat. The one thing standing between me and the mud. No.',
    cloth: 'Wiping the mat with the lens cloth. The mat has seen things. The cloth must stay innocent.',
    shell: 'A shell under the mat. Future me will be confused. Present me has a lamp to light.',
    sardine: 'Sardines under the mat — Marmalade would excavate the whole doorway by morning.',
  },
  key: {
    key: 'The key, considered. One key, one cabinet, one evening. Simple tools, serious work.',
    oil: 'Oiling the key. It turns fine. It\'s the cabinet that needs convincing, and it\'s already convinced.',
    matches: 'Heating the key with a match. A warm key opens nothing extra.',
    cloth: 'Polishing the key. It gleams. It also still only opens one cabinet.',
    shell: 'Key, meet shell. You two will get along. Neither of you lights a lamp.',
    sardine: 'Sardines on the key. Now the cabinet will smell of fish forever. Wonderful.',
  },
  fireplace: {
    key: 'The key in the fire? It would come out hot and still only open the cabinet. Pointless and painful.',
    oil: 'Oil on the fire — that\'s not warmth, that\'s a bonfire with ambitions. The lamp needs this oil.',
    matches: 'The fire is already lit, and honestly it\'s showing off.',
    cloth: 'The lens cloth near open flame. I can hear Mara tutting from 1979. No.',
    shell: 'A shell by the hearth to warm. It\'s a shell, Elias. It has no opinions about temperature.',
    sardine: 'Grilling the sardines? Marmalade prefers them as nature intended: from the tin, immediately.',
  },
  kettle: {
    key: 'The kettle takes water and time, not keys. Though it does whistle in a key of its own.',
    oil: 'Oil in the kettle — tea that could power a lamp. Tempting. No.',
    matches: 'The kettle sits on a lit hearth. It needs no encouragement.',
    cloth: 'Wiping the kettle. It shines. The tea remains theoretical.',
    shell: 'A shell in the kettle. The tea would taste of the sea, which some people pay extra for.',
    sardine: 'Sardine tea. Even Marmalade would decline, and she declines nothing.',
  },
  photograph: {
    key: 'The frame has no lock. It has Mara, laughing. That\'s enough.',
    oil: 'Oil on Mara\'s photograph? She\'d haunt me, and she\'d be right to.',
    matches: 'No flame comes near that photograph. Some things you keep safe from every storm.',
    cloth: 'A gentle wipe of the glass. There. She\'s laughing at me again. Good.',
    shell: 'A shell by Mara\'s photograph. She collected them on this dock. She\'d like this one.',
    sardine: 'Sardines by the photograph. Mara would have fed the cat first too. She usually did.',
  },
  cat: {
    key: 'Marmalade has no use for keys. Doors open for her by sheer expectation.',
    oil: 'Oiling the cat. She would never forgive me, and she keeps records.',
    matches: 'A match near Marmalade? She\'d light the curtains out of spite. No.',
    cloth: 'Wiping the cat with the lens cloth. She permits it for exactly one second. Generous.',
    shell: 'Marmalade sniffs the shell, decides it is not food, and files it under "later."',
  },
  shelf: {
    key: 'The shelf has no lock. It has twine, a wick, and my better intentions.',
    oil: 'Oil on the shelf — everything up there would slide off in a slow, tragic parade.',
    matches: 'Matches near the shelf of "might come in handy." That\'s how handy becomes firewood.',
    cloth: 'Putting the cloth back? The lens is still wearing its salt coat. Keep it.',
    shell: 'A shell on the shelf, among the twine and wicks. It fits right in.',
    sardine: 'Sardines on the shelf. Marmalade can reach the shelf. Marmalade can reach everywhere.',
  },
  cloth: {
    cloth: 'The cloth, folded and refolded. Soft as breath. The lens is waiting for exactly this.',
    key: 'The key and the cloth. One opens, one polishes. A complete toolkit, almost.',
    oil: 'Oil on the lens cloth — that\'s not cleaning, that\'s sabotage. The cloth stays pure.',
    matches: 'A match near the cloth. The cloth is flammable and irreplaceable. Away with that.',
    shell: 'Wrapping the shell in the cloth. Cosy. The lens, meanwhile, remains salty.',
    sardine: 'Sardines on the lens cloth. The lens would smell of fish and shine of nothing. No.',
  },
  cupboard: {
    key: 'The cupboard opens with a pull and a creak. No key required, no dignity either.',
    oil: 'Oil in the cupboard — the biscuits would never recover.',
    matches: 'Matches in the cupboard, next to the tea. A small domestic hazard. Keep them in my pocket.',
    cloth: 'Wiping the cupboard door. It creaks in a cleaner key now.',
    shell: 'A shell in the cupboard. The biscuits make room. They always do.',
    sardine: 'Putting the sardines back? Marmalade saw me take them. There is no putting back.',
  },
  sardine: {
    sardine: 'The sardines, contemplated. Marmalade\'s whole economy, in one tin.',
    key: 'The sardine tin opens with its own little key. Even tins have their keepers.',
    oil: 'Oil on the sardines — they\'re already preserved in it. Gilding the lily, fish edition.',
    matches: 'Warming the sardines. Marmalade prefers them cold and immediate.',
    cloth: 'Wiping the sardine tin. It gleams. Marmalade remains unimpressed by gleam.',
    shell: 'Shell, meet sardines. One is a keepsake, one is a bribe. Both are coming with me.',
  },
  doorOut: {
    key: 'The cottage door has no lock worth the name. Out here, the weather is the security.',
    oil: 'Oil on the door hinges. They\'d stop creaking, and I\'d lose my early-warning system.',
    matches: 'A match at the door, in this wind. The wind wins. The wind always wins.',
    cloth: 'Wiping the door. The rain will undo it in a minute. Let the rain have this one.',
    shell: 'A shell by the door. A small pale guard. The storm respects it not at all.',
    sardine: 'Sardines at the door — Marmalade would stage a sit-in. She nearly did last winter.',
  },
  stairsUp: {
    key: 'The stairs up don\'t lock either. Up is where the work is.',
    oil: 'Oil on these stairs too? I\'m determined to fall down something tonight, apparently. No.',
    matches: 'A match on the stairwell. My lantern and I have an arrangement. It works.',
    cloth: 'Dusting the banister on the way up. Mara would approve. The lens approves more.',
    shell: 'A shell on the stairs up. A trip hazard, ascending. Pocket it.',
    sardine: 'Sardines on the stairs. Marmalade commutes these stairs. There would be an incident.',
  },
  boat: {
    key: 'The boat has no lock. She has lashings, and my respect.',
    oil: 'Oil on the boat\'s hull — she\'s hauled out for the storm, not launched. Save the oil for the lamp.',
    matches: 'A match near a wooden boat in a storm. The boat and I both decline.',
    cloth: 'Wiping down the boat. She appreciates it. The lens needs this cloth more.',
    shell: 'A shell in the boat. A passenger. She\'s carried stranger cargo.',
    sardine: 'Sardines in the boat — the gull is watching. The gull is always watching.',
  },
  gull: {
    key: 'Offering the gull a key. He considers it, decides it isn\'t food, and judges me harder.',
    oil: 'Oiling the gull. He is already waterproof and extremely smug about it.',
    matches: 'A match near the gull. He has seen storms, fires, and me. He is unmoved.',
    cloth: 'Wiping the gull. He permits nothing. He is a feathered landlord.',
    shell: 'The gull inspects the shell, finds it inedible, and loses interest in record time.',
    sardine: 'Sardines for the gull? Marmalade has first claim, and she has lawyers. (She is the lawyers.)',
  },
  rocks: {
    key: 'The key among the rocks. A fine place to lose it forever. Pocket, Elias.',
    oil: 'Oil on the rocks — the sea has enough troubles without my help.',
    matches: 'A match on wet rocks in a storm. The sea applauds sarcastically.',
    cloth: 'Wiping the rocks. The tide will re-wet them out of professional pride.',
    shell: 'Putting the shell back among the rocks? No. The sea gave it to me. Finders keepers, keepers keep.',
    sardine: 'Sardines on the rocks. Every gull on the coast just felt a disturbance.',
  },
  shell: {
    shell: 'The shell, held to my ear. The sea inside it sounds calmer than the sea outside. Take notes, sea.',
    key: 'Key and shell, the night\'s two small treasures. Only one of them opens anything.',
    oil: 'Oil on the shell. It shines. It was already perfect. Put the oil away.',
    matches: 'A match by the shell — now it glows like a tiny lantern. Lovely. Useless. Lovely.',
    cloth: 'Polishing the shell with the lens cloth. The shell is thrilled. The lens is still salty.',
    sardine: 'Shell and sardines. The sea\'s whole gift shop, in my pockets.',
  },
  ship: {
    key: 'Waving a key at the Meridian. She cannot see it. She can barely see the rocks. Light, Elias. Light.',
    oil: 'The oil belongs in my lamp, not waved at a ship. Though the thought is nautical.',
    matches: 'A single match against this dark — the Meridian needs the great lamp, not a candle\'s cousin.',
    cloth: 'Waving the cloth at the ship. She\'d need a telescope and a sense of humour. Light first.',
    shell: 'Holding the shell up to the ship. Even the sea can\'t hear her through this. The lamp, Elias.',
    sardine: 'Sardines for a ship. The Meridian runs on coal and courage, not fish. Light the lamp.',
  },
  flagpole: {
    key: 'The halyard takes a knot, not a key. And signals want light behind them tonight.',
    oil: 'Oiling the halyard. It runs fine. What it needs is a lit lamp to signal about.',
    matches: 'A match at the flag pole — a signal of one small flame. The Meridian needs the real thing.',
    cloth: 'Wiping the halyard. It\'s wet rope, Elias. The lens is the priority.',
    shell: 'A shell at the base of the flag pole. A tiny monument. The ship still needs light.',
    sardine: 'Sardines at the flag pole. The gull approves. The Coast Guard would not.',
  },
  doorIn: {
    key: 'The cottage door, from outside. Still no lock. Still no need.',
    oil: 'Oil on the hinges from this side. The creak is load-bearing. Leave it.',
    matches: 'A match at the door in this wind. We\'ve established how this ends.',
    cloth: 'Wiping the door in the rain. A Sisyphean task, and I have a lamp to light.',
    shell: 'A shell by the doorstep. Home, marked in pink spiral.',
    sardine: 'Sardines at the door. Marmalade can smell them through oak. She\'s already coming.',
  },
  flagBlue: {
    key: 'The blue pennant takes a halyard, not a key. Click it to hoist — blue flies first, on top.',
    oil: 'Oil on the blue pennant would stain the one colour the Meridian must read clearly. No.',
    matches: 'Burning the blue flag? That\'s the "keep clear" half of the signal. Absolutely not.',
    cloth: 'Wiping the blue pennant dry. It\'s canvas in a storm, Elias. It will fly wet and read true.',
    shell: 'A shell against the blue pennant. Pretty. The ship needs it flying, not decorated.',
    sardine: 'Sardines on the blue flag — the gull is already circling. Hoist it clean.',
  },
  flagWhite: {
    key: 'No key for the white pennant — just the halyard. It flies below the blue: blue over white.',
    oil: 'Oil on white canvas reads as a smudge from half a mile. The Meridian needs it clean and clear.',
    matches: 'A match near the white pennant. That\'s half the signal you\'d be burning. Away with that.',
    cloth: 'Drying the white pennant with the lens cloth? The cloth has a lens to polish. The flag flies as it is.',
    shell: 'A shell by the white pennant. Two pale things in the rain. Only one of them steers ships.',
    sardine: 'Sardines on the white flag. Marmalade would hoist herself. No.',
  },
  flagRed: {
    key: 'The red pennant needs no key. It needs a reason — and "stop where you are" isn\'t tonight\'s message.',
    oil: 'Oil on the red pennant. It already says danger; it doesn\'t need to say it flammably.',
    matches: 'Burning the red flag would be a signal of its own, and not a kind one. No.',
    cloth: 'Wiping the red pennant. It\'s clean enough to be wrong with. Blue over white is the hoist.',
    shell: 'A shell on the red pennant. The gull approves. The signal table does not.',
    sardine: 'Sardines on the red flag — danger, with garnish. The Meridian needs directions, not dinner.',
  },
  flagYellow: {
    key: 'The yellow pennant takes the halyard, not a key — and tonight it stays down. No sickness aboard the Meridian.',
    oil: 'Oil on the yellow pennant. It already warns ships away; it needn\'t also be a fire hazard.',
    matches: 'A match near the yellow flag. We are not burning the quarantine pennant for warmth.',
    cloth: 'Wiping the yellow pennant. Clean, bright, and entirely the wrong message for tonight.',
    shell: 'A shell against the yellow pennant. The sea\'s colours, mostly. The signal wants blue and white.',
    sardine: 'Sardines on the yellow flag. Quarantine, but make it fishy. No — hoist blue over white.',
  },
};

// Plain fallback — unreachable when USE is complete (gate proves coverage),
// kept so a future hotspot can never crash the dialogue box.
export const FALLBACK = 'That won\'t help here. Think, Elias. What does the light need?';
