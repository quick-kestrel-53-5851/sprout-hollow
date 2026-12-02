// Sprout Hollow — everything the player sees. Canvas drawing only; no game rules here.

import { CROPS, CROP_ORDER, SEASONS, DAYS_PER_SEASON, COLS, ROWS, GOAL_COINS, TOOLS } from './config.js';
import { growthStage, seasonName, seasonBonus, totalHarvest } from './state.js';

export const W = 1280;
export const H = 800;

// Layout: plots on the left, panels on the right, message bar at the bottom.
export function layout() {
  const plotW = 184, plotH = 158, gapX = 14, gapY = 16;
  const plots = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      plots.push({
        x: 28 + c * (plotW + gapX),
        y: 96 + r * (plotH + gapY),
        w: plotW, h: plotH,
      });
    }
  }
  return {
    plots,
    endDay: { x: 1088, y: 12, w: 168, h: 40 },
    mute: { x: 1032, y: 12, w: 44, h: 40 },
    tools: [
      { id: 'hand', x: 856, y: 104, w: 128, h: 48 },
      { id: 'can', x: 992, y: 104, w: 128, h: 48 },
      { id: 'shovel', x: 1128, y: 104, w: 128, h: 48 },
    ],
    seeds: CROP_ORDER.map((id, i) => ({
      id, x: 856, y: 188 + i * 52, w: 400, h: 46,
      buy: { x: 1152, y: 194 + i * 52, w: 104, h: 34 },
    })),
  };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawLeaf(ctx, x, y, size, color, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -size / 2, size / 2.4, size / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCrop(ctx, cropId, stage, cx, baseY, size, t) {
  const crop = CROPS[cropId];
  ctx.save();
  if (stage === 0) {
    ctx.fillStyle = '#5a3d24';
    for (const [dx, dy] of [[-14, -4], [0, 2], [14, -4]]) {
      ctx.beginPath(); ctx.arc(cx + dx, baseY - 8 + dy, 5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (stage === 1) {
    ctx.strokeStyle = crop.color; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.lineTo(cx, baseY - 18); ctx.stroke();
    drawLeaf(ctx, cx - 8, baseY - 16, 14, crop.color, -0.7);
    drawLeaf(ctx, cx + 8, baseY - 16, 14, crop.color, 0.7);
  } else if (stage === 2) {
    ctx.strokeStyle = crop.color; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.quadraticCurveTo(cx + 4, baseY - 26, cx, baseY - 44); ctx.stroke();
    drawLeaf(ctx, cx - 12, baseY - 26, 18, crop.color, -0.8);
    drawLeaf(ctx, cx + 12, baseY - 34, 18, crop.color, 0.8);
    drawLeaf(ctx, cx - 6, baseY - 44, 14, crop.color, -0.4);
  } else {
    // Mature: crop-specific fruit, plus a gentle sway.
    const sway = Math.sin(t / 500 + cx) * 2;
    ctx.strokeStyle = crop.color; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.quadraticCurveTo(cx + sway, baseY - 30, cx + sway, baseY - 52); ctx.stroke();
    drawLeaf(ctx, cx - 14 + sway, baseY - 30, 20, crop.color, -0.8);
    drawLeaf(ctx, cx + 14 + sway, baseY - 38, 20, crop.color, 0.8);
    ctx.fillStyle = crop.fruit;
    if (cropId === 'bean') {
      for (const dx of [-12, 2, 14]) {
        ctx.save(); ctx.translate(cx + dx, baseY - 34); ctx.rotate(0.3);
        rr(ctx, -4, -14, 8, 28, 4); ctx.fill(); ctx.restore();
      }
    } else if (cropId === 'melon') {
      ctx.beginPath(); ctx.arc(cx + sway, baseY - 52, 20, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c98f2e'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx + sway, baseY - 52, 13, 0.4, Math.PI - 0.4); ctx.stroke();
    } else if (cropId === 'carrot') {
      ctx.beginPath(); ctx.moveTo(cx - 12 + sway, baseY - 30); ctx.lineTo(cx + 12 + sway, baseY - 30);
      ctx.lineTo(cx + sway, baseY + 2); ctx.closePath(); ctx.fill();
      drawLeaf(ctx, cx - 6 + sway, baseY - 34, 16, '#4c9a3f', -0.5);
      drawLeaf(ctx, cx + 6 + sway, baseY - 34, 16, '#4c9a3f', 0.5);
    } else {
      for (const [dx, dy] of [[-14, -46], [4, -56], [16, -42], [-2, -40]]) {
        ctx.beginPath(); ctx.arc(cx + dx + sway, baseY + dy, 7, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(cx - 12 + sway, baseY - 48, 2, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function drawWateringCan(ctx, x, y, scale, color = '#3f7fd0') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  rr(ctx, -16, -12, 32, 24, 6); ctx.fill();
  ctx.fillStyle = '#2f63a3';
  ctx.beginPath(); ctx.moveTo(14, -6); ctx.lineTo(30, -14); ctx.lineTo(30, -8); ctx.lineTo(14, 2); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(31, -11, 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2f63a3'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(-16, 0, 10, Math.PI / 2, Math.PI * 1.5); ctx.stroke();
  ctx.fillStyle = '#bfe0ff';
  ctx.fillRect(-10, -16, 20, 4);
  ctx.restore();
}

function drawDroplet(ctx, x, y, s) {
  ctx.fillStyle = '#5db4f0';
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.quadraticCurveTo(x + s, y, x, y + s);
  ctx.quadraticCurveTo(x - s, y, x, y - s);
  ctx.fill();
}

export function render(ctx, state, ui, t) {
  const season = SEASONS[state.season];
  const L = layout();
  ctx.clearRect(0, 0, W, H);

  // Sky and grass.
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 64, W, H - 64);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  for (let i = 0; i < 4; i++) {
    const cx = ((t / 40 + i * 340) % 760) + 20;
    ctx.beginPath(); ctx.ellipse(cx, 40 + i * 6, 46, 12, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Top bar.
  ctx.fillStyle = 'rgba(30,50,25,0.85)';
  ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('🌱 Sprout Hollow', 24, 34);
  ctx.font = '16px sans-serif';
  ctx.fillText(`${seasonName(state)} · Day ${state.day} of ${DAYS_PER_SEASON} · Year day ${state.yearDay}`, 280, 34);
  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText(`🪙 ${state.coins} coins`, 640, 34);
  ctx.fillStyle = '#fff';
  ctx.font = '15px sans-serif';
  ctx.fillText(`Goal: ${GOAL_COINS}`, 800, 34);
  // Mute button.
  rr(ctx, L.mute.x, L.mute.y, L.mute.w, L.mute.h, 8);
  ctx.fillStyle = ui.muted ? '#888' : '#5da83c'; ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '18px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(ui.muted ? '🔇' : '🔊', L.mute.x + 22, L.mute.y + 21);
  // End Day button.
  rr(ctx, L.endDay.x, L.endDay.y, L.endDay.w, L.endDay.h, 8);
  ctx.fillStyle = '#e8a13a'; ctx.fill();
  ctx.fillStyle = '#3a2400'; ctx.font = 'bold 17px sans-serif';
  ctx.fillText('🌙 End Day ⏎', L.endDay.x + 84, L.endDay.y + 21);
  ctx.textAlign = 'left';

  // Garden plots.
  state.plots.forEach((plot, i) => {
    const p = L.plots[i];
    const hover = ui.hoverPlot === i;
    ctx.fillStyle = hover ? '#8a5a33' : season.soil;
    rr(ctx, p.x, p.y, p.w, p.h, 14); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let f = 0; f < 3; f++) {
      ctx.fillRect(p.x + 14, p.y + 34 + f * 44, p.w - 28, 6);
    }
    if (plot.crop) {
      const stage = growthStage(plot);
      drawCrop(ctx, plot.crop, stage, p.x + p.w / 2, p.y + p.h - 26, 1, t);
      if (plot.ready) {
        ctx.fillStyle = '#ffd94d';
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✦ READY ✦', p.x + p.w / 2, p.y + 24);
        ctx.textAlign = 'left';
      } else {
        ctx.fillStyle = '#fff';
        ctx.font = '13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${CROPS[plot.crop].name} · ${plot.growth}/${CROPS[plot.crop].growDays} days`, p.x + p.w / 2, p.y + 22);
        ctx.textAlign = 'left';
      }
      if (plot.watered) {
        drawDroplet(ctx, p.x + p.w - 22, p.y + 22, 8);
        drawDroplet(ctx, p.x + p.w - 38, p.y + 30, 6);
      }
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('empty bed', p.x + p.w / 2, p.y + p.h / 2);
      ctx.textAlign = 'left';
    }
    if (hover) {
      ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3;
      rr(ctx, p.x, p.y, p.w, p.h, 14); ctx.stroke();
    }
  });

  // Right sidebar.
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  rr(ctx, 840, 76, 416, 560, 14); ctx.fill();
  ctx.fillStyle = '#2c4a22';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('Tools  (H / W / S)', 856, 94);
  for (const b of L.tools) {
    const active = state.tool === b.id;
    rr(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.fillStyle = active ? '#3f7fd0' : '#e6e2d8'; ctx.fill();
    if (active) { ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3; ctx.stroke(); }
    ctx.fillStyle = active ? '#fff' : '#333';
    ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    if (b.id === 'can') drawWateringCan(ctx, b.x + 22, b.y + 26, 0.55, active ? '#fff' : '#3f7fd0');
    ctx.fillText(TOOLS[b.id].name, b.x + (b.id === 'can' ? 80 : 64), b.y + 30);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = '#2c4a22';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('Seed Shop — click a row to pick', 856, 178);
  for (const row of L.seeds) {
    const crop = CROPS[row.id];
    const picked = state.selectedSeed === row.id;
    rr(ctx, row.x, row.y, row.w, row.h, 8);
    ctx.fillStyle = picked ? '#dff0d0' : '#f4f1e8'; ctx.fill();
    if (picked) { ctx.strokeStyle = '#5da83c'; ctx.lineWidth = 2; ctx.stroke(); }
    drawLeaf(ctx, row.x + 22, row.y + 26, 12, crop.color, -0.6);
    drawLeaf(ctx, row.x + 32, row.y + 26, 12, crop.color, 0.6);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(row.x + 27, row.y + 18, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#222'; ctx.font = '15px sans-serif';
    ctx.fillText(`${crop.name} · ${crop.growDays}d · sells ${crop.sellPrice}c`, row.x + 56, row.y + 20);
    ctx.fillStyle = '#666'; ctx.font = '13px sans-serif';
    ctx.fillText(`You own: ${state.seeds[row.id]} seeds · ${seasonBonus(state, row.id) > 1 ? '★ in season!' : 'season: ' + crop.season}`, row.x + 56, row.y + 38);
    rr(ctx, row.buy.x, row.buy.y, row.buy.w, row.buy.h, 6);
    ctx.fillStyle = '#5da83c'; ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`Buy ${crop.seedCost}c`, row.buy.x + 52, row.buy.y + 19);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = '#2c4a22';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('Harvest Basket', 856, 424);
  ctx.fillStyle = '#333'; ctx.font = '14px sans-serif';
  ctx.fillText(`${CROPS.bean.name} ×${state.harvest.bean}    ${CROPS.melon.name} ×${state.harvest.melon}`, 856, 448);
  ctx.fillText(`${CROPS.carrot.name} ×${state.harvest.carrot}    ${CROPS.berry.name} ×${state.harvest.berry}`, 856, 468);
  ctx.fillText(`Total harvested: ${totalHarvest(state)}  ·  Earned: ${state.sold} coins`, 856, 490);

  ctx.fillStyle = '#2c4a22';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText("Season Calendar", 856, 516);
  const cellW = 52, cellH = 24;
  SEASONS.forEach((s, si) => {
    ctx.fillStyle = s.leaf;
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(s.name.slice(0, 3), 856, 546 + si * 26);
    for (let d = 0; d < DAYS_PER_SEASON; d++) {
      const x = 896 + d * (cellW + 2);
      const y = 530 + si * 26;
      const isNow = si === state.season && d + 1 === state.day;
      const isPast = si < state.season || (si === state.season && d + 1 < state.day);
      rr(ctx, x, y, cellW, cellH, 5);
      ctx.fillStyle = isNow ? '#ffd94d' : isPast ? '#c9c2b2' : '#eef3e6';
      ctx.fill();
      if (isNow) { ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2; ctx.stroke(); }
      ctx.fillStyle = '#333'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(String(d + 1), x + cellW / 2, y + 14);
      ctx.textAlign = 'left';
    }
  });

  // Message bar.
  ctx.fillStyle = 'rgba(30,50,25,0.88)';
  rr(ctx, 24, 640, 1232, 84, 10); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif';
  ctx.fillText(state.message, 44, 672);
  ctx.fillStyle = '#cfe8c0'; ctx.font = '13px sans-serif';
  ctx.fillText('Click a bed to use the selected tool · 1–4 pick a seed · Space ends the day · Arrow keys move the cursor', 44, 698);

  // Win / game-over banner.
  if (state.won || state.over) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff8e0';
    rr(ctx, 340, 280, 600, 180, 16); ctx.fill();
    ctx.fillStyle = '#2c4a22'; ctx.textAlign = 'center';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(state.won ? '🌻 Harvest Goal Reached!' : '🍂 The Year Ends', 640, 340);
    ctx.font = '17px sans-serif';
    ctx.fillText(`Coins: ${state.coins} · Harvests: ${totalHarvest(state)} · Earned: ${state.sold}`, 640, 386);
    ctx.fillText('Press Space to start a new year.', 640, 420);
    ctx.textAlign = 'left';
  }

  // Watering can follows the cursor when the can is in hand.
  if (ui.mouse.inside && state.tool === 'can' && !state.over) {
    drawWateringCan(ctx, ui.mouse.x, ui.mouse.y - 10, 1.1);
    ctx.fillStyle = 'rgba(93,180,240,0.7)';
    for (let i = 0; i < 3; i++) {
      drawDroplet(ctx, ui.mouse.x + 34 + i * 4, ui.mouse.y + 26 + i * 10, 5);
    }
  }
}
