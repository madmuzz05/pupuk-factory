# Draft Model Biaya per PR

Status: **draft**. Angka dari `node hari3/hitung-biaya.mjs` (H3S2). n kecil → **cara menghitung**, bukan perkiraan biaya Pupuk.
Yang diisi: (1) tabel *Angka dari latihan* · (2) 3 baris di bawahnya · (3) *Yang belum terhitung* (tambah temuan sendiri, opsional) · (4) *Dua cara hemat*. Contoh terisi + cara menghitung: 🔑 `~/dokumen_peserta/kunci/H3S2/model-biaya.md`.

## Rumus
```
biaya panggilan  = masuk × harga input + cache baca × harga cache + keluar (termasuk berpikir) × harga output
biaya PR         = agent (semua run, termasuk yang gagal) + AI review (semua run, termasuk rerun)
cost per merged PR = Σ biaya PR (merged + ditutup) ÷ jumlah PR merged + triage per pesan
biaya bulanan    = cost per merged PR × PR agent per developer per bulan × jumlah developer
```

## Angka dari latihan (isi)
Salin bagian **"Tabel siap tempel"** dari keluaran `node hari3/hitung-biaya.mjs` (H3S2-3) → **timpa tabel kosong di bawah ini** (kolomnya sama persis).

| Komponen | Run | Token rata-rata | % berpikir | Biaya/run (USD) | Porsi dari biaya PR |
|---|---|---|---|---|---|
| triage | 7 | masuk 922 + cache 329, keluar 832 | 83% | $0.0006/pesan | 5% |
| agent | 1 | masuk 55.428 + cache 76.544, keluar 1.516 | 16% | $0.0095 | 67% |
| AI review | 8 | masuk 6.656, keluar 4.287 | 89% | $0.0036 | 29% |
| **Cost per merged PR** | | | | **$0.0142 ≈ Rp258** | 100% |
(Porsi = biaya komponen **di PR merged ber-token (#14)** ÷ cost per merged PR, bukan Biaya/run rata-rata: AI review PR #14 = $0.0041 → 29%, agent $0.0095 → 67%, triage $0.0006 → 5%; jumlah 101% karena pembulatan.)

Cek 30 detik: ✅ tidak ada `⚠️ Harga belum diisi` · ✅ `PR lengkap: 1 (merged 1)` (PR #14, PPK-14) · ✅ run agent gagal sudah dicek (2 run gagal, keduanya tanpa angka token → tidak ditambahkan). Data = semua PR s.d. #15 (sama dengan `dashboard-v1.md`). Kolom Run AI review = semua komentar AI review ber-token (8, termasuk PR #15 non-agent); cost per merged PR hanya menghitung AI review di PR agent (#14), jadi angkanya tidak berubah.

Harga dari `harga.csv` (sumber + tanggal): deepseek-v4.1-flash-1017 · 2026-11-24 · contoh trainer: halaman harga SumoPod (harga diskon). Catatan jujur: model dipakai lewat gateway PINTER (`api.pupuk.ai`), harga PINTER belum diketahui → harga contoh trainer untuk model yang sama.
Asumsi proyeksi: 8 PR agent/developer/bulan · kurs 18200 (tebakan awal ±2 tiket/minggu/developer; ganti dengan data tim)
Proyeksi: 15 developer = $1.70 ≈ Rp30.915/bulan · 80 developer = $9.06 ≈ Rp164.878/bulan.

## Yang belum terhitung
- Run agent gagal tanpa PR (angka ada di komentar ⚠️ tiket Linear / Job summary) → tambahkan baris manual di `biaya-run.csv`.
- Kredit agent IDE (Kiro, Antigravity) Hari 1: satuan kredit, bukan token.
- Waktu manusia (review, melengkapi tiket): biasanya **lebih mahal** dari token.
- Temuan 9 Des: 2 run agent gagal tanpa angka token (run 48002074349 PPK-5, run 47988735020 UJI-1; uji kabar gagal Hari 2, sebelum pencatat token) → tidak masuk hitungan. 4 PR agent Hari 2 (#7, #8, #10, #11) tanpa token agent → hanya AI review-nya yang terhitung.
- AI review PR #12 (infra, diff besar folder `hari3/`): masuk 22.586, keluar 8.192 (berpikir 8.195) = **$0.0083 tanpa hasil** (jawaban kosong `finish_reason=length`) → biaya terbuang, lebih mahal dari satu PR agent lengkap.
- Harga PINTER belum diketahui (dipakai harga contoh SumoPod untuk model yang sama).
- n = 1 PR lengkap → angka belum stabil (satu PR agent mudah, 9 langkah).

## Dua cara hemat untuk repo ini (isi, dengan alasan dari angka)
Pilih komponen yang porsinya besar atau token/berpikirnya boros (lihat tabel di atas), lalu isi 5 kolom: cara · komponen · perkiraan hemat (pakai angka) · risiko ke mutu · cara membuktikan.

| Cara | Komponen | Perkiraan hemat | Risiko ke mutu | Cara membuktikan |
|---|---|---|---|---|
| 1. `reasoning_effort` rendah untuk AI review (atau model non-berpikir) | AI review (29% biaya PR, 89% token keluar = berpikir; PR #14: 5.910 dari 6.192 keluar untuk diff 14 baris) | keluaran ±4.300 → ±2.200 token/run ≈ −$0.0013/run (−33% AI review, ≈ −8% cost per PR); data trainer: keluaran −53% | putusan review bisa berubah (data trainer: "perlu cek manusia" → "saran revisi"); temuan bug seperti panic PR #13 bisa terlewat | ulangi AI review pada 5 PR lama (mis. #8, #10, #11, #13, #14) dengan `AI_REVIEW_PARAM={"reasoning_effort":"low"}` vs sekarang: temuan bug nyata harus sama (minimal panic #13 tetap ditemukan), token keluar turun |
| 2. Context pruning: diff AI review tanpa file dokumen/data (`hari3/**`, `*.md`, `*.json`) + konteks agent lebih ringkas (tiket menyebut file yang relevan, AGENTS.md/steering ringkas) | AI review (PR dokumen/infra) + agent (67% biaya PR; masuk 55.428 token = ±87% biaya agent) | AI review PR dokumen: −$0.0083 per PR seperti #12 (jawaban kosong) · agent: masuk −30% ≈ −$0.0025/run (≈ −18% cost per PR) | agent melewatkan aturan repo bila konteks terlalu dipangkas; review tidak melihat perubahan dokumen | 3 tiket kecil berikutnya: bandingkan token masuk agent sebelum/sesudah + CI lulus tanpa revisi; PR dokumen berikutnya: AI review tidak lagi kosong |

Pilihan yang dibahas di kelas: prompt caching (kolom cache baca) · context pruning (`MAX_DIFF_BYTES`, AGENTS.md ringkas) · batching (triage beberapa pesan sekaligus) · sub-agent (tugas kecil → model murah) · tiket lebih jelas (rework berkurang) · `reasoning_effort`.
