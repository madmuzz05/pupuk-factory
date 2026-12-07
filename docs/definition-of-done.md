# Definition of Done (DoD) v1 — PR buatan agent

Sebuah PR dianggap **selesai (boleh di-merge)** jika SEMUA terpenuhi. Butir yang tidak berlaku untuk tiket → tulis *tidak berlaku*.

1. [ ] Semua kriteria penerimaan di tiket terpenuhi (dicek satu per satu).
2. [ ] CI hijau: build, lint, dan semua test lulus.
3. [ ] Ada test baru untuk perilaku baru. Untuk bug: ada test yang gagal sebelum perbaikan.
4. [ ] Tidak ada test lama yang diubah atau dihapus tanpa alasan tertulis.
5. [ ] Tidak ada perubahan di luar scope tiket.
6. [ ] Tidak ada secret, token, atau data pribadi di kode, log, maupun deskripsi PR.
7. [ ] Deskripsi PR lengkap (tiket, apa, kenapa, cara menguji, dibuat oleh).
8. [ ] Direview dan di-approve minimal 1 manusia memakai `docs/checklist-review.md`.
9. [ ] Tiket Linear tertaut (ID di nama branch atau judul PR).

Cara mengecek: tidak perlu disalin. Butir 2, 3, 9 ada di bagian **Gerbang DoD** formulir `docs/checklist-review.md`, butir lain di bagian checklist lainnya; komentar review di PR = bukti butir 8.
