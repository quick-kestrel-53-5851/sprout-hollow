// Sprout Hollow — deterministic demo gardens for screenshots (?shot=start|play|end).
// Each shot sets the state directly so the three screenshots are reproducible.

import { newGame } from './state.js';

function setPlot(state, index, crop, growth, watered, ready) {
  const p = state.plots[index];
  p.crop = crop; p.growth = growth; p.watered = watered; p.ready = ready;
}

export function shotState(shot) {
  const state = newGame();
  if (shot === 'start') {
    // Fresh spring morning: watering can in hand, a couple of seeds planted.
    state.tool = 'can';
    state.selectedSeed = 'bean';
    setPlot(state, 0, 'bean', 0, true, false);
    setPlot(state, 1, 'bean', 0, false, false);
    state.message = 'Welcome to Sprout Hollow! Plant a seed, water it, and watch it grow.';
    return state;
  }
  if (shot === 'play') {
    // Mid-season: beds at every growth stage, some watered, harvests coming in.
    state.tool = 'can';
    state.day = 4;
    state.yearDay = 4;
    state.coins = 86;
    state.seeds = { bean: 2, melon: 2, carrot: 1, berry: 1 };
    state.harvest = { bean: 3, melon: 1, carrot: 0, berry: 0 };
    state.sold = 47;
    setPlot(state, 0, 'bean', 2, true, true);
    setPlot(state, 1, 'bean', 0, true, false);
    setPlot(state, 2, 'melon', 1, true, false);
    setPlot(state, 3, 'melon', 3, false, true);
    setPlot(state, 4, 'carrot', 2, true, false);
    setPlot(state, 5, 'carrot', 0, false, false);
    setPlot(state, 6, 'berry', 3, true, false);
    setPlot(state, 7, 'bean', 1, false, false);
    setPlot(state, 8, 'melon', 2, true, false);
    state.message = 'Day 4 of Spring. The beds are filling in — water the dry ones before night.';
    return state;
  }
  if (shot === 'end') {
    // Late autumn: ripe crops everywhere, a full basket, goal nearly reached.
    state.tool = 'hand';
    state.season = 2;
    state.day = 6;
    state.yearDay = 20;
    state.coins = 138;
    state.seeds = { bean: 1, melon: 0, carrot: 2, berry: 1 };
    state.harvest = { bean: 6, melon: 3, carrot: 4, berry: 1 };
    state.sold = 121;
    setPlot(state, 0, 'carrot', 4, false, true);
    setPlot(state, 1, 'carrot', 4, false, true);
    setPlot(state, 2, 'melon', 3, true, true);
    setPlot(state, 3, 'berry', 5, false, true);
    setPlot(state, 4, 'bean', 2, true, true);
    setPlot(state, 5, 'melon', 2, true, false);
    setPlot(state, 6, 'carrot', 3, false, false);
    setPlot(state, 7, 'berry', 4, true, false);
    setPlot(state, 8, 'bean', 1, true, false);
    setPlot(state, 9, 'melon', 3, false, true);
    state.message = 'Day 6 of Autumn. Ripe crops are ready — harvest them before the season turns!';
    return state;
  }
  return state;
}
