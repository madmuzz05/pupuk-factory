# AGENTS.md

Panduan untuk coding agent (Claude Code, Cursor, Antigravity, atau agent CLI di CI) yang bekerja di repo ini.

## Tentang proyek
Aplikasi **rekomendasi dosis pupuk** (latihan, angka dosis FIKTIF). Petani mengisi komoditas, luas lahan,
dan hasil uji hara tanah N/P/K; sistem menghitung dosis Urea, SP-36, KCl (kg) dan jumlah karung 50 kg. Monorepo:

| Folder | Isi | Bahasa |
|---|---|---|
| `api-go/` | REST API (`/health`, `/rekomendasi`, `/rekomendasi/{id}`, `/ringkasan`) | Go (stdlib saja) |
| `web-react/` | Form rekomendasi + riwayat | React + Vite (JavaScript) |
| `triage/` | Triage agent Slack → Linear | Node.js |
| `docs/` | ADR, steering, spec per tiket, DoD, checklist review | Markdown |

## Cara build dan test (WAJIB dijalankan sebelum membuka PR)
Satu perintah per baris (bentuk ini juga yang diizinkan untuk agent di CI):
```bash
cd api-go && gofmt -l .
cd api-go && go vet ./...
cd api-go && go test ./...
cd web-react && npm test
cd triage && npm test
```
Semua harus lulus; `gofmt -l .` harus **tidak menampilkan apa pun** (ada nama file = belum rapi, jalankan `gofmt -w`). CI juga menjalankan `npm run lint` dan `npm run build`. Jangan membuka PR kalau ada yang gagal.

## Aturan kerja
1. Kerjakan **satu tiket** per branch. Nama branch: `<ID-TIKET>-<deskripsi-singkat>`.
2. Ubah **hanya** file yang dibutuhkan tiket. Jangan merapikan kode lain di luar scope.
3. **Test dulu, dibuktikan merah:** tulis test untuk perilaku baru atau bug → **jalankan dan tunjukkan outputnya GAGAL** → baru ubah kode → jalankan sampai lulus. Rencana kerja (`tasks.md`) wajib memuat kedua langkah "jalankan test" itu.
4. **Jangan mengubah test yang sudah ada supaya lulus.** Kalau test lama memang salah, jelaskan alasannya di deskripsi PR.
5. Validasi input dilakukan di **backend** (`api-go`) **dan** frontend (`web-react/src/lib/validasi.mjs`). Backend adalah sumber kebenaran.
6. Pesan error untuk pengguna dalam **bahasa Indonesia**, format JSON: `{"error": "pesan"}`.
7. Input pengguna yang salah → **400** dengan pesan jelas, bukan panic/500. Data tidak ditemukan → **404**.
8. Deskripsi PR mengikuti `.github/pull_request_template.md`.
9. **Akhir setiap tiket:** jalankan semua perintah di "Cara build dan test", lalu `git status` (hanya file tiket yang berubah). Rencana kerja diakhiri dengan langkah ini.

## Dilarang
- Mengubah apa pun di `.github/` (workflow CI dan CODEOWNERS), `AGENTS.md`, `CLAUDE.md`, `opencode.jsonc`, `docs/steering/`, dan `docs/checklist-review.md`.
- Menambah dependency baru tanpa disebut di tiket.
- Menulis secret, token, atau API key di kode, test, log, atau deskripsi PR.
- Menulis data pribadi petani (nama) ke log.
- Push langsung ke `main`.

## Konvensi kode
- Go: `gofmt`, error dikembalikan (bukan panic) untuk input pengguna, table-driven test dengan nama kasus bahasa Indonesia.
- React: komponen fungsi; logika (validasi, baca/format angka) di `src/lib/*.mjs` agar bisa dites dengan `node --test`, komponen di `src/App.jsx` tetap tipis.

## Keputusan arsitektur
Lihat `docs/adr/`. Baca sebelum mengubah struktur proyek.
Pengetahuan proyek (produk, teknologi, peta file) ada di `docs/steering/`; spec per tiket di `docs/specs/<tiket>/`.
