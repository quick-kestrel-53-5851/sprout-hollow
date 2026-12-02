// Sprout Hollow — boot, game loop and click handling. Wires state + input + render together.

import { newGame, plant, water, harvest, clearPlot, buySeed, endDay } from './state.js';
import { CROP_ORDER } from './config.js';
import { layout, render, W, H } from './render.js';
import { createInput } from './input.js';
import { ensureAudio, toggleMute, sfx } from './audio.js';
import { shotState } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const demo = shot !== null;
let state = demo ? shotState(shot) : newGame();

const ui = {
  mouse: { x: 0, y: 0, inside: false },
  hoverPlot: -1,
  muted: false,
  cursorPlot: 0,
};

// In screenshot mode, rest the watering can over a bed so the shots show it in hand.
if (demo && state.tool === 'can') {
  const p = layout().plots[2];
  ui.mouse.x = p.x + p.w / 2;
  ui.mouse.y = p.y + 88;
  ui.mouse.inside = true;
  ui.hoverPlot = 2;
}

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function useTool(index) {
  if (state.over) return;
  ensureAudio();
  if (state.tool === 'hand') {
    const plot = state.plots[index];
    if (plot.ready) { if (harvest(state, index)) { sfx.harvest(); sfx.coin(); } }
    else if (plot.crop) { state.message = 'Not ripe yet — water it and wait a day or two.'; sfx.click(); }
    else if (plant(state, index)) sfx.plant();
    else sfx.click();
  } else if (state.tool === 'can') {
    if (water(state, index)) sfx.water(); else sfx.click();
  } else if (state.tool === 'shovel') {
    if (clearPlot(state, index)) sfx.click(); else sfx.click();
  }
}

const input = createInput(canvas, {
  onMove(x, y) {
    ui.mouse.x = x; ui.mouse.y = y; ui.mouse.inside = true;
    const L = layout();
    ui.hoverPlot = L.plots.findIndex((p) => inRect(x, y, p));
  },
  onClick(x, y) {
    ensureAudio();
    const L = layout();
    if (inRect(x, y, L.endDay)) {
      if (state.over) { state = newGame(); }
      else { endDay(state); sfx.day(); }
      return;
    }
    if (inRect(x, y, L.mute)) { ui.muted = toggleMute(); return; }
    for (const b of L.tools) {
      if (inRect(x, y, b)) { state.tool = b.id; state.message = `Tool: ${b.id === 'can' ? 'Watering Can' : b.id === 'hand' ? 'Hand' : 'Shovel'}.`; sfx.click(); return; }
    }
    for (const row of L.seeds) {
      if (inRect(x, y, row.buy)) { if (buySeed(state, row.id)) sfx.coin(); else sfx.click(); return; }
      if (inRect(x, y, row)) { state.selectedSeed = row.id; state.tool = 'hand'; sfx.click(); return; }
    }
    const plotIndex = L.plots.findIndex((p) => inRect(x, y, p));
    if (plotIndex >= 0) useTool(plotIndex);
  },
  onSeed(key) {
    const id = CROP_ORDER[Number(key) - 1];
    if (id) { state.selectedSeed = id; state.tool = 'hand'; sfx.click(); }
  },
  onTool(tool) { state.tool = tool; sfx.click(); },
  onEndDay() {
    if (state.over) { state = newGame(); return; }
    endDay(state); sfx.day();
  },
  onArrow(key) {
    const cols = 4;
    if (key === 'arrowleft') ui.cursorPlot = Math.max(0, ui.cursorPlot - 1);
    if (key === 'arrowright') ui.cursorPlot = Math.min(11, ui.cursorPlot + 1);
    if (key === 'arrowup') ui.cursorPlot = Math.max(0, ui.cursorPlot - cols);
    if (key === 'arrowdown') ui.cursorPlot = Math.min(11, ui.cursorPlot + cols);
    const p = layout().plots[ui.cursorPlot];
    ui.mouse.x = p.x + p.w / 2; ui.mouse.y = p.y + p.h / 2; ui.mouse.inside = true;
    ui.hoverPlot = ui.cursorPlot;
  },
});

function frame(t) {
  render(ctx, state, ui, t);
  requestAnimationFrame(frame);
}

const status = document.getElementById('status');
function announce() {
  if (status) status.textContent = `${state.message} Coins: ${state.coins}.`;
}
setInterval(announce, 2000);
requestAnimationFrame(frame);
