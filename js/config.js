/* MIO.JERICO: single source of truth. Edit this file, refresh, done. */
window.MIO_CONFIG = {
  GAME_TITLE: "MIO.JERICO",
  GAME_SUBTITLE: "EDISI MALAM // GAS TIPIS TANPA REM",
  RIDER_NAME: "JERICO",
  PLATE_NUMBER: "B 3945 JRC",      // parody plate. Never put a real one here.
  DEFAULT_SKIN: "adidas",          // "adidas" | "pramuka"
  SOUND_DEFAULT: "full",           // "full" | "sfx" | "muted"
  HIDE_FACE_PHOTO: false,          // true = drawn cartoon head everywhere, no photo is loaded
  ENABLE_BELLY_GAG: true,          // "TANGKI PENUH 100%!" stamp on AYCE pickup (drawn, no photo)
  BONCENG_EASTER_EGG: true,        // waving silhouette at KM 2 or combo x6
  PRAMUKA_OPEN_FROM_START: true,   // false = locked until PRAMUKA_UNLOCK_KM
  PRAMUKA_UNLOCK_KM: 1.5,

  SPEED: { start: 58, cruiseMax: 104, rampSeconds: 100, turbo: 26, nitro: 34, chill: 66 }, // km/h
  COMBO_SECONDS: 4.5,
  BOOST: { kopi: 3.5, bensin: 4, ayce: 4 },  // seconds

  BANNERS: [
    ["PECEL LELE JERICO", "AYAM · BEBEK · LELE"],
    ["AYCE PAY LESS", "MAKAN SAMPAI JENGAT"],
    ["MIE MALAM LEVEL 1", "NANGIS DITANGGUNG SENDIRI"],
    ["KOPI SUSU 24 JAM", "MELEK SAMPAI SUBUH"],
    ["BENGKEL MBER", "GARANSI DOA"],
    ["PARKIR GRATIS", "(BOHONG)"]
  ],
  MILESTONES: [
    [1, "KM 1 · FLYOVER"],
    [1.5, "KM 1.5 · SKIN PRAMUKA UNLOCKED!"],
    [2, "KM 2 · PECEL LELE STRIP"],
    [3, "KM 3 · BELUM DICARIIN MAMA?"],
    [5, "KM 5 · LEGENDA RT 04"]
  ],
  HEADLINES: {
    emak:   ["JERICO KECIDUK: Ditikung Emak Sein Kiri Belok Kanan", "Emak Sein Kiri, Jerico Percaya. Fatal."],
    kucing: ["Refleks Kalah Cepat dari Kucing Oren", "Kucing Oren Selamat, Harga Diri Jerico Tidak"],
    angkot: ["Angkot Ngetem Tak Bergeming, Jerico yang Mundur", "“Kosong, Dek?” Kata Terakhir Sebelum Gedubrak"],
    pickup: ["Pickup Pindahan Jadi Tempat Parkir Darurat", "Salip Tipis Berubah Jadi Salip Habis"],
    gerobak:["Gerobak Gorengan Ditabrak, Jerico Wajib Borong", "Bakwan Berhamburan, Warga Bersyukur"],
    polisi: ["Gagal Jengat di Polisi Tidur RT 04", "Polisi Tidur Terbangun Gara-Gara Mio Merah"],
    lubang: ["Lubang Jalan Menang KO Ronde Pertama", "Jerico Temukan Lubang, Pemkot: “Oh, Itu.”"],
    turbo:  ["Kebanyakan Kopi Susu, Mio Lupa Cara Berhenti", "Turbo Kopi Terbukti Lebih Cepat dari Otak"],
    ayce:   ["Kebanyakan Ngegas Abis Makan AYCE"]
  },
  CAPTION: "🛵 {title}\n“{headline}”\nSkor {score} · {km} km · {top} km/j · combo x{combo}\nBerani lawan? Gas tipis tanpa rem!"
};
