// hotspots.js — where everything clickable lives.
//
// One job: the map. Each hotspot has a scene, a rectangle in the 1280×720
// stage, the spot the keeper walks to before acting, and a visibility rule
// over game state (the brass key only exists once the mat is lifted, the oil
// can only once the cabinet is open, and so on). puzzles.js and render.js
// both read this table, so what the player sees is exactly what the logic
// allows. Pure data — importable in Node for the gate.

export const SCENES = {
  lamp: { name: 'The Lamp Room' },
  cottage: { name: 'The Keeper\'s Cottage' },
  dock: { name: 'The Dock' },
};

// rect: [x, y, width, height] in stage coordinates. stand: keeper x when acting.
// exit: scene id to travel to on click (exits are hotspots too).
export const HOTSPOTS = [
  // ---- Lamp Room -------------------------------------------------------
  { id: 'lamp', scene: 'lamp', label: 'The Great Lamp', rect: [560, 330, 160, 190], stand: 640 },
  { id: 'lens', scene: 'lamp', label: 'Fresnel Lens', rect: [520, 130, 240, 210], stand: 640 },
  { id: 'logbook', scene: 'lamp', label: 'Logbook', rect: [150, 420, 170, 80], stand: 235 },
  { id: 'radio', scene: 'lamp', label: 'Radio', rect: [345, 350, 150, 110], stand: 420 },
  { id: 'telescope', scene: 'lamp', label: 'Telescope', rect: [880, 400, 140, 160], stand: 950 },
  { id: 'cabinet', scene: 'lamp', label: 'Supply Cabinet', rect: [60, 170, 170, 250], stand: 200 },
  { id: 'oil', scene: 'lamp', label: 'Oil Can', rect: [80, 270, 60, 80], stand: 200, visible: (s) => s.flags.cabinetOpen && !s.taken.oil },
  { id: 'matches', scene: 'lamp', label: 'Match Tin', rect: [150, 300, 60, 50], stand: 200, visible: (s) => s.flags.cabinetOpen && !s.taken.matches },
  { id: 'window', scene: 'lamp', label: 'Storm Window', rect: [1000, 110, 230, 280], stand: 1080 },
  { id: 'stairsDown', scene: 'lamp', label: 'Stairs Down', rect: [40, 600, 200, 110], stand: 140, exit: 'cottage' },
  // ---- Cottage ---------------------------------------------------------
  { id: 'fireplace', scene: 'cottage', label: 'Fireplace', rect: [70, 300, 220, 260], stand: 300 },
  { id: 'kettle', scene: 'cottage', label: 'Kettle', rect: [205, 472, 72, 62], stand: 300 },
  { id: 'cat', scene: 'cottage', label: 'Marmalade the Cat', rect: [245, 555, 160, 95], stand: 430 },
  { id: 'photograph', scene: 'cottage', label: 'Old Photograph', rect: [600, 380, 110, 90], stand: 655 },
  { id: 'shelf', scene: 'cottage', label: 'Shelf', rect: [940, 200, 260, 70], stand: 1070 },
  { id: 'cloth', scene: 'cottage', label: 'Lens Cloth', rect: [1010, 160, 110, 50], stand: 1070, visible: (s) => !s.taken.cloth },
  { id: 'cupboard', scene: 'cottage', label: 'Cupboard', rect: [960, 360, 220, 190], stand: 1070 },
  { id: 'sardine', scene: 'cottage', label: 'Sardine Tin', rect: [1020, 330, 80, 45], stand: 1070, visible: (s) => !s.taken.sardine },
  { id: 'mat', scene: 'cottage', label: 'Doormat', rect: [780, 586, 200, 62], stand: 880 },
  { id: 'key', scene: 'cottage', label: 'Brass Key', rect: [840, 570, 80, 40], stand: 880, visible: (s) => s.flags.matLifted && !s.taken.key },
  { id: 'stairsUp', scene: 'cottage', label: 'Stairs Up', rect: [20, 120, 180, 180], stand: 120, exit: 'lamp' },
  { id: 'doorOut', scene: 'cottage', label: 'Door to the Dock', rect: [1150, 300, 120, 320], stand: 1120, exit: 'dock' },
  // ---- Dock ------------------------------------------------------------
  { id: 'doorIn', scene: 'dock', label: 'Cottage Door', rect: [60, 360, 130, 260], stand: 200, exit: 'cottage' },
  { id: 'boat', scene: 'dock', label: 'Rowboat', rect: [240, 520, 300, 110], stand: 390 },
  { id: 'flagpole', scene: 'dock', label: 'Signal Flag Pole', rect: [560, 240, 60, 330], stand: 560 },
  { id: 'flagBlue', scene: 'dock', label: 'Blue Flag — Keep Clear', rect: [624, 392, 36, 54], stand: 560 },
  { id: 'flagWhite', scene: 'dock', label: 'White Flag — Safe Water', rect: [668, 392, 36, 54], stand: 560 },
  { id: 'flagRed', scene: 'dock', label: 'Red Flag — Danger', rect: [712, 392, 36, 54], stand: 560 },
  { id: 'flagYellow', scene: 'dock', label: 'Yellow Flag — Sickness', rect: [756, 392, 36, 54], stand: 560 },
  { id: 'gull', scene: 'dock', label: 'The Gull', rect: [1046, 452, 90, 80], stand: 1075 },
  { id: 'ship', scene: 'dock', label: 'SS Meridian', rect: [900, 260, 300, 130], stand: 1000 },
  { id: 'rocks', scene: 'dock', label: 'Wet Rocks', rect: [980, 560, 280, 130], stand: 1080 },
  { id: 'shell', scene: 'dock', label: 'Seashell', rect: [1060, 590, 70, 50], stand: 1080, visible: (s) => !s.taken.shell },
];

export const HOTSPOT_BY_ID = Object.fromEntries(HOTSPOTS.map((h) => [h.id, h]));

/** Hotspots the player can act on in the state's current scene right now. */
export function visibleHotspots(state) {
  return HOTSPOTS.filter(
    (h) => h.scene === state.scene && (!h.visible || h.visible(state)),
  );
}
