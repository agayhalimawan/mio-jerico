# PRD: MIO.JERICO (v2.0, Authentic Jerico Edition)

**Genre:** pseudo-3D OutRun-style endless arcade. **Platform:** web statis tanpa build (HTML5, CSS3, vanilla JS, Canvas2D). **Deploy:** GitHub Pages dan Netlify Drop, path relatif, `noindex, nofollow`.

## 1. Visi
Balap malam kota Indonesia yang sinematik (jalan basah, flyover, lampu oranye, spanduk pecel lele) digabung komedi ekspresi Jerico yang menengok ke belakang sesuai situasi.

## 2. Karakter dan motor
- **Adidas (default):** kaos crewneck merah, logo 3-bar hitam miring di dada (terlihat saat badan berputar), celana panjang hitam, sepatu gelap atau sandal.
- **Pramuka:** seragam cokelat, hasduk merah-putih, ransel hitam, helm hitam garis stabilo. Diumumkan di KM 1.5, bisa dipilih sejak awal (`PRAMUKA_OPEN_FROM_START`).
- **Mode Bonceng:** siluet anonim melambai di KM 2 atau combo x6.
- **Mio:** marun `#9C1A20` / `#5A0B10` / `#E24A4F`, striping perak, spion oval kembar, lampu rem menyala, behel, shock perak, knalpot krom dengan asap dan api, plat parodi `B 3945 JRC`.

## 3. Ekspresi
| State | Pemicu |
|---|---|
| `face-smile` | Start, cruise, rekor |
| `face-laugh` | Pickup, klakson, combo x4 ke atas (kacamata hitam saat kopi turbo) |
| `face-sly` | Wheelie sweet spot, salip tipis |
| `face-panic` | Emak, lubang, polisi tidur, tabrakan |
| `face-helmet` | Semua situasi saat skin Pramuka |

Transisi memakai pegas teredam. Kalau foto tidak ada atau `HIDE_FACE_PHOTO` aktif, kepala kartun mengambil alih.

## 4. Aset
Potongan lossless resolusi asli (WebP atau PNG, pilih terkecil, diverifikasi piksel identik), tepi di-defringe, tanpa sumpit, tangan, QR, plat asli, atau orang lain. Warna rambut dan kulit disampel ke `js/rider-manifest.js`.

## 5. Dunia, rintangan, boost
- **Zona:** ruko, flyover (KM 1), taman dan minimarket (KM 1.5), strip pecel lele (KM 2), lalu berulang.
- **Rintangan:** lubang, polisi tidur, kucing oren, emak sein kiri belok kanan, angkot ngetem, pickup, gerobak.
- **Boost:** kopi susu (turbo 3,5 dtk), gorengan (tahan 1 tabrakan), bensin (nitro), AYCE (skor x2, 4 dtk).
- **Mode:** GAS POL (skor, rekor di `localStorage`) dan CHILL CRUISE (tanpa game over).

## 6. Audio
Web Audio prosedural: phonk 116 sampai 138 BPM mengikuti combo, mesin CVT, SFX meme, rantai saturasi, EQ, reverb, limiter. Mode full, SFX, senyap.

## 7. Kartu BERITA MALAM // TILANG JERICO
PNG 1200x1680 (3x) dari canvas: headline sesuai penyebab, skor, rekor, jarak, top speed, combo, skin, plat parodi. Simpan PNG, salin caption, gas lagi.

## 8. Responsif
HP: `100dvh`, safe area, tombol jempol, geser layar. Laptop 900px ke atas: kabinet dua kolom, maksimal 1180px, dengan panel telemetri dan potret ekspresi langsung.

## 9. Perubahan dari draf
- **Kartu berita memakai wajah kartun**, bukan foto. Format berita mudah tersebar tanpa konteks.
- **Foto perut (`belly-full`) tidak dipakai.** Gag "TANGKI PENUH 100%!" tetap ada sebagai stempel gambar piring AYCE.
