# Dashboard metrik v1 (draft)

Dibuat 2026-12-09 dari `hari3/pr.json` (15 PR). Ulangi: `node hari3/metrik.mjs hari3/pr.json > hari3/dashboard-v1.md`.

> **⚠️ n kecil:** angka ini menunjukkan **cara mengukur**, belum membuktikan 2–3x. Lead time ikut menghitung jam tunggu manusia (istirahat, malam).

| Metrik | agent CI | tiket lain (manusia / IDE / kunci) |
|---|---|---|
| Jumlah PR | 4 | 1 |
| Merged / ditutup / terbuka | 4 / 0 / 0 | 1 / 0 / 0 |
| Accept rate (merged ÷ selesai) | 100% (4/4) | 100% (1/1) |
| Rework rate (commit setelah review manusia) | 0% (0/4) | 0% (0/1) |
| Median lead time PR (dibuka → merge) | 4 mnt | 1.3 jam |
| Cost per merged PR (agent + AI review + triage) | $0.0142 (n=1) | tidak terukur (kredit IDE) |

PR tidak dihitung di tabel: **uji** 2 · **infra** 8 (patch, konfigurasi, dokumen).

## Biaya per komponen

| Komponen | Run | Token masuk | Cache baca | Token keluar (berpikir) | Biaya USD |
|---|---|---|---|---|---|
| ai-review | 8 | 53246 | 0 | 34292 (89%) | 0.0286 |
| agent | 1 | 55428 | 76544 | 1516 (16%) | 0.0095 |
| triage | 7 | 6457 | 2304 | 5821 (83%) | 0.0045 |

## DORA (belum bisa dihitung di latihan)

| Metrik | Data yang dibutuhkan | Sumber di Pupuk |
|---|---|---|
| Frekuensi deploy | catatan deploy per hari/minggu | pipeline deploy |
| Lead time perubahan | commit → berjalan di produksi | git + deploy |
| Change failure rate | deploy yang memicu error/rollback | deploy + Sentry |
| Waktu pemulihan (MTTR) | error pertama → Resolved | Sentry (contoh manual di bawah) |

## Catatan manual (isi sendiri)

- Lead time tiket (Linear: dibuat → Done) untuk 2 tiket (UTC): PPK-14 02:28 → 06:05 = **3 jam 37 mnt** (Hari 3, dengan gerbang ✋) · PPK-13 01:33 → 01:39 = **6 mnt** (Hari 2, tanpa gerbang, `siap-agent` otomatis 17 dtk setelah tiket dibuat)
- Waktu pemulihan 1 issue Sentry (contoh MTTR; First seen → Resolved): PUPUK-API-GO-3 02:27:52 → 06:04:57 = **±3 jam 37 mnt** · gerbang ±205 mnt (tiket dibuat 02:28 → label `siap-agent` 05:53) · agent 3,5 mnt (run 05:59:42–06:03:10) · review+merge ±2 mnt (PR #14 06:03 → 06:05) · lain-lain ±6 mnt (label dipasang saat bot mati → `dilewati`, bot dinyalakan ulang, label dipasang ulang). Pembanding Hari 2: PUPUK-API-GO-2 01:32:16 → 01:38:38 = 6 mnt.
- Membaca angka (2–3 kalimat):
  - **Agent CI vs tiket lain:** median lead time PR agent CI 4 mnt vs tiket lain 1,3 jam, tetapi tidak adil: di agent CI review + merge dilakukan langsung begitu check hijau (PR #14 di-merge ±2 mnt setelah dibuka, tanpa jeda review manusia yang sungguhan), sedangkan "tiket lain" hanya 1 PR. Lead time PR juga tidak memuat waktu gerbang ✋ sebelum agent; lead time tiket (dibuat → Done) memuatnya: 3 jam 37 mnt.
  - **Rework:** 0% (0/4 PR agent direvisi setelah review). PR #14 lolos tanpa revisi walau kriteria bot hanya "4xx" (tidak diubah manusia); agent kebetulan memilih 404 yang benar. Risiko tetap ada: kriteria yang menebak bisa menghasilkan PR salah arah pada tiket berikutnya.
  - **Gerbang ✋:** menambah ±205 mnt (vs 6 mnt total di Hari 2), hampir seluruhnya waktu tunggu (manusia belum sempat + bot mati di latar belakang), bukan waktu memeriksa (keputusan "tidak diubah" cepat). Sebanding dengan risiko bila waktu tunggu dipangkas: pasang notifikasi ke manusia saat tiket `menunggu manusia` dan jalankan bot di server, bukan di laptop.
  - **DORA:** belum bisa dihitung: frekuensi deploy, lead time perubahan, dan change failure rate butuh catatan deploy (latihan berhenti di merge, "produksi" = `go run` di laptop). MTTR baru contoh manual dari Sentry (n=1). Di kantor: job rilis mencatat jam + versi, `SENTRY_RELEASE` = versi rilis, dashboard membaca PR + catatan rilis + Sentry, diperbarui mingguan oleh champion/pemilik pipeline (alat: skrip ini dijadwalkan di CI atau dashboard tim).
  - **Hari 1 vs pipeline Hari 2:** dua kelebihan terpenting: (1) **biaya per tiket terukur** (agent CI $0.0142 per PR merged vs "tidak terukur (kredit IDE)") dan (2) **aturan yang dipaksakan**, bukan diminta: validasi tiket menolak PPK-12 (Canceled) dan PPK-14 (Done) dalam ±15 dtk tanpa token, file aturan ditolak langkah workflow. Tetap lebih cocok di IDE: tiket eksploratif/desain yang kriterianya belum jelas (spec Hari 1 di Kiro).
