# Tasks: PPK-13 · Ringkasan tidak panic saat pembagi nol

- [x] 1. Test backend dulu
  - [x] 1.1 Tambah `TestRingkasanTanpaData` di `api-go/handler_test.go`: `GET /ringkasan` tanpa data → 200 dengan semua nilai nol.
  - [x] 1.2 Tambah `TestHitungRingkasanPembagiNol` (table-driven) di `api-go/handler_test.go`: data nil dan slice kosong → `Ringkasan{}` tanpa panic.
  - [x] 1.3 Jalankan `cd api-go && go test ./...` → **harus GAGAL** dengan panic `integer divide by zero` (bukti test menguji bug).
- [x] 2. Perbaikan backend
  - [x] 2.1 Di `hitungRingkasan` (`api-go/handler.go`) hitung rata-rata hanya bila `JumlahRekomendasi > 0`, selain itu biarkan 0.
  - [x] 2.2 `cd api-go && gofmt -l . && go vet ./... && go test ./...` → lulus.
- [x] 3. Verifikasi akhir: jalankan semua perintah wajib di `AGENTS.md`; tidak ada file lain yang berubah (`git status`).
