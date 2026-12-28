# MIO.JERICO

Game balap malam pseudo-3D: Jerico, Mio merah marun, dan emak-emak sein kiri belok kanan. HTML, CSS, dan JavaScript biasa, tanpa build.

## Nyalakan GitHub Pages (bisa dari HP)

1. Buka **Settings → Pages** di repo ini.
2. **Source:** Deploy from a branch. **Branch:** `main`, folder `/ (root)`, lalu **Save**.
3. Tunggu sekitar semenit, buka `https://<username>.github.io/mio-jerico/`.

Alternatif: seret folder ini ke Netlify Drop. Lokal: `python3 -m http.server`, buka `http://localhost:8000`.

## Kontrol

| | HP | Laptop |
|---|---|---|
| Belok | ◄ ► atau geser layar | ← → |
| Jengat (lewati lubang dan polisi tidur) | tahan WHEELIE | tahan Spasi |
| Klakson (kucing lompat) | TIN! | H |
| Jeda, suara, rem | tombol atas | P, M, ↓ |

Kena lubang atau polisi tidur bikin oleng. Kena sekali lagi saat masih oleng, tamat.

## Ubah isi: `js/config.js`

| Setelan | Fungsi |
|---|---|
| `PLATE_NUMBER` | Plat parodi. Jangan isi plat asli. |
| `HIDE_FACE_PHOTO` | `true`: semua wajah jadi kartun, foto tidak dimuat |
| `ENABLE_BELLY_GAG` | Stempel "TANGKI PENUH 100%!" saat ambil AYCE (gambar piring) |
| `BONCENG_EASTER_EGG` | Siluet teman melambai |
| `PRAMUKA_OPEN_FROM_START` | `false`: skin Pramuka terkunci sampai KM 1.5 |
| `BANNERS`, `HEADLINES`, `CAPTION` | Semua teks lawak |

## Privasi

- `HIDE_FACE_PHOTO` hanya menyembunyikan foto di game. Untuk benar-benar menghapusnya, hapus `assets/rider/` dan isi `faces` di `js/rider-manifest.js` jadi `{}`. Riwayat git tetap menyimpan versi lama.
- `noindex` mencegah mesin pencari, bukan orang yang punya link.
- Kartu Berita Malam selalu memakai Jerico versi kartun.

Font: Barlow Condensed dan Lilita One (SIL OFL, lisensi di `assets/fonts/`).
