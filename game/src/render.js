// render.js — Semua gambar "Kebun Musim" digambar di canvas 2D: kebun, tanaman,
// kalender musim, inventaris, dan watering can yang terlihat di tangan.
// Tidak ada gambar dari luar: semua bentuk digambar dari kode.

import { PLANTS, SEASONS, YEAR_DAYS, plantById, seasonOfDay } from './plants.js';
import { GRID_COLS, GRID_ROWS, growthStage, isMature, seasonProgress } from './state.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;

// Tata letak layar (koordinat canvas 1280x800).
export const LAYOUT = {
  gardenX: 32, gardenY: 144, cellW: 116, cellH: 128, gapX: 8, gapY: 10,
  panelX: 800, panelW: 448,
  toolY: 116, toolH: 52,
  seedY: 214, seedCardW: 218, seedCardH: 50, seedGap: 6,
  harvestY: 470,
  sellY: 560, sellH: 46,
  logY: 624, logH: 150,
};

export function plotRect(col, row) {
  const L = LAYOUT;
  return {
    x: L.gardenX + col * (L.cellW + L.gapX),
    y: L.gardenY + row * (L.cellH + L.gapY),
    w: L.cellW, h: L.cellH,
  };
}

export function plotAtPoint(x, y) {
  const L = LAYOUT;
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const rect = plotRect(c, r);
      if (x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h) {
        return { col: c, row: r };
      }
    }
  }
  return null;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function soilColor(moisture) {
  // Tanah makin gelap kalau makin basah.
  const t = moisture / 100;
  const r = Math.round(150 - 55 * t);
  const g = Math.round(105 - 40 * t);
  const b = Math.round(62 - 22 * t);
  return `rgb(${r},${g},${b})`;
}

