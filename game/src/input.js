// input.js — hands and keys.
//
// One job: translate mouse and keyboard into game gestures. Mouse: hover
// to see a hotspot's name, click to walk there and act; click a pocket
// object to hold it, then a place (or another object) to use it.
// Keyboard: Tab/arrows move a focus ring, Enter acts, 1–9 jump, Esc puts
// an object away or closes the journal, J journal, H help, M mute. Fully
// playable either way.

import { visibleHotspots } from './hotspots.js';
import { renderAll, view } from './render.js';

const $ = (id) => document.getElementById(id);

export function bindInput(game, ctl) {
  const stageHost = $('stageHost');

  // Hover: label chip + tooltip follow the hotspot under the cursor.
  stageHost.addEventListener('mousemove', (ev) => {
    const g = ev.target.closest('.hotspot');
    document.querySelectorAll('.hotspot.hover').forEach((el) => el.classList.remove('hover'));
    const tip = $('tooltip');
    if (g) {
      g.classList.add('hover');
      const h = visibleHotspots(game.state).find((x) => x.id === g.dataset.hotspot);
      tip.textContent = game.state.selected
        ? `Use ${game.state.selected === 'oil' ? 'Oil Can' : game.state.selected} on ${h.label}`
        : h.label;
      tip.style.left = `${ev.clientX + 14}px`;
      tip.style.top = `${ev.clientY + 16}px`;
      tip.classList.add('shown');
      stageHost.style.cursor = 'pointer';
    } else {
      tip.classList.remove('shown');
      stageHost.style.cursor = 'default';
    }
  });
  stageHost.addEventListener('mouseleave', () => $('tooltip').classList.remove('shown'));

  // Click: hotspot acts; empty stage advances dialogue.
  stageHost.addEventListener('click', (ev) => {
    game.sound.unlock();
    const g = ev.target.closest('.hotspot');
    if (g) ctl.handleHotspot(g.dataset.hotspot);
    else ctl.advanceDialogue();
  });

  $('dialogue').addEventListener('click', () => ctl.advanceDialogue());

  $('inventory').addEventListener('click', (ev) => {
    const slot = ev.target.closest('.slot.filled');
    if (slot) ctl.handleItem(slot.dataset.item);
  });

  $('beginBtn').addEventListener('click', ctl.beginGame);
  $('againBtn').addEventListener('click', ctl.restartGame);
  $('journalBtn').addEventListener('click', ctl.toggleJournal);
  $('journalClose').addEventListener('click', ctl.toggleJournal);
  $('hintBtn').addEventListener('click', () => $('hintPanel').classList.toggle('shown'));
  $('hintClose').addEventListener('click', () => $('hintPanel').classList.remove('shown'));
  $('soundBtn').addEventListener('click', () => {
    game.sound.unlock();
    $('soundBtn').textContent = game.sound.toggleMute() ? 'Sound: Off' : 'Sound: On';
  });

  // Keyboard play.
  window.addEventListener('keydown', (ev) => {
    const list = visibleHotspots(game.state);
    const focus = (i) => {
      view.focusIndex = ((i % list.length) + list.length) % list.length;
      renderAll(game.state);
      const h = list[view.focusIndex];
      if (h) $('status').textContent = `Focused: ${h.label}. Press Enter to act.`;
    };
    if (ev.key === 'Tab' || ev.key === 'ArrowRight' || ev.key === 'ArrowDown') {
      ev.preventDefault(); focus(view.focusIndex + 1);
    } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') {
      ev.preventDefault(); focus(view.focusIndex - 1);
    } else if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      game.sound.unlock();
      if (!game.state.started) { ctl.beginGame(); return; }
      const h = list[view.focusIndex];
      if (h) ctl.handleHotspot(h.id);
      else ctl.advanceDialogue();
    } else if (ev.key === 'Escape') {
      if (game.state.journalOpen) ctl.toggleJournal();
      else ctl.deselect();
    } else if (ev.key === 'j' || ev.key === 'J') {
      ctl.toggleJournal();
    } else if (ev.key >= '1' && ev.key <= '9') {
      const h = list[Number(ev.key) - 1];
      if (h) { view.focusIndex = Number(ev.key) - 1; ctl.handleHotspot(h.id); }
    } else if (ev.key === 'h' || ev.key === 'H') {
      $('hintPanel').classList.toggle('shown');
    } else if (ev.key === 'm' || ev.key === 'M') {
      game.sound.unlock();
      $('soundBtn').textContent = game.sound.toggleMute() ? 'Sound: Off' : 'Sound: On';
    }
  });
}
