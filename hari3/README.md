# hari3/ · alat ukur + dokumen draft Hari 3

Semua file berlabel **draft**. Angka dari latihan = contoh **cara mengukur**, bukan benchmark Pupuk.

| File | Jenis | Dipakai di | Output handover |
|---|---|---|---|
| `kumpul-biaya.mjs` | skrip | H3S2-2 | → `biaya-run.csv` (satu baris per panggilan model) |
| `harga.csv` | data | H3S2-2 | harga per 1 juta token (isi dari halaman harga penyedia + tanggal) |
| `hitung-biaya.mjs` | skrip | H3S2-3 | cost per merged PR + proyeksi |
| `model-biaya.md` | dokumen | H3S2-3 | ⭐ model biaya per PR |
| `matriks-routing.md` | dokumen | H3S1 | ⭐ matriks routing model |
| `cek-guardrail.sh` | skrip | H3S3-3 | → `hasil-audit.md` |
| `inventaris-secret.md` | dokumen | H3S3-2 | inventaris secret (nama saja, tanpa nilai) |
| `kebijakan-guardrail.md` | dokumen | H3S3-5 | ⭐ draft kebijakan guardrail |
| `metrik.mjs` | skrip | H3S4 | → ⭐ `dashboard-v1.md` |
| `roadmap-rollout.md` | dokumen | H3S5 | ⭐ blueprint 3 lensa + tangga otonomi + roadmap |
| `action-plan.md` | dokumen | H3S6 | ⭐ action plan 30/60/90 |
| `contoh-pr.json`, `contoh-token-triage.txt` | data contoh | coba skrip sebelum data sendiri ada | — |

Urutan data (dari root repo):
```bash
gh pr list --state all --limit 40 --json number,title,state,createdAt,mergedAt,headRefName,body,comments,commits > hari3/pr.json
node hari3/kumpul-biaya.mjs hari3/pr.json hari3/token-triage.txt ~/catatan_peserta/bot.log > hari3/biaya-run.csv
node hari3/hitung-biaya.mjs
node hari3/metrik.mjs hari3/pr.json > hari3/dashboard-v1.md
bash hari3/cek-guardrail.sh > hari3/hasil-audit.md
```
Coba tanpa data sendiri: `node hari3/kumpul-biaya.mjs hari3/contoh-pr.json hari3/contoh-token-triage.txt`.

Baris manual (run agent gagal tanpa PR; angka dari komentar ⚠️ di tiket Linear / Job summary), tambahkan di akhir `biaya-run.csv`:
`,PPK-N,gagal,agent,<model>,<masuk>,<keluar>,<berpikir>,<cache>,run gagal tanpa PR`
