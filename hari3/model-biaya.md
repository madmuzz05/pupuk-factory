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
| triage | | | | | |
| agent | | | | | |
| AI review | | | | | |
| **Cost per merged PR** | | | | | 100% |

Harga dari `harga.csv` (sumber + tanggal): …   ← kolom `sumber` + `tanggal` model Anda di `hari3/harga.csv`
Asumsi proyeksi: … PR agent/developer/bulan · kurs …   ← angka `--pr-per-dev` di perintah + kurs yang tercetak
Proyeksi: 15 developer = … /bulan · 80 developer = … /bulan.   ← bagian *Proyeksi bulanan* di keluaran skrip

## Yang belum terhitung
- Run agent gagal tanpa PR (angka ada di komentar ⚠️ tiket Linear / Job summary) → tambahkan baris manual di `biaya-run.csv`.
- Kredit agent IDE (Kiro, Antigravity) Hari 1: satuan kredit, bukan token.
- Waktu manusia (review, melengkapi tiket): biasanya **lebih mahal** dari token.

## Dua cara hemat untuk repo ini (isi, dengan alasan dari angka)
Pilih komponen yang porsinya besar atau token/berpikirnya boros (lihat tabel di atas), lalu isi 5 kolom: cara · komponen · perkiraan hemat (pakai angka) · risiko ke mutu · cara membuktikan.

| Cara | Komponen | Perkiraan hemat | Risiko ke mutu | Cara membuktikan |
|---|---|---|---|---|
| 1. | | | | |
| 2. | | | | |

Pilihan yang dibahas di kelas: prompt caching (kolom cache baca) · context pruning (`MAX_DIFF_BYTES`, AGENTS.md ringkas) · batching (triage beberapa pesan sekaligus) · sub-agent (tugas kecil → model murah) · tiket lebih jelas (rework berkurang) · `reasoning_effort`.
