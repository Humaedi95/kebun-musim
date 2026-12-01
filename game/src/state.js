// state.js — Keadaan permainan "Kebun Musim": kebun, ekonomi, musim, dan hari.
// Semua aturan main tinggal di sini; render.js hanya menggambar, input.js hanya
// menerjemahkan klik/tombol menjadi pemanggilan fungsi di bawah ini.

import { PLANTS, SEASONS, YEAR_DAYS, GOAL_COINS, plantById, seasonOfDay, growthPerDay } from './plants.js';

export const GRID_COLS = 6;
export const GRID_ROWS = 4;

export function newPlot() {
  return { plant: null, moisture: 40, dryDays: 0 };
}

export function newGame() {
  const plots = [];
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) plots.push(newPlot());
  const seeds = {};
  const harvest = {};
  for (const p of PLANTS) { seeds[p.id] = 0; harvest[p.id] = 0; }
  seeds.wortel = 4;
  seeds.tomat = 3;
  seeds.bunga = 2;
  seeds.cabai = 1;
  return {
    day: 1,
    coins: 60,
    goal: GOAL_COINS,
    seeds,
    harvest,
    plots,
    selectedSeed: 'wortel',
    selectedTool: 'plant', // 'plant' | 'water' | 'harvest' | 'hoe'
    cursor: { col: 0, row: 0 },
    log: ['Selamat datang di Kebun Musim! Tanam benih, siram, lalu panen.'],
    summary: null, // ringkasan akhir hari, ditampilkan sebagai overlay
    gameOver: false,
    won: false,
    totalEarned: 0,
    totalHarvested: 0,
    totalWithered: 0,
  };
}

export function plotAt(state, col, row) {
  if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
  return state.plots[row * GRID_COLS + col];
}

export function isMature(plot) {
  if (!plot.plant) return false;
  const def = plantById(plot.plant.id);
  return plot.plant.growth >= def.growDays;
}

// Tahap visual: 0 benih, 1 tunas, 2 tumbuh, 3 matang.
export function growthStage(plot) {
  if (!plot.plant) return -1;
  const def = plantById(plot.plant.id);
  if (plot.plant.growth >= def.growDays) return 3;
  const ratio = plot.plant.growth / def.growDays;
  if (ratio <= 0) return 0;
  if (ratio < 0.5) return 1;
  return 2;
}

function pushLog(state, text) {
  state.log.unshift(text);
  if (state.log.length > 5) state.log.length = 5;
}

export function selectSeed(state, id) {
  if (!plantById(id)) return false;
  state.selectedSeed = id;
  state.selectedTool = 'plant';
  pushLog(state, `Benih dipilih: ${plantById(id).name}. Klik petak untuk menanam.`);
  return true;
}

export function selectTool(state, tool) {
  if (!['plant', 'water', 'harvest', 'hoe'].includes(tool)) return false;
  state.selectedTool = tool;
  const names = { plant: 'Tanam', water: 'Siram', harvest: 'Panen', hoe: 'Cangkul' };
  pushLog(state, `Alat dipilih: ${names[tool]}.`);
  return true;
}

export function buySeed(state, id) {
  const def = plantById(id);
  if (!def) return { ok: false, reason: 'unknown' };
  if (state.coins < def.seedPrice) return { ok: false, reason: 'coins' };
  state.coins -= def.seedPrice;
  state.seeds[id] += 1;
  pushLog(state, `Beli 1 benih ${def.name} (${def.seedPrice} koin).`);
  return { ok: true };
}

export function plantSeed(state, col, row) {
  const plot = plotAt(state, col, row);
  if (!plot) return { ok: false, reason: 'outside' };
  if (plot.plant) return { ok: false, reason: 'occupied' };
  const def = plantById(state.selectedSeed);
  if (!def) return { ok: false, reason: 'noseed' };
  if (state.seeds[def.id] <= 0) return { ok: false, reason: 'empty' };
  state.seeds[def.id] -= 1;
  plot.plant = { id: def.id, growth: 0 };
  plot.moisture = Math.max(plot.moisture, 35);
  pushLog(state, `Menanam ${def.name} di petak ${col + 1},${row + 1}.`);
  return { ok: true, plant: def.id };
}

