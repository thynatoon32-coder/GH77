# AZTEC GEMS MOBILE (Simulasi Koin Virtual)

Proyek game interaktif 16:9 landscape berbasis **HTML5, CSS3, JavaScript, dan Phaser 3** dengan sistem **koin virtual** (tanpa uang asli, deposit, atau penarikan).

## Struktur Proyek
- `index.html` — Layout responsif 16:9, HUD bawah, kontrol utilitas (Fullscreen, Suara, Riwayat, Isi Ulang Koin), serta modal Riwayat & Paytable.
- `css/style.css` — Penataan responsif untuk Android & Windows, tombol kontrol, dan modal.
- `js/coinSystem.js` — Manajemen saldo koin virtual (awal `100.000`, taruhan awal `2.000`), penyimpanan `localStorage`, isi ulang gratis, dan log riwayat.
- `js/soundEngine.js` — Efek suara sintetis ringan menggunakan Web Audio API.
- `js/textures.js` — Generator aset visual prosedural: hutan Aztec malam hari, frame emas berornamen, banner `AZTEC GEMS`, simbol permata kotak merah, kristal ungu, segitiga emas, serta medali `WIN MULTIPLIER`.
- `js/slotEngine.js` — Logika grid `3×3`, evaluasi garis kemenangan & papan penuh, serta mekanik **Tumble/Cascade** dan pengali.
- `js/gameScene.js` — Scene utama Phaser 3 dengan animasi spin berurutan per kolom, efek ledakan kristal/partikel, dan pembaruan multiplier.
- `js/main.js` — Penghubung UI/HUD, input keyboard (Spasi untuk Spin / Tahan Spasi untuk Turbo), Auto Spin, dan Fullscreen.

## Cara Menjalankan
Jalankan folder `aztec-gems-mobile` menggunakan server lokal (misalnya `npx serve aztec-gems-mobile` atau `python -m http.server 3000`) lalu buka di browser Android atau Windows.
