# 🌱 Kebun Musim — Make the Best Gardening Game

![Bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)
![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/Humaedi95/kebun-musim/rank.svg)
![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/Humaedi95/kebun-musim/reward.svg)

Game berkebun 2D orisinal untuk bounty [Make the best gardening game](https://make.fun/c/best-gardening-game-20261201-2200) di make.fun. Jalan di browser desktop dari file statis, tanpa network, dimainkan dengan keyboard dan mouse.

## Cara main

Kelola kebun 6×4 petak selama satu tahun (20 hari, 4 musim: Semi, Panas, Hujan, Dingin). Tanam benih, siram dengan gembor, tunggu tanaman tumbuh (benih → tunas → tumbuh → matang), panen, jual hasil panen, dan capai target **500 koin** sebelum akhir tahun.

- **Musim itu pilihan nyata:** tiap musim punya tanaman bonus yang tumbuh 2× lebih cepat (Bunga Embun di Semi, Melon Pasir di Panas, Jamur Hujan di Hujan, Kubis Salju di Dingin). Tanam sekarang atau tunggu musim yang tepat?
- **Tanah menyimpan kelembapan antar hari.** Musim Hujan membasahi tanah tiap pagi, musim Panas mengeringkannya lebih cepat. Tanaman yang tanahnya kering dua hari berturut-turut akan layu.
- **Gembor di tangan:** pilih alat Siram (W) dan gembor mengikuti kursor mouse; ikon gembor juga tampil di panel alat.

### Kontrol

| Input | Aksi |
|---|---|
| Klik petak | Pakai alat terpilih pada petak itu |
| Klik kartu benih | Pilih benih |
| Tombol `+` di kartu benih | Beli 1 benih |
| `1`–`8` | Pilih benih |
| `Q` / `W` / `E` | Cangkul / Siram / Panen |
| Panah | Gerakkan kursor petak |
| `Enter` | Pakai alat pada petak kursor |
| `Spasi` | Akhiri hari (ringkasan akhir hari muncul) |
| `R` | Main lagi setelah tahun berakhir |

Suara dibuat dengan WebAudio oscillator (tanpa file suara), dan musik latar memakai tangga nada yang berubah tiap musim.

## Tanaman (orisinal)

Wortel Senja, Tomat Lampu, Cabai Api Kecil, Labu Bulan, Bunga Embun, Melon Pasir, Jamur Hujan, Kubis Salju — masing-masing dengan jadwal tumbuh, harga benih, dan harga jual sendiri.

## Struktur kode

- `game/index.html` — halaman game (canvas 1280×800)
- `game/src/plants.js` — data tanaman & musim
- `game/src/state.js` — keadaan permainan: kebun, ekonomi, hari, musim
- `game/src/render.js` — semua gambar canvas: kebun, tanaman, kalender musim, gembor
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — suara & musik WebAudio
- `game/src/main.js` — loop gambar, staging screenshot (`?shot=1..4`), hook playtest
- `main.ts` — menyerahkan game + screenshot + `dossier.json` (Node 22, stdlib saja)

## Menjalankan lokal

```sh
# Layani game/ dari server statis, lalu buka http://localhost:8080
python3 -m http.server 8080 --directory game
# atau: npx serve game
```

## Screenshot

`?shot=1` awal musim Semi, `?shot=2` musim Panas dengan gembor di tangan, `?shot=3` hari panen, `?shot=4` musim Dingin dan kalender hampir penuh.

## Lisensi

MIT © 2026 A HUMAEDI
