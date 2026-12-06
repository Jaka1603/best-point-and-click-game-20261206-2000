# NOTES — Marlo's Clockwork Tea Shop

Kematian terdekat: Overpass Rush #74 — kandidat ini beda karena: cover dinilai di thumbnail ~200 px SEBELUM submit (karakter Pip ≥20% lebar frame + 3 hotspot menyala + dialog + inventory semua terbaca di 200 px), dan landmark (jam sendok teh) legible IN-frame, bukan di minimap/HUD.

## Build
- Konsep: "Marlo's Clockwork Tea Shop" (riset finisher, skor juri 24/25).
- Kit init anchor: makefun anchor 94b07bade906818982e47b6e4b80e3f532d8b805 round 34594938.
- Art: 2 latar painted digenerate di sesi ini (scene-shop.jpg, scene-pantry.jpg),
  tanpa teks di dalam gambar; karakter puppet digambar di kode.
- Screenshots: 4 render kode sendiri via ?shot=1..4 (headless Chromium).

## Status
- [x] Playtest headless penuh (klik semua hotspot, puzzle sampai menang)
  - 20/20 checks lolos (CDP, /tmp/playtest.mjs): judul → dialog → bicara
    Watchman → pantry → kunci peti → pilih mint (salah) → pilih honey →
    seduh → sajikan salah → Memory 1 → seduh benar (chamomile+honey) →
    token 1 → Postman (black+lemon) → token 2 → Weaver (mint+sugar) →
    token 3 → jam: urutan salah reset, urutan benar → WIN.
  - Jalur gagal terpisah (/tmp/failtest.mjs): 3 sajian salah → "THE SHOP
    CLOSES EARLY" → Try again reset. 0 console error, 0 request network.
- [x] Cover lolos cek thumbnail ~200 px dengan mata (karakter + jam sendok
  teh + dialog + inventory terbaca sebagai game beraksi, bukan ilustrasi)
- [x] main.ts 2 run byte-identik (dossier sha256 0c8708e0672b629a710c55b107b7d004d4ea7287a140168fdd1f2af74d9b8bd7)
  - dossier 971.815 byte (< 1,5 MiB), teks 65.063 byte (< 160 KiB),
    4 gambar, game/ 1.433.534 byte / 16 entri, 0 referensi network.
- [ ] Kit check 0 fail (finisher)
- [ ] Submit (finisher)
