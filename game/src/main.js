// main.js — Titik masuk "Kebun Musim": loop gambar, staging screenshot (?shot=),
// dan hook window.__kebunMusim untuk playtest otomatis.

import { newGame, plantSeed, waterPlot, harvestPlot, endDay, selectSeed, selectTool, isMature } from './state.js';
import { PLANTS, plantById, seasonOfDay } from './plants.js';
import { render, VIEW_W, VIEW_H } from './render.js';
import { handleClick, handleKey, handleMouseMove } from './input.js';
import { setMusicSeason, unlockAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

let state = newGame();
let mouse = { x: -100, y: -100 };

// --- Staging untuk screenshot (?shot=1..4) ---
// Setiap shot men-stage keadaan permainan yang berbeda, semuanya dirender
// oleh kode game sendiri, bukan gambar tempel.
function stageShot(shot) {
  const s = newGame();
  if (shot === 1) {
    // Awal musim Semi: tunas-tunas muda di bedeng.
    s.day = 1;
    s.coins = 60;
    plantSeedAt(s, 'wortel', 0, 0, 1);
    plantSeedAt(s, 'wortel', 1, 0, 1);
    plantSeedAt(s, 'bunga', 2, 0, 1);
    plantSeedAt(s, 'tomat', 0, 1, 0);
    plantSeedAt(s, 'tomat', 3, 1, 1);
    plantSeedAt(s, 'cabai', 4, 2, 0);
    s.selectedTool = 'plant';
    s.selectedSeed = 'wortel';
    s.cursor = { col: 1, row: 0 };
    s.log = ['Hari pertama musim Semi. Tanam benih Wortel Senja!'];
  } else if (shot === 2) {
    // Tengah musim Panas: bedeng di beberapa tahap tumbuh + gembor di tangan.
    s.day = 7;
    s.coins = 132;
    s.seeds.wortel = 3; s.seeds.tomat = 2; s.seeds.cabai = 4; s.seeds.melon = 2;
    plantSeedAt(s, 'wortel', 0, 0, 3);
    plantSeedAt(s, 'tomat', 1, 0, 2);
    plantSeedAt(s, 'cabai', 2, 0, 1);
    plantSeedAt(s, 'melon', 3, 0, 2);
    plantSeedAt(s, 'labu', 4, 0, 1);
    plantSeedAt(s, 'bunga', 5, 0, 0);
    plantSeedAt(s, 'tomat', 0, 1, 3);
    plantSeedAt(s, 'wortel', 1, 1, 2);
    plantSeedAt(s, 'cabai', 2, 1, 3);
    plantSeedAt(s, 'melon', 3, 1, 1);
    plantSeedAt(s, 'wortel', 4, 2, 2);
    plantSeedAt(s, 'tomat', 5, 2, 1);
    s.harvest.wortel = 2; s.harvest.tomat = 1;
    s.selectedTool = 'water';
    s.cursor = { col: 2, row: 1 };
    mouse = { x: 380, y: 330 };
    s.log = ['Musim Panas terik! Tanah cepat kering — siram petak yang kering.'];
  } else if (shot === 3) {
    // Hari panen di musim Hujan: banyak tanaman matang + keranjang penuh.
    s.day = 12;
    s.coins = 214;
    s.seeds.wortel = 5; s.seeds.jamur = 3; s.seeds.labu = 1; s.seeds.tomat = 2;
    plantSeedAt(s, 'wortel', 0, 0, 3);
    plantSeedAt(s, 'tomat', 1, 0, 3);
    plantSeedAt(s, 'jamur', 2, 0, 3);
    plantSeedAt(s, 'labu', 3, 0, 2);
    plantSeedAt(s, 'cabai', 4, 0, 3);
    plantSeedAt(s, 'wortel', 0, 1, 3);
    plantSeedAt(s, 'jamur', 1, 1, 2);
    plantSeedAt(s, 'tomat', 2, 1, 3);
    plantSeedAt(s, 'labu', 3, 1, 3);
    plantSeedAt(s, 'wortel', 4, 2, 1);
    s.harvest.wortel = 6; s.harvest.tomat = 4; s.harvest.jamur = 3; s.harvest.cabai = 2;
    s.totalHarvested = 15;
    s.totalEarned = 148;
    s.selectedTool = 'harvest';
    s.selectedSeed = 'jamur';
    s.cursor = { col: 1, row: 0 };
    s.log = ['Panen besar! Tanaman matang berkilau — panen lalu jual ke pasar.'];
  } else if (shot === 4) {
    // Musim Dingin, hari ke-17: kalender hampir penuh, target hampir tercapai.
    s.day = 17;
    s.coins = 431;
    s.seeds.kubis = 4; s.seeds.wortel = 2; s.seeds.cabai = 1;
    plantSeedAt(s, 'kubis', 0, 0, 3);
    plantSeedAt(s, 'kubis', 1, 0, 2);
    plantSeedAt(s, 'wortel', 2, 0, 1);
    plantSeedAt(s, 'kubis', 3, 0, 3);
    plantSeedAt(s, 'tomat', 4, 0, 2);
    plantSeedAt(s, 'kubis', 0, 1, 1);
    plantSeedAt(s, 'wortel', 1, 1, 3);
    s.harvest.kubis = 5; s.harvest.wortel = 3; s.harvest.tomat = 2;
    s.totalHarvested = 28;
    s.totalEarned = 356;
    s.selectedTool = 'plant';
    s.selectedSeed = 'kubis';
    s.cursor = { col: 1, row: 0 };
    s.log = ['Musim Dingin: Kubis Salju tumbuh paling cepat. 3 hari lagi!'];
  }
  return s;
}

function plantSeedAt(s, id, col, row, growth) {
  const plot = s.plots[row * 6 + col];
  const def = plantById(id);
  plot.plant = { id, growth: Math.min(growth, def.growDays) };
  plot.moisture = 55 + ((col + row) % 3) * 15;
}

// --- Loop gambar ---
function frame() {
  render(ctx, state, mouse);
  requestAnimationFrame(frame);
}

// --- Masukan ---
function toCanvasCoords(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (VIEW_W / rect.width),
    y: (e.clientY - rect.top) * (VIEW_H / rect.height),
  };
}

canvas.addEventListener('mousemove', (e) => {
  const p = toCanvasCoords(e);
  mouse = handleMouseMove(state, p.x, p.y);
});
canvas.addEventListener('click', (e) => {
  const p = toCanvasCoords(e);
  handleClick(state, p.x, p.y);
});
window.addEventListener('keydown', (e) => {
  if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault();
  handleKey(state, e.key);
});
canvas.addEventListener('pointerdown', () => unlockAudio());

// --- Mulai ---
const params = new URLSearchParams(window.location.search);
const shot = Number(params.get('shot') || 0);
if (shot >= 1 && shot <= 4) {
  state = stageShot(shot);
} else {
  setMusicSeason(seasonOfDay(state.day).season.id);
}
requestAnimationFrame(frame);

// --- Hook playtest: window.__kebunMusim ---
window.__kebunMusim = {
  get state() { return state; },
  get PLANTS() { return PLANTS; },
  newGame() { state = newGame(); return state; },
  click(x, y) { return handleClick(state, x, y); },
  key(k) { return handleKey(state, k); },
  plant(col, row) { return plantSeed(state, col, row); },
  water(col, row) { return waterPlot(state, col, row); },
  harvest(col, row) { return harvestPlot(state, col, row); },
  endDay() { return endDay(state); },
  matureCount() { return state.plots.filter((p) => p.plant && isMature(p)).length; },
  plantedCount() { return state.plots.filter((p) => p.plant).length; },
};
