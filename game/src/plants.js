// plants.js — Data tanaman orisinal "Kebun Musim".
// Setiap tanaman punya jadwal tumbuh, harga benih, harga jual, dan musim bonusnya.
// Semua nama, warna, dan angka adalah ciptaan sendiri untuk game ini.

export const SEASONS = [
  { id: 'semi',   name: 'Semi',   color: '#7ec850', dark: '#4d8a2e', days: 5, hint: 'Musim tanam: semua benih tumbuh subur.' },
  { id: 'panas',  name: 'Panas',  color: '#f2a541', dark: '#b96f14', days: 5, hint: 'Tanah cepat kering. Siram lebih sering!' },
  { id: 'hujan',  name: 'Hujan',  color: '#5aa7d6', dark: '#2f6d96', days: 5, hint: 'Hujan membasahi tanah setiap pagi.' },
  { id: 'dingin', name: 'Dingin', color: '#9fc6e8', dark: '#5d86a8', days: 5, hint: 'Hanya tanaman tahan dingin yang tumbuh cepat.' },
];

export const YEAR_DAYS = 20;
export const GOAL_COINS = 500;

// id, nama, warna buah/daun, hari tumbuh, harga benih, harga jual,
// musim bonus (tumbuh 2x lebih cepat di musim itu), deskripsi singkat.
export const PLANTS = [
  {
    id: 'wortel', name: 'Wortel Senja', short: 'Wortel',
    leaf: '#5da24a', fruit: '#e8722a', stem: '#3e7a33',
    growDays: 3, seedPrice: 5, sellPrice: 12, bonusSeason: null,
    blurb: 'Cepat panen, cocok untuk pemula.',
  },
  {
    id: 'tomat', name: 'Tomat Lampu', short: 'Tomat',
    leaf: '#4c9a3f', fruit: '#d93a2b', stem: '#2f6b2a',
    growDays: 4, seedPrice: 8, sellPrice: 20, bonusSeason: null,
    blurb: 'Buahnya bulat merah seperti lampu kecil.',
  },
  {
    id: 'cabai', name: 'Cabai Api Kecil', short: 'Cabai',
    leaf: '#3f8f46', fruit: '#c22418', stem: '#2c6b31',
    growDays: 5, seedPrice: 10, sellPrice: 26, bonusSeason: 'panas',
    blurb: 'Pedasnya naik di musim Panas.',
  },
  {
    id: 'labu', name: 'Labu Bulan', short: 'Labu',
    leaf: '#6aa84f', fruit: '#f2b234', stem: '#4a7a35',
    growDays: 6, seedPrice: 14, sellPrice: 38, bonusSeason: 'hujan',
    blurb: 'Besar dan berat, butuh waktu lama.',
  },
  {
    id: 'bunga', name: 'Bunga Embun', short: 'Bunga',
    leaf: '#7fb069', fruit: '#e88bb1', stem: '#4c8a4a',
    growDays: 2, seedPrice: 6, sellPrice: 16, bonusSeason: 'semi',
    blurb: 'Mekar kilat di musim Semi.',
  },
  {
    id: 'melon', name: 'Melon Pasir', short: 'Melon',
    leaf: '#5da24a', fruit: '#8fc97a', stem: '#3e7a33',
    growDays: 5, seedPrice: 12, sellPrice: 32, bonusSeason: 'panas',
    blurb: 'Manisnya puncak saat musim Panas.',
  },
  {
    id: 'jamur', name: 'Jamur Hujan', short: 'Jamur',
    leaf: '#8a9a5b', fruit: '#d8cfc0', stem: '#7a6a55',
    growDays: 3, seedPrice: 7, sellPrice: 18, bonusSeason: 'hujan',
    blurb: 'Tumbuh sendiri setelah hujan turun.',
  },
  {
    id: 'kubis', name: 'Kubis Salju', short: 'Kubis',
    leaf: '#7fae8e', fruit: '#bfe3c8', stem: '#5d8a6d',
    growDays: 4, seedPrice: 9, sellPrice: 24, bonusSeason: 'dingin',
    blurb: 'Justru makin renyah di musim Dingin.',
  },
];

export function plantById(id) {
  return PLANTS.find((p) => p.id === id) || null;
}

export function seasonOfDay(day) {
  let d = day;
  for (let i = 0; i < SEASONS.length; i++) {
    if (d <= SEASONS[i].days) return { season: SEASONS[i], index: i, dayInSeason: d };
    d -= SEASONS[i].days;
  }
  const last = SEASONS[SEASONS.length - 1];
  return { season: last, index: SEASONS.length - 1, dayInSeason: last.days };
}

export function seasonNameOfDay(day) {
  return seasonOfDay(day).season.name;
}

// Kecepatan tumbuh: 2x kalau tanaman sedang di musim bonusnya.
export function growthPerDay(plant, day) {
  const { season } = seasonOfDay(day);
  return plant.bonusSeason === season.id ? 2 : 1;
}