export function waterPlot(state, col, row) {
  const plot = plotAt(state, col, row);
  if (!plot) return { ok: false, reason: 'outside' };
  plot.moisture = 100;
  plot.dryDays = 0;
  pushLog(state, `Menyiram petak ${col + 1},${row + 1} sampai basah.`);
  return { ok: true };
}

export function harvestPlot(state, col, row) {
  const plot = plotAt(state, col, row);
  if (!plot || !plot.plant) return { ok: false, reason: 'empty' };
  if (!isMature(plot)) return { ok: false, reason: 'notready' };
  const def = plantById(plot.plant.id);
  state.harvest[def.id] += 1;
  state.totalHarvested += 1;
  plot.plant = null;
  pushLog(state, `Panen ${def.name}! Masuk keranjang panen.`);
  return { ok: true, plant: def.id };
}

export function clearPlot(state, col, row) {
  const plot = plotAt(state, col, row);
  if (!plot || !plot.plant) return { ok: false, reason: 'empty' };
  const def = plantById(plot.plant.id);
  plot.plant = null;
  plot.moisture = 40;
  pushLog(state, `Mencangkul ${def.name} yang layu di petak ${col + 1},${row + 1}.`);
  return { ok: true };
}

// Jual semua hasil panen sekaligus. Dipanggil dari tombol "Jual Panen".
export function sellHarvest(state) {
  let earned = 0;
  let count = 0;
  for (const p of PLANTS) {
    const n = state.harvest[p.id];
    if (n > 0) {
      earned += n * p.sellPrice;
      count += n;
      state.harvest[p.id] = 0;
    }
  }
  if (count === 0) return { ok: false, reason: 'empty' };
  state.coins += earned;
  state.totalEarned += earned;
  pushLog(state, `Menjual ${count} hasil panen: +${earned} koin!`);
  return { ok: true, earned, count };
}

// Akhiri hari: tanaman tumbuh kalau tanah lembap, hujan membasahi tanah,
// tanaman kering dua hari berturut-turut akan layu.
export function endDay(state) {
  if (state.gameOver) return null;
  const { season } = seasonOfDay(state.day);
  let grew = 0;
  let withered = 0;
  let rained = false;
  if (season.id === 'hujan') {
    rained = true;
    for (const plot of state.plots) plot.moisture = Math.min(100, plot.moisture + 35);
  }
  for (const plot of state.plots) {
    if (!plot.plant) {
      plot.moisture = Math.max(0, plot.moisture - 10);
      continue;
    }
    const def = plantById(plot.plant.id);
    if (plot.moisture >= 30) {
      plot.plant.growth += growthPerDay(def, state.day);
      if (plot.plant.growth > def.growDays) plot.plant.growth = def.growDays;
      plot.dryDays = 0;
      grew++;
    } else {
      plot.dryDays += 1;
      if (plot.dryDays >= 2) {
        plot.plant = null;
        plot.moisture = 30;
        withered++;
        state.totalWithered += 1;
      }
    }
    // Panas mengeringkan tanah lebih cepat.
    const dryRate = season.id === 'panas' ? 35 : 25;
    plot.moisture = Math.max(0, plot.moisture - dryRate);
  }
  const summary = {
    day: state.day,
    season: season.name,
    grew,
    withered,
    rained,
    coins: state.coins,
  };
  state.day += 1;
  if (state.day > YEAR_DAYS) {
    state.gameOver = true;
    state.won = state.coins >= state.goal;
    summary.final = true;
  }
  state.summary = summary;
  pushLog(state, `Hari ${summary.day} selesai. ${grew} tanaman tumbuh${withered ? `, ${withered} layu` : ''}.`);
  return summary;
}

export function dismissSummary(state) {
  state.summary = null;
}

export function seasonProgress(state) {
  return { day: state.day, total: YEAR_DAYS, season: seasonOfDay(Math.min(state.day, YEAR_DAYS)).season };
}

export { SEASONS, YEAR_DAYS, GOAL_COINS };
