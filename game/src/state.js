// Sprout Hollow — the garden's state and its rules. No drawing here, only logic.

import { CROPS, CROP_ORDER, DAYS_PER_SEASON, SEASONS_PER_YEAR, COLS, ROWS, START_COINS, SEASON_BONUS, GOAL_COINS } from './config.js';

export function newPlot() {
  return { crop: null, growth: 0, watered: false, ready: false };
}

export function newGame() {
  const plots = [];
  for (let i = 0; i < COLS * ROWS; i++) plots.push(newPlot());
  return {
    day: 1, // day inside the current season, 1..7
    season: 0, // index into SEASONS
    yearDay: 1,
    coins: START_COINS,
    seeds: { bean: 3, melon: 1, carrot: 1, berry: 0 },
    harvest: { bean: 0, melon: 0, carrot: 0, berry: 0 },
    sold: 0,
    plots,
    tool: 'can',
    selectedSeed: 'bean',
    message: 'Welcome to Sprout Hollow! Plant a seed, water it, and watch it grow.',
    won: false,
    over: false,
  };
}

export function seasonName(state) {
  return ['Spring', 'Summer', 'Autumn', 'Winter'][state.season];
}

export function seasonBonus(state, cropId) {
  return CROPS[cropId].season === seasonName(state).toLowerCase() ? SEASON_BONUS : 1;
}

export function growthStage(plot) {
  if (!plot.crop) return -1;
  const days = CROPS[plot.crop].growDays;
  if (plot.ready) return 3;
  if (plot.growth <= 0) return 0;
  const frac = plot.growth / days;
  if (frac < 0.5) return 1;
  if (frac < 1) return 2;
  return 3;
}

export function plant(state, index) {
  const plot = state.plots[index];
  if (!plot || plot.crop) return false;
  const seed = state.selectedSeed;
  if (state.seeds[seed] <= 0) {
    state.message = `No ${CROPS[seed].name} seeds left — buy more in the shop.`;
    return false;
  }
  state.seeds[seed]--;
  plot.crop = seed;
  plot.growth = 0;
  plot.watered = false;
  plot.ready = false;
  state.message = `Planted ${CROPS[seed].name}. Water it so it grows overnight.`;
  return true;
}

export function water(state, index) {
  const plot = state.plots[index];
  if (!plot || !plot.crop) {
    state.message = 'Nothing planted here to water.';
    return false;
  }
  if (plot.watered) {
    state.message = 'This bed is already watered today.';
    return false;
  }
  plot.watered = true;
  state.message = `Watered the ${CROPS[plot.crop].name}.`;
  return true;
}

export function harvest(state, index) {
  const plot = state.plots[index];
  if (!plot || !plot.crop || !plot.ready) return false;
  const crop = CROPS[plot.crop];
  const bonus = seasonBonus(state, plot.crop);
  const value = Math.round(crop.sellPrice * bonus);
  state.coins += value;
  state.harvest[plot.crop]++;
  state.sold += value;
  state.plots[index] = newPlot();
  state.message = `Harvested ${crop.name} for ${value} coins${bonus > 1 ? ' (in-season bonus!)' : ''}.`;
  if (state.coins >= GOAL_COINS && !state.won) {
    state.won = true;
    state.message += ` Goal reached: ${GOAL_COINS} coins! The garden thrives.`;
  }
  return true;
}

export function clearPlot(state, index) {
  const plot = state.plots[index];
  if (!plot || !plot.crop) return false;
  state.plots[index] = newPlot();
  state.message = 'Bed cleared.';
  return true;
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seedCost) {
    state.message = `Not enough coins for ${crop.name} seeds (${crop.seedCost} coins).`;
    return false;
  }
  state.coins -= crop.seedCost;
  state.seeds[cropId]++;
  state.message = `Bought 1 ${crop.name} seed for ${crop.seedCost} coins.`;
  return true;
}

export function endDay(state) {
  // Watered crops grow one day; dry crops stall. Ripe crops wait for harvest.
  for (const plot of state.plots) {
    if (!plot.crop || plot.ready) { plot.watered = false; continue; }
    if (plot.watered) {
      plot.growth++;
      if (plot.growth >= CROPS[plot.crop].growDays) plot.ready = true;
    }
    plot.watered = false;
  }
  state.day++;
  state.yearDay++;
  if (state.day > DAYS_PER_SEASON) {
    state.day = 1;
    state.season = (state.season + 1) % SEASONS_PER_YEAR;
    state.message = `A new season begins: ${seasonName(state)}! Crops in season sell for more.`;
    if (state.season === 0) state.message = `A new year in Sprout Hollow! ${seasonName(state)} returns.`;
  } else {
    state.message = `Day ${state.day} of ${seasonName(state)}. Water your crops before night.`;
  }
  if (state.yearDay > DAYS_PER_SEASON * SEASONS_PER_YEAR) {
    state.over = true;
    state.message = `The year is over. You earned ${state.sold} coins from harvests. ` +
      (state.won ? 'A wonderful harvest year!' : `The goal was ${GOAL_COINS} coins — try again!`);
  }
  return true;
}

export function totalHarvest(state) {
  return CROP_ORDER.reduce((n, c) => n + state.harvest[c], 0);
}