// Gambar tanaman menurut tahap tumbuhnya, di tengah petak (cx, cy = dasar tanaman).
export function drawPlant(ctx, def, stage, cx, baseY, mature) {
  ctx.save();
  ctx.translate(cx, baseY);
  if (stage === 0) {
    // Benih: tiga titik kecil di tanah.
    ctx.fillStyle = '#f5e6c8';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.arc(dx, -4, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 1) {
    // Tunas: dua daun kecil.
    ctx.strokeStyle = def.stem;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -16); ctx.stroke();
    ctx.fillStyle = def.leaf;
    ctx.beginPath(); ctx.ellipse(-8, -14, 9, 5, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(8, -14, 9, 5, 0.5, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 2) {
    // Tumbuh: batang + daun lebih besar.
    ctx.strokeStyle = def.stem;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -34); ctx.stroke();
    ctx.fillStyle = def.leaf;
    ctx.beginPath(); ctx.ellipse(-14, -22, 14, 7, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(14, -26, 14, 7, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -38, 10, 6, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    // Matang: tanaman penuh + buah.
    ctx.strokeStyle = def.stem;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -46); ctx.stroke();
    ctx.fillStyle = def.leaf;
    ctx.beginPath(); ctx.ellipse(-18, -28, 17, 9, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(18, -32, 17, 9, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-8, -48, 13, 8, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(10, -48, 13, 8, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = def.fruit;
    for (const [dx, dy, r] of [[-12, -38, 8], [12, -42, 8], [0, -30, 7]]) {
      ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.arc(dx - 2, dy - 2, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = def.fruit;
    }
    if (mature) {
      // Kilau "siap panen".
      ctx.strokeStyle = '#ffd94d';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.arc(0, -30, 52, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  ctx.restore();
}

// Watering can (gembor) — dipakai di kursor, tombol alat, dan HUD.
export function drawWateringCan(ctx, x, y, scale, tilt = -0.15) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  // Badan gembor.
  ctx.fillStyle = '#4a90c2';
  roundRect(ctx, -16, -12, 32, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#6fb3e0';
  roundRect(ctx, -16, -12, 32, 9, 8);
  ctx.fill();
  // Moncong penyiram.
  ctx.fillStyle = '#3a7aa8';
  ctx.beginPath();
  ctx.moveTo(14, -6); ctx.lineTo(34, -20); ctx.lineTo(36, -12); ctx.lineTo(16, 4);
  ctx.closePath(); ctx.fill();
  // Kepala penyiram + tetesan.
  ctx.fillStyle = '#2f6d96';
  ctx.beginPath(); ctx.arc(36, -18, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7cc4f0';
  for (const [dx, dy] of [[40, -6], [46, -2], [38, 2]]) {
    ctx.beginPath(); ctx.arc(dx, dy, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  // Gagang.
  ctx.strokeStyle = '#2f6d96';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(-16, 1, 10, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.restore();
}

function drawCangkul(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#8a6b45';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-12, 14); ctx.lineTo(10, -10); ctx.stroke();
  ctx.fillStyle = '#9aa5ad';
  ctx.beginPath(); ctx.moveTo(10, -10); ctx.lineTo(24, -2); ctx.lineTo(18, 6); ctx.lineTo(6, -2); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawBasket(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#b07a3e';
  ctx.beginPath();
  ctx.moveTo(-16, -4); ctx.lineTo(16, -4); ctx.lineTo(12, 12); ctx.lineTo(-12, 12);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8a5a28';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-16, 2); ctx.lineTo(16, 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-16, 8); ctx.lineTo(16, 8); ctx.stroke();
  ctx.strokeStyle = '#8a5a28';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, -4, 12, Math.PI, 0); ctx.stroke();
  ctx.restore();
}

function drawSeedPacket(ctx, x, y, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#f7f3e6';
  roundRect(ctx, -13, -16, 26, 32, 3);
  ctx.fill();
  ctx.strokeStyle = '#c9bfa5';
  ctx.lineWidth = 1.5;
  roundRect(ctx, -13, -16, 26, 32, 3);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(0, -4, 7, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a9a5b';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(0, 12); ctx.stroke();
  ctx.restore();
}

function drawTopBar(ctx, state) {
  const { season } = seasonProgress(state);
  ctx.fillStyle = '#3d6b35';
  ctx.fillRect(0, 0, VIEW_W, 56);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('🌱 Kebun Musim', 24, 29);
  ctx.font = '16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Hari ${state.day} / ${YEAR_DAYS}  •  Musim ${season.name}`, 560, 29);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`🪙 ${state.coins} koin`, 1060, 29);
  ctx.fillStyle = '#fff8e7';
  ctx.font = '15px sans-serif';
  ctx.fillText(`Target: ${state.goal} koin`, 1256, 29);
  // Bilah progres target.
  const bw = 180;
  const bx = 1076;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, bx, 42, bw, 8, 4);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  roundRect(ctx, bx, 42, bw * Math.min(1, state.coins / state.goal), 8, 4);
  ctx.fill();
}

function drawGarden(ctx, state, mouse) {
  const L = LAYOUT;
  ctx.fillStyle = '#8fbf6f';
  roundRect(ctx, 16, 108, L.panelX - 32, 668, 14);
  ctx.fill();
  ctx.fillStyle = '#2f5230';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('Bedeng Kebun — klik petak untuk memakai alat terpilih', 32, 136);
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const plot = state.plots[r * GRID_COLS + c];
      const rect = plotRect(c, r);
      const hovered = state.cursor.col === c && state.cursor.row === r;
      ctx.fillStyle = soilColor(plot.moisture);
      roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
      ctx.fill();
      // Garis alur tanah.
      ctx.strokeStyle = 'rgba(0,0,0,0.12)';
      ctx.lineWidth = 2;
      for (let i = 1; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(rect.x + 10, rect.y + i * 30);
        ctx.lineTo(rect.x + rect.w - 10, rect.y + i * 30);
        ctx.stroke();
      }
      if (plot.moisture < 30) {
        // Tanah kering: retakan + tanda tetes.
        ctx.strokeStyle = 'rgba(60,40,20,0.5)';
        ctx.beginPath();
        ctx.moveTo(rect.x + 20, rect.y + 18); ctx.lineTo(rect.x + 40, rect.y + 34); ctx.lineTo(rect.x + 30, rect.y + 50);
        ctx.stroke();
        ctx.fillStyle = '#2f6d96';
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('💧 kering!', rect.x + 8, rect.y + 20);
      }
      if (plot.plant) {
        const def = plantById(plot.plant.id);
        const stage = growthStage(plot);
        drawPlant(ctx, def, stage, rect.x + rect.w / 2, rect.y + rect.h - 22, isMature(plot));
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(def.short, rect.x + rect.w / 2, rect.y + rect.h - 6);
        if (isMature(plot)) {
          ctx.fillStyle = '#ffd94d';
          ctx.font = 'bold 13px sans-serif';
          ctx.fillText('★ SIAP PANEN', rect.x + rect.w / 2, rect.y + 16);
        }
      }
      if (hovered) {
        ctx.strokeStyle = state.selectedTool === 'water' ? '#4a90c2' : '#ffd94d';
        ctx.lineWidth = 3;
        roundRect(ctx, rect.x + 1.5, rect.y + 1.5, rect.w - 3, rect.h - 3, 10);
        ctx.stroke();
      }
    }
  }
  // Watering can di tangan: mengikuti kursor mouse saat alat siram aktif.
  if (state.selectedTool === 'water' && mouse) {
    drawWateringCan(ctx, mouse.x, mouse.y - 8, 1.15);
  }
}

export function toolButtons() {
  const L = LAYOUT;
  const tools = [
    { id: 'plant', name: 'Tanam', key: '1-8 / klik benih' },
    { id: 'water', name: 'Siram', key: 'W' },
    { id: 'harvest', name: 'Panen', key: 'E' },
    { id: 'hoe', name: 'Cangkul', key: 'Q' },
  ];
  const bw = 106;
  return tools.map((t, i) => ({
    ...t,
    x: L.panelX + i * (bw + 8), y: L.toolY, w: bw, h: L.toolH,
  }));
}

function drawTools(ctx, state) {
  const L = LAYOUT;
  ctx.fillStyle = '#2f5230';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('Alat (Q/W/E, atau klik):', L.panelX, L.toolY - 8);
  for (const btn of toolButtons()) {
    const active = state.selectedTool === btn.id;
    ctx.fillStyle = active ? '#ffd94d' : '#fff8e7';
    roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 9);
    ctx.fill();
    ctx.strokeStyle = active ? '#b8860b' : '#c9bfa5';
    ctx.lineWidth = active ? 2.5 : 1.5;
    roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 9);
    ctx.stroke();
    if (btn.id === 'water') drawWateringCan(ctx, btn.x + 22, btn.y + 26, 0.55);
    else if (btn.id === 'hoe') drawCangkul(ctx, btn.x + 22, btn.y + 26, 0.8);
    else if (btn.id === 'harvest') drawBasket(ctx, btn.x + 22, btn.y + 26, 0.8);
    else drawSeedPacket(ctx, btn.x + 22, btn.y + 26, '#5da24a');
    ctx.fillStyle = '#2b2118';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(btn.name, btn.x + 42, btn.y + 23);
    ctx.fillStyle = '#7a6a4f';
    ctx.font = '11px sans-serif';
    ctx.fillText(btn.key, btn.x + 42, btn.y + 40);
  }
  // Indikator "gembor di tangan" saat alat siram aktif.
  if (state.selectedTool === 'water') {
    ctx.fillStyle = '#e8f4fb';
    roundRect(ctx, L.panelX, L.toolY + L.toolH + 6, L.panelW, 26, 7);
    ctx.fill();
    ctx.fillStyle = '#2f6d96';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('💧 Gembor di tangan — klik petak untuk menyiram.', L.panelX + 10, L.toolY + L.toolH + 24);
  }
}

export function seedCards() {
  const L = LAYOUT;
  return PLANTS.map((p, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    return {
      ...p,
      x: L.panelX + col * (L.seedCardW + 12),
      y: L.seedY + 22 + row * (L.seedCardH + L.seedGap),
      w: L.seedCardW, h: L.seedCardH,
      buyX: L.panelX + col * (L.seedCardW + 12) + L.seedCardW - 62,
      buyY: L.seedY + 22 + row * (L.seedCardH + L.seedGap) + 6,
      buyW: 54, buyH: 22,
    };
  });
}

function drawSeeds(ctx, state) {
  const L = LAYOUT;
  ctx.fillStyle = '#2f5230';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Tas Benih — klik kartu untuk memilih (tombol + untuk beli):', L.panelX, L.seedY);
  const { season } = seasonProgress(state);
  for (const card of seedCards()) {
    const selected = state.selectedSeed === card.id;
    const count = state.seeds[card.id];
    ctx.fillStyle = selected ? '#fff3c4' : '#fff8e7';
    roundRect(ctx, card.x, card.y, card.w, card.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#b8860b' : '#c9bfa5';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    roundRect(ctx, card.x, card.y, card.w, card.h, 8);
    ctx.stroke();
    drawSeedPacket(ctx, card.x + 20, card.y + 25, card.fruit);
    ctx.fillStyle = '#2b2118';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    let name = card.name;
    while (name.length > 1 && ctx.measureText(name).width > 112) name = name.slice(0, -1);
    if (name !== card.name) name += '…';
    ctx.fillText(name, card.x + 38, card.y + 19);
    ctx.fillStyle = '#7a6a4f';
    ctx.font = '11px sans-serif';
    const bonus = card.bonusSeason === season.id ? ' ★2x' : '';
    ctx.fillText(`${card.growDays} hari • ${card.sellPrice}🪙${bonus}`, card.x + 38, card.y + 36);
    // Jumlah benih.
    ctx.fillStyle = count > 0 ? '#2f5230' : '#b3261e';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(`x${count}`, card.x + card.w - 74, card.y + 38);
    // Tombol beli.
    ctx.fillStyle = '#7ec850';
    roundRect(ctx, card.buyX, card.buyY, card.buyW, card.buyH, 6);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`+ ${card.seedPrice}🪙`, card.buyX + card.buyW / 2, card.buyY + 15);
    ctx.textAlign = 'left';
  }
}

function drawHarvest(ctx, state) {
  const L = LAYOUT;
  ctx.fillStyle = '#2f5230';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Keranjang Panen:', L.panelX, L.harvestY);
  let x = L.panelX;
  let any = false;
  for (const p of PLANTS) {
    const n = state.harvest[p.id];
    if (n > 0) {
      any = true;
      drawBasket(ctx, x + 14, L.harvestY + 24, 0.7);
      ctx.fillStyle = '#2b2118';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText(`${p.short} x${n}`, x + 28, L.harvestY + 28);
      x += 28 + ctx.measureText(`${p.short} x${n}`).width + 22;
    }
  }
  if (!any) {
    ctx.fillStyle = '#7a6a4f';
    ctx.font = '13px sans-serif';
    ctx.fillText('Belum ada panen. Tanaman matang bisa dipanen dengan alat Panen (E).', L.panelX, L.harvestY + 26);
  }
  // Tombol jual panen.
  const total = PLANTS.reduce((s, p) => s + state.harvest[p.id] * p.sellPrice, 0);
  ctx.fillStyle = total > 0 ? '#e8a33d' : '#c9bfa5';
  roundRect(ctx, L.panelX, L.sellY, 220, L.sellH, 9);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(total > 0 ? `Jual Panen (+${total}🪙)` : 'Jual Panen', L.panelX + 110, L.sellY + 29);
  ctx.textAlign = 'left';
  // Tombol "Akhiri Hari" (Spasi) — persegi di kanan tombol jual.
  const endBtn = endDayButtonRect();
  ctx.fillStyle = '#3d6b35';
  roundRect(ctx, endBtn.x, endBtn.y, endBtn.w, endBtn.h, 9);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('☀ Akhiri Hari (Spasi)', endBtn.x + endBtn.w / 2, endBtn.y + 29);
  ctx.textAlign = 'left';
}

export function sellButtonRect() {
  const L = LAYOUT;
  return { x: L.panelX, y: L.sellY, w: 220, h: L.sellH };
}

export function endDayButtonRect() {
  const L = LAYOUT;
  return { x: L.panelX + 240, y: L.sellY, w: 200, h: L.sellH };
}

function drawLog(ctx, state) {
  const L = LAYOUT;
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, L.panelX, L.logY, L.panelW, L.logH, 10);
  ctx.fill();
  ctx.fillStyle = '#2f5230';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Catatan Kebun', L.panelX + 12, L.logY + 22);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#5b4a2f';
  state.log.slice(0, 4).forEach((line, i) => {
    let text = '• ' + line;
    const maxW = L.panelW - 24;
    while (text.length > 1 && ctx.measureText(text).width > maxW) text = text.slice(0, -1);
    if (text !== '• ' + line) text += '…';
    ctx.fillText(text, L.panelX + 12, L.logY + 46 + i * 20);
  });
  // Petunjuk kontrol di bawah log (dua baris agar tidak terpotong).
  ctx.fillStyle = '#7a6a4f';
  ctx.font = '12px sans-serif';
  ctx.fillText('Kontrol: 1-8 pilih benih • Q cangkul • W siram • E panen', L.panelX + 12, L.logY + L.logH - 26);
  ctx.fillText('Panah gerakkan kursor • Enter pakai alat • Spasi akhiri hari • R ulang', L.panelX + 12, L.logY + L.logH - 10);
}

function drawSummaryOverlay(ctx, state) {
  if (!state.summary) return;
  const s = state.summary;
  ctx.fillStyle = 'rgba(20,30,20,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, 390, 240, 500, 300, 14);
  ctx.fill();
  ctx.strokeStyle = '#3d6b35';
  ctx.lineWidth = 3;
  roundRect(ctx, 390, 240, 500, 300, 14);
  ctx.stroke();
  ctx.fillStyle = '#2f5230';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(s.final ? 'Akhir Tahun Panen!' : `Hari ${s.day} Selesai`, 640, 290);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = '#5b4a2f';
  const lines = [
    `Musim: ${s.season}`,
    `${s.grew} tanaman tumbuh hari ini`,
    s.withered ? `${s.withered} tanaman layu karena kekeringan` : 'Tidak ada tanaman yang layu',
    s.rained ? 'Hujan turun dan membasahi tanah.' : 'Tidak hujan hari ini.',
    `Koin: ${s.coins} / target ${state.goal}`,
  ];
  if (s.final) {
    lines.push(state.won ? '🎉 TARGET TERCAPAI! Kebunmu sukses besar!' : `Target belum tercapai. Coba lagi musim depan! (R untuk ulang)`);
  }
  lines.forEach((line, i) => ctx.fillText(line, 640, 330 + i * 30));
  ctx.fillStyle = '#7a6a4f';
  ctx.font = '14px sans-serif';
  ctx.fillText(s.final ? 'Tekan R untuk bermain lagi' : 'Tekan Spasi / klik untuk lanjut', 640, 330 + lines.length * 30 + 10);
  ctx.textAlign = 'left';
}

// Gambar seluruh layar permainan.
export function render(ctx, state, mouse) {
  // Latar langit berubah halus mengikuti musim.
  const { season } = seasonProgress(state);
  const sky = { semi: '#cfeec2', panas: '#ffe9b8', hujan: '#c3d9e8', dingin: '#dfe9f2' };
  ctx.fillStyle = sky[season.id] || '#cfeec2';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawTopBar(ctx, state);
  // Strip kalender musim (digambar ulang di sini agar label musim benar).
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, 24, 64, 1232, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#5b4a2f';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Kalender Musim', 36, 84);
  const cellW = 34;
  const startX = 180;
  for (let d = 1; d <= YEAR_DAYS; d++) {
    const s = seasonOfDay(d).season;
    const x = startX + (d - 1) * (cellW + 4);
    ctx.fillStyle = s.color;
    ctx.globalAlpha = d < state.day ? 0.45 : 1;
    roundRect(ctx, x, 70, cellW, 28, 5);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (d === state.day && !state.gameOver) {
      ctx.strokeStyle = '#2b2118';
      ctx.lineWidth = 2.5;
      roundRect(ctx, x - 1.5, 68.5, cellW + 3, 31, 6);
      ctx.stroke();
    }
    ctx.fillStyle = '#2b2118';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(d), x + cellW / 2, 84.5);
  }
  let lx = startX + YEAR_DAYS * (cellW + 4) + 10;
  ctx.textAlign = 'left';
  ctx.font = '13px sans-serif';
  for (const s of SEASONS) {
    ctx.fillStyle = s.color;
    ctx.beginPath(); ctx.arc(lx + 6, 84, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5b4a2f';
    ctx.fillText(s.name, lx + 16, 84);
    lx += 16 + ctx.measureText(s.name).width + 16;
  }
  ctx.textBaseline = 'alphabetic';
  drawGarden(ctx, state, mouse);
  drawTools(ctx, state);
  drawSeeds(ctx, state);
  drawHarvest(ctx, state);
  drawLog(ctx, state);
  // Petunjuk musim di bawah kebun.
  ctx.fillStyle = '#2f5230';
  ctx.font = 'italic 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Musim ${season.name}: ${season.hint}`, 32, 768);
  if (state.summary) drawSummaryOverlay(ctx, state);
}
