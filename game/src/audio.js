// audio.js — Suara "Kebun Musim" dari WebAudio oscillator, tanpa file suara.
// Setiap aksi punya bunyi sendiri; musik latar adalah arpeggio lembut yang
// diputar pelan saat permainan berjalan.

let ctx = null;
let musicTimer = null;
let musicOn = false;

function audioCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.12, when = 0) {
  const ac = audioCtx();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// Siraman air: bunyi turun seperti tetesan.
function waterSound() {
  const ac = audioCtx();
  if (!ac) return;
  const t0 = ac.currentTime;
  for (let i = 0; i < 6; i++) {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(900 - i * 110, t0 + i * 0.05);
    gain.gain.setValueAtTime(0.08, t0 + i * 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.05 + 0.09);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0 + i * 0.05);
    osc.stop(t0 + i * 0.05 + 0.1);
  }
}

export const sfx = {
  plant() { tone(320, 0.12, 'triangle', 0.14); tone(480, 0.1, 'triangle', 0.1, 0.06); },
  water() { waterSound(); },
  harvest() { tone(523, 0.1, 'sine', 0.14); tone(659, 0.1, 'sine', 0.14, 0.08); tone(784, 0.16, 'sine', 0.14, 0.16); },
  coin() { tone(988, 0.09, 'square', 0.06); tone(1319, 0.14, 'square', 0.06, 0.07); },
  buy() { tone(440, 0.08, 'triangle', 0.12); tone(554, 0.12, 'triangle', 0.12, 0.07); },
  error() { tone(160, 0.18, 'sawtooth', 0.07); },
  day() { tone(392, 0.12, 'sine', 0.12); tone(523, 0.12, 'sine', 0.12, 0.1); tone(659, 0.2, 'sine', 0.12, 0.2); },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.13, i * 0.12));
  },
};

// Arpeggio musim: nada dasar berubah mengikuti musim yang sedang berjalan.
const SEASON_NOTES = {
  semi: [523, 587, 659, 784],
  panas: [494, 587, 698, 880],
  hujan: [440, 523, 587, 659],
  dingin: [392, 494, 587, 784],
};

export function startMusic(seasonId) {
  if (musicOn) return;
  musicOn = true;
  let step = 0;
  musicTimer = setInterval(() => {
    const notes = SEASON_NOTES[seasonId] || SEASON_NOTES.semi;
    const f = notes[step % notes.length];
    tone(f, 0.5, 'sine', 0.035);
    step++;
  }, 420);
}

export function setMusicSeason(seasonId) {
  // Nada berikutnya otomatis memakai tangga nada musim baru.
  startMusic(seasonId);
}

export function stopMusic() {
  musicOn = false;
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
}

export function unlockAudio() {
  audioCtx();
}
