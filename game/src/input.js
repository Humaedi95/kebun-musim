// input.js — Keyboard + mouse untuk "Kebun Musim".
// Menerjemahkan klik dan tombol menjadi aksi di state.js, lalu memutar suara.
// Tidak ada logika permainan di sini selain pemetaan tombol.

import { PLANTS } from './plants.js';
import { plantSeed, waterPlot, harvestPlot, clearPlot, buySeed, selectSeed, selectTool, sellHarvest, endDay, dismissSummary, newGame } from './state.js';
import { plotAtPoint, seedCards, toolButtons, sellButtonRect, endDayButtonRect } from './render.js';
import { sfx, unlockAudio } from './audio.js';

function inside(x, y, rect) {
  return x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
}

// Terapkan alat yang sedang dipilih ke satu petak.
export function applyToolToPlot(state, col, row) {
  switch (state.selectedTool) {
    case 'plant': {
      const res = plantSeed(state, col, row);
      if (res.ok) sfx.plant();
      else sfx.error();
      return res;
    }
    case 'water': {
      const res = waterPlot(state, col, row);
      if (res.ok) sfx.water();
      else sfx.error();
      return res;
    }
    case 'harvest': {
      const res = harvestPlot(state, col, row);
      if (res.ok) sfx.harvest();
      else sfx.error();
      return res;
    }
    case 'hoe': {
      const res = clearPlot(state, col, row);
      if (res.ok) sfx.plant();
      else sfx.error();
      return res;
    }
    default:
      return { ok: false, reason: 'tool' };
  }
}

// Klik mouse pada koordinat canvas (sudah diskalakan ke 1280x800).
// Mengembalikan true kalau klik ditangani oleh UI/petak.
export function handleClick(state, x, y) {
  unlockAudio();
  if (state.summary) {
    dismissSummary(state);
    return true;
  }
  // Tombol jual panen.
  if (inside(x, y, sellButtonRect())) {
    const res = sellHarvest(state);
    if (res.ok) sfx.coin();
    else sfx.error();
    return true;
  }
  // Tombol akhiri hari.
  if (inside(x, y, endDayButtonRect())) {
    const summary = endDay(state);
    if (summary) {
      sfx.day();
      if (summary.final && state.won) sfx.win();
    }
    return true;
  }
  // Tombol alat.
  for (const btn of toolButtons()) {
    if (inside(x, y, btn)) {
      selectTool(state, btn.id);
      return true;
    }
  }
  // Kartu benih: tombol "+" membeli, sisanya memilih.
  for (const card of seedCards()) {
    if (inside(x, y, { x: card.buyX, y: card.buyY, w: card.buyW, h: card.buyH })) {
      const res = buySeed(state, card.id);
      if (res.ok) sfx.buy();
      else sfx.error();
      return true;
    }
    if (inside(x, y, card)) {
      selectSeed(state, card.id);
      return true;
    }
  }
  // Petak kebun.
  const plot = plotAtPoint(x, y);
  if (plot) {
    state.cursor = { col: plot.col, row: plot.row };
    applyToolToPlot(state, plot.col, plot.row);
    return true;
  }
  return false;
}

// Tombol keyboard. Mengembalikan true kalau tombol ditangani.
export function handleKey(state, key) {
  unlockAudio();
  const k = key.toLowerCase();
  if (state.summary) {
    if (k === ' ' || k === 'enter') { dismissSummary(state); return true; }
    return false;
  }
  // Angka 1-8: pilih benih.
  if (k >= '1' && k <= '8') {
    const plant = PLANTS[Number(k) - 1];
    if (plant) { selectSeed(state, plant.id); return true; }
  }
  if (k === 'q') { selectTool(state, 'hoe'); return true; }
  if (k === 'w') { selectTool(state, 'water'); return true; }
  if (k === 'e') { selectTool(state, 'harvest'); return true; }
  if (k === ' ') {
    const summary = endDay(state);
    if (summary) {
      sfx.day();
      if (summary.final && state.won) sfx.win();
    }
    return true;
  }
  if (k === 'r') {
    if (state.gameOver) {
      const fresh = newGame();
      Object.assign(state, fresh);
      return true;
    }
  }
  // Panah: gerakkan kursor petak.
  const moves = {
    arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1],
  };
  if (moves[k]) {
    const [dx, dy] = moves[k];
    state.cursor.col = Math.max(0, Math.min(5, state.cursor.col + dx));
    state.cursor.row = Math.max(0, Math.min(3, state.cursor.row + dy));
    return true;
  }
  if (k === 'enter') {
    applyToolToPlot(state, state.cursor.col, state.cursor.row);
    return true;
  }
  return false;
}

// Gerakan mouse: perbarui posisi kursor (untuk gembor di tangan) dan
// petak yang disorot.
export function handleMouseMove(state, x, y) {
  const plot = plotAtPoint(x, y);
  if (plot) state.cursor = { col: plot.col, row: plot.row };
  return { x, y };
}
