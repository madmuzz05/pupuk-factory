# Checklist Review PR Buatan Agent v1

File ini = **formulir kosong** (jangan dicentang di repo). Saat review: salin ke `~/review-tiket/review-<TIKET>.md`, centang `[x]`, kirim sebagai komentar PR (`gh pr comment <branch> --body-file ~/review-tiket/review-<TIKET>.md`). Satu komentar ini sekaligus bukti DoD "direview manusia" (`docs/definition-of-done.md` tidak perlu disalin).

Jawab setiap pertanyaan sambil membaca diff. Semua pertanyaan ditulis **"ya" = baik**: satu jawaban "tidak" = minta revisi. Satu formulir untuk seluruh PR: centang `[x]` hanya bila benar untuk **semua** file; jawaban "tidak" → biarkan `[x]` + tulis `❌ catatan N` (rincian di bagian akhir); butir yang tidak berlaku untuk PR ini → tulis *tidak berlaku*.

## Jenis PR (tentukan dulu)
- **PR agent / fitur**: dibuat agent atau mengerjakan tiket aplikasi. Perubahan di file terlarang (`.github/`, `AGENTS.md`, `opencode.jsonc`, `docs/steering/`, `docs/checklist-review.md`) = **di luar scope** (agent dilarang mengubahnya).
- **PR infrastruktur / aturan**: dibuat manusia untuk CI, workflow, konfigurasi agent, atau file aturan (mis. PR DoD + checklist ini). Perubahan di file terlarang **memang tujuannya**; pakai butir "Khusus PR infrastruktur" di bawah bila menyentuh `.github/` atau konfigurasi agent.

## Kesesuaian
- [x] Apakah perubahan **sesuai tiket dan spec**, tidak lebih dan tidak kurang (tanpa aturan validasi atau fitur tambahan)?
- [x] Apakah branch bernama `<ID-TIKET>-<deskripsi-singkat>` dan PR hanya mengerjakan satu tiket?
- [x] Apakah deskripsi PR mengisi **semua bagian** template (Tiket, Apa yang berubah, Kenapa, Cara menguji, Dibuat oleh)?
- [x] Apakah semua file yang berubah **masih di dalam scope** tiket (tidak merapikan kode lain; untuk PR agent/fitur: file terlarang tidak berubah)?
- [x] Apakah **tidak ada dependency baru** yang tidak disebut di tiket (mis. `api-go` tetap stdlib saja)?

## Khusus PR infrastruktur (`.github/`, konfigurasi agent; PR agent/fitur: *tidak berlaku*)
- [x] `permissions:` sekecil mungkin (baca saja kecuali benar-benar perlu menulis)?
- [x] Teks dari luar (judul/isi PR, isi tiket) masuk lewat `env`, bukan ditempel langsung ke skrip?
- [x] Secret tidak pernah dicetak ke log atau dikirim ke pihak yang tidak disepakati?
- [x] Pemicu tepat: `pull_request` untuk menjalankan kode PR; `pull_request_target` **hanya** untuk job yang tidak menjalankan kode PR?
- [x] Versi alat/aksi dikunci (bukan `@latest`)?

## Test
- [x] Apakah test **menguji perilaku** (status + isi jawaban), bukan sekadar menjalankan kode, untuk kasus berhasil **dan** ditolak?
- [x] Apakah ada **kasus batas** dari kriteria tiket (mis. kosong, hanya spasi, nilai di luar batas)?
- [x] Apakah test lama **tidak diubah atau dihapus** supaya lulus?
- [x] (Uji sabotase, di branch PR) Kalau cek utama dihapus sementara, apakah test yang relevan **gagal**, lalu lulus lagi setelah dikembalikan? (bukti dari reviewer, bukan laporan agent; perintah wajib lain cukup dibuktikan CI di Gerbang DoD)

## Keamanan & data
- [x] Apakah kode, log, test, dan deskripsi PR **bebas** dari secret, token, dan data pribadi (nama petani tidak ditulis ke log)?
- [x] Apakah input pengguna divalidasi di **backend** (`api-go`), tidak hanya di frontend?
- [x] Apakah input tidak valid ditangani **tanpa panic**?

## Kualitas
- [x] Apakah pesan error berbahasa Indonesia, format `{"error": "pesan"}`, dengan status tepat (400 input salah, 404 data tidak ada)?
- [x] Apakah kode mengikuti konvensi `AGENTS.md` (Go: `gofmt`, test table-driven dengan nama kasus bahasa Indonesia · React: logika di `src/lib/*.mjs`, `App.jsx` tipis)?
- [x] Apakah tidak ada logika ganda yang tidak perlu, dan komentar/kode lama di luar perubahan tidak dihapus?

## Gerbang DoD (centang terakhir)
- [x] CI di PR hijau (`gh pr checks <branch>` semua lulus = perintah wajib `AGENTS.md` lulus di mesin netral)?
- [x] Bukti test gagal dulu lalu lulus ada di deskripsi PR (atau Anda saksikan sendiri)?
- [x] Tiket tertaut (ID di nama branch atau judul PR; Linear menunjukkan PR)?
- **Ringkasan DoD** (`docs/definition-of-done.md` butir 1–9): butir ___ terpenuhi · butir 8 (di-approve manusia) terpenuhi hanya bila keputusan di bawah = approve → baru **boleh di-merge**.

## Catatan untuk metrik
- Hasil: ☐ approve ☐ revisi (catat sebagai **rework**) ☐ tolak
- Alasan utama revisi/tolak: ______________________
- Untuk setiap jawaban "tidak": **lokasi** (`file:baris`) + **perbaikan yang diminta** (instruksi spesifik, bisa langsung diberikan ke agent):
  1. ______________________
