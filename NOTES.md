# NOTES — Marlo's Clockwork Tea Shop

Kematian terdekat: Overpass Rush #74 — kandidat ini beda karena: cover dinilai di thumbnail ~200 px SEBELUM submit (karakter Pip ≥20% lebar frame + 3 hotspot menyala + dialog + inventory semua terbaca di 200 px), dan landmark (jam sendok teh) legible IN-frame, bukan di minimap/HUD.

## Build
- Konsep: "Marlo's Clockwork Tea Shop" (riset finisher, skor juri 24/25).
- Kit init anchor: makefun anchor 94b07bade906818982e47b6e4b80e3f532d8b805 round 34594938.
- Art: 2 latar painted digenerate di sesi v1 (scene-shop.jpg, scene-pantry.jpg),
  tanpa teks di dalam gambar; karakter puppet digambar di kode.
- Screenshots: 4 render kode sendiri via ?shot=1..4 (headless Chromium).

## v2 (iterasi sesudah Ronde 1: 69,16%, rank 307/8.041)
Diagnosis v1 → perbaikan v2:
- V1 puppet datar → digambar ulang: gradien kulit/pakaian, wajah berdetail
  (putih mata + pupil + highlight, alis, hidung, pipi, mulut ekspresif per mood),
  detail pakaian (kancing kuningan, syal, celemek + kantong, rantai jam Marlo,
  cadar lebah Beekeeper), bayangan lantai radial lembut.
- V2 kotak highlight raksasa → marker wajik kecil bercahaya + cincin denyut di
  titik jangkar; label kursor flip/clamp di dalam frame; footer statistik jadi
  pil gelap sepenuhnya di dalam frame aman di atas inventory bar.
- V3 cover di-restage: Pip besar mid-stride MEMBAWA cangkir beruap ke Watchman,
  Marlo utuh di kanan, dialog terlihat, inventory = cangkir + kunci,
  HUD MEMORY/TEAS/COGS terlihat, tidak ada elemen kepotong.
- D1 pelanggan ke-4 The Beekeeper (black tea + honey, puppet cadar lebah,
  intro/hint/tanya-lagi/served/token sendiri) → 4 pelanggan, 4 cog.
- D2 pantry nyata: mint dipetik dari pot herba (tidak lagi di peti — peti hanya
  chamomile + black tea); gula tersembunyi di balik karung tepung (periksa →
  kaleng muncul → ambil); lemon di keranjang buah; madu di rak rempah.
- D3 kombinasi item asli: (a) kain linen pantry + cog karat Weaver → cog bersih;
  (b) Sugar Tongs + stoples madu Beekeeper → cog bebas.
- D4 endgame naik: cog DIPASANG satu per satu ke jam (roda gigi di muka jam
  terisi visual 0/4→4/4, HUD "COGS n/4"), BARU puzzle urutan jarum jam 4 pelanggan.
- D5 dialog: tiap pelanggan punya pertukaran kedua (askAgain + hintRepeat);
  Marlo berkomentar sesudah TIAP sajian benar + banner hijau "MARLO REMEMBERS"
  + centang hijau di ribbon. Total baris dialog terhitung dari data game:
  4 pelanggan × 9 baris (intro 3 + tanya-lagi 2 + hint + hint-ulang + served +
  token) = 36, + Marlo 13 (salam 2 + salah 4 + benar 4 + tutup/urutan/menang 3)
  = 49 baris (v1: 25).
- D6 layar gagal menampilkan daftar tertulis 3 kesalahan pemain dari memory log
  ("Watchman: served Mint + Honey — needed Chamomile + Honey") sebelum tombol retry.

## Angka cakupan final (dihitung dari game final)
- 2 ruangan, 14 hotspot (shop 6 + pantry 8), 4 pelanggan, 49 baris dialog, 2 ending.

## Status
- [x] Playtest CDP penuh v2 (/tmp/marlo-test.mjs, dijalankan dari ~/workspace/makefun):
  - Jalur MENANG 32/32 checks: bicara + tanya-lagi → pantry (kain, kunci peti,
    chamomile, madu) → sajikan Watchman → Postman (black + lemon keranjang) →
    Weaver (mint pot + gula balik karung) → cog karat dibersihkan kain →
    Beekeeper (black + madu) → cog dari stoples pakai tongs → pasang 4 cog
    satu-satu → urutan jam 4 pelanggan → WIN. 0 error konsol.
  - Jalur GAGAL: 3 sajian salah → "THE SHOP CLOSES EARLY" + daftar 3 kesalahan
    terbaca di layar. 0 error konsol.
  - 4 screenshot ?shot=1..4 ter-regenerasi, 0 error konsol.
- [x] main.ts 2 run byte-identik (dossier sha256
  57d2e55cf835c8f2e611b1993b9c2f9e150ca74cfa2311dca1d6cba172a99bd9,
  sesudah screenshot final ter-regenerasi).
  - dossier 1.002.410 byte, teks sumber ±91 KB (< 160 KiB), 4 gambar.
- [ ] Kit check 0 fail (finisher)
- [ ] Submit (finisher)
