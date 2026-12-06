// inventory.js — the six things Elias can carry.
//
// One job: item definitions and their little hand-drawn SVG icons for the
// inventory strip. Pure data; puzzles.js decides what items do.

export const ITEMS = {
  key: { name: 'Brass Key', hint: 'Opens the supply cabinet.' },
  oil: { name: 'Oil Can', hint: 'For a thirsty lamp.' },
  matches: { name: 'Match Tin', hint: 'One good strike.' },
  cloth: { name: 'Lens Cloth', hint: 'For salt-filmed prisms.' },
  shell: { name: 'Seashell', hint: 'A gift from the storm.' },
  sardine: { name: 'Sardine Tin', hint: 'Marmalade\'s wages.' },
};

export const ITEM_IDS = Object.keys(ITEMS);

// Small inline SVG icons (48×48 viewBox), drawn to read at a glance in the
// inventory strip and in screenshots.
export const ITEM_ICONS = {
  key: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="15" cy="24" r="8" fill="none" stroke="#e8b64c" stroke-width="4"/><path d="M22 24h18M34 24v7M40 24v5" stroke="#e8b64c" stroke-width="4" stroke-linecap="round"/></svg>`,
  oil: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 14h16v26H14z" fill="#7a8b99" stroke="#3c4a55" stroke-width="2"/><path d="M30 14l8-6v6h-8z" fill="#aebfca" stroke="#3c4a55" stroke-width="2"/><path d="M18 22h8v10h-8z" fill="#e8b64c"/><path d="M38 8v4" stroke="#e8b64c" stroke-width="3" stroke-linecap="round"/></svg>`,
  matches: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="16" width="32" height="18" rx="3" fill="#b5462e" stroke="#5e2113" stroke-width="2"/><path d="M14 25h20" stroke="#f3d9a4" stroke-width="3"/><circle cx="24" cy="25" r="3.5" fill="#f3d9a4"/></svg>`,
  cloth: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 16c6-4 10 2 16 0s10-2 12 2v16c-2 4-6 2-12 4s-10-2-16 0z" fill="#dfe9ef" stroke="#7d97a8" stroke-width="2"/><path d="M14 24c5-2 8 1 12 0s7-1 9 1" fill="none" stroke="#9db8c9" stroke-width="2"/></svg>`,
  shell: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 8c10 2 16 10 15 19-1 8-7 13-15 13S10 35 9 27C8 18 14 10 24 8z" fill="#f2c4ce" stroke="#b97a8a" stroke-width="2"/><path d="M24 14c5 1 8 5 8 10s-3 8-8 8-8-3-8-8 3-9 8-10z" fill="none" stroke="#d99aa8" stroke-width="2"/><circle cx="24" cy="24" r="3" fill="#e8a7b8"/></svg>`,
  sardine: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="15" width="32" height="19" rx="4" fill="#c9a227" stroke="#6e5510" stroke-width="2"/><ellipse cx="24" cy="24" rx="9" ry="4.5" fill="#5b7d8f"/><path d="M33 24l5-3v6z" fill="#5b7d8f"/><circle cx="19" cy="23" r="1.3" fill="#12262f"/></svg>`,
};
